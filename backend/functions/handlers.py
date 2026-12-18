"""AWS Lambda handlers for DropGuard HTTP API endpoints."""

from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from typing import Any, Dict

import boto3

from shared.scoring import evaluate_assessment

ALLOWED_ORIGIN = os.environ.get("ALLOWED_ORIGIN", "*")
BEDROCK_MODEL_ID = os.environ.get("BEDROCK_MODEL_ID", "amazon.nova-lite-v1:0")
SCHOLARSHIPS_TABLE = os.environ.get("SCHOLARSHIPS_TABLE", "")


def _response(status_code: int, body: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
            "Access-Control-Allow-Headers": "Content-Type,Authorization",
            "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
        },
        "body": json.dumps(body),
    }


def _parse_body(event: Dict[str, Any]) -> Dict[str, Any]:
    raw = event.get("body") or "{}"
    if isinstance(raw, dict):
        return raw
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return {}


def health_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    return _response(
        200,
        {
            "status": "healthy",
            "service": "dropguard-api",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    )


def assessment_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    data = _parse_body(event)
    if not isinstance(data, dict):
        return _response(400, {"error": "Invalid JSON payload"})
    result = evaluate_assessment(data)
    return _response(200, result)


def simulate_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    payload = _parse_body(event)
    current_input = payload.get("current", {})
    simulated_input = payload.get("simulated", {})
    current_result = evaluate_assessment(current_input)
    simulated_result = evaluate_assessment(simulated_input)
    improvement = round(current_result["overall_score"] - simulated_result["overall_score"], 1)
    return _response(
        200,
        {
            "current": current_result,
            "simulated": simulated_result,
            "score_improvement": improvement,
            "disclaimer": "Hypothetical scenario simulation, not a guaranteed educational outcome.",
        },
    )


def scholarships_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    if SCHOLARSHIPS_TABLE:
        try:
            ddb = boto3.resource("dynamodb")
            table = ddb.Table(SCHOLARSHIPS_TABLE)
            resp = table.scan(Limit=50)
            return _response(200, {"scholarships": resp.get("Items", []), "source": "dynamodb"})
        except Exception as exc:
            return _response(500, {"error": "Failed to fetch scholarships", "detail": str(exc)})
    return _response(200, {"scholarships": [], "source": "unconfigured"})


def mentor_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    payload = _parse_body(event)
    question = str(payload.get("question", "")).strip()
    language = str(payload.get("language", "en")).strip().lower()
    summary = payload.get("assessment_summary", {})

    if not question:
        return _response(400, {"error": "Question is required"})

    system_prompt = (
        "You are Saathi AI, an empathetic educational mentor for Indian college students. "
        "Provide practical, concise guidance on academics, attendance, and verified scholarships. "
        "Never invent scholarship names, deadlines, or amounts. "
        f"Respond in language code: {language}."
    )
    user_prompt = f"Student summary (anonymized): {json.dumps(summary)}\nQuestion: {question}"

    try:
        bedrock = boto3.client("bedrock-runtime")
        resp = bedrock.converse(
            modelId=BEDROCK_MODEL_ID,
            system=[{"text": system_prompt}],
            messages=[{"role": "user", "content": [{"text": user_prompt}]}],
            inferenceConfig={"maxTokens": 500, "temperature": 0.4},
        )
        answer = resp["output"]["message"]["content"][0]["text"]
        return _response(
            200,
            {
                "answer": answer,
                "source": "amazon-bedrock",
                "model_id": BEDROCK_MODEL_ID,
            },
        )
    except Exception:
        return _response(
            200,
            {
                "answer": (
                    "Offline Guidance: Focus on maintaining at least 75% attendance, "
                    "clearing active backlogs with faculty office hours, and checking "
                    "official state/central scholarship portals such as NSP and Jnanabhumi."
                ),
                "source": "offline-guidance",
            },
        )
