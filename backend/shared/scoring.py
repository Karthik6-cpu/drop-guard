"""Transparent, explainable educational support assessment engine for DropGuard.

This module implements a deterministic weighted scoring model (0-100) across four
categories:
  - Financial difficulties (40%)
  - Academic difficulties (25%)
  - Attendance concerns (20%)
  - Learning environment (15%)

A higher score indicates a greater need for educational, financial, or academic
assistance. This is a heuristic support-assessment model, not a trained ML model
or a scientifically validated dropout predictor.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Dict, List


WEIGHTS = {
    "financial": 0.40,
    "academic": 0.25,
    "attendance": 0.20,
    "environment": 0.15,
}


def _clamp(value: float, low: float = 0.0, high: float = 100.0) -> float:
    return max(low, min(high, float(value)))


def _safe_float(data: Dict[str, Any], key: str, default: float) -> float:
    val = data.get(key, default)
    if val is None or val == "":
        return default
    try:
        num = float(val)
        if num != num:  # NaN check
            return default
        return num
    except (TypeError, ValueError):
        return default


def _safe_int(data: Dict[str, Any], key: str, default: int) -> int:
    return int(round(_safe_float(data, key, float(default))))


def _safe_bool(data: Dict[str, Any], key: str, default: bool = False) -> bool:
    val = data.get(key, default)
    if isinstance(val, bool):
        return val
    if isinstance(val, str):
        return val.strip().lower() in ("true", "1", "yes")
    if isinstance(val, (int, float)):
        return bool(val)
    return default


def classify_priority(score: float) -> str:
    """Classify overall support score (0-100) into support priority levels."""
    s = _clamp(score)
    if s < 30:
        return "Low support priority"
    if s < 60:
        return "Moderate support priority"
    if s < 80:
        return "High support priority"
    return "Urgent support priority"


def calculate_financial_score(data: Dict[str, Any]) -> Dict[str, Any]:
    """Calculate financial difficulty score (0-100).

    Formula:
      - Net annual fee gap = max(0, annual_fees - scholarship_amount)
      - Income pressure (0-45):
          * If annual_income <= 0: 45 (if net_gap > 0 or pending_fees > 0 else 25)
          * Else ratio = net_gap / max(annual_income, 1) -> min(45, ratio * 90)
      - Pending fee pressure (0-35):
          * pending_ratio = pending_fees / max(annual_fees, 1)
          * min(35, pending_ratio * 50)
      - Low-income baseline (0-15):
          * < 100,000 INR -> 15; < 250,000 -> 10; < 500,000 -> 5; else 0
      - Financial assistance availability (-10 if available, +5 if unavailable)
    """
    annual_income = max(0.0, _safe_float(data, "annual_income", 250000.0))
    annual_fees = max(0.0, _safe_float(data, "annual_fees", 50000.0))
    pending_fees = max(0.0, _safe_float(data, "pending_fees", 0.0))
    scholarship_amount = max(0.0, _safe_float(data, "scholarship_amount", 0.0))
    has_assistance = _safe_bool(data, "financial_assistance_available", False)

    net_fee_gap = max(0.0, annual_fees - scholarship_amount)

    if annual_income <= 0:
        income_pressure = 45.0 if (net_fee_gap > 0 or pending_fees > 0) else 25.0
    else:
        fee_to_income = net_fee_gap / annual_income
        income_pressure = min(45.0, fee_to_income * 90.0)

    if annual_fees > 0:
        pending_ratio = pending_fees / annual_fees
        pending_pressure = min(35.0, pending_ratio * 50.0)
    else:
        pending_pressure = 20.0 if pending_fees > 0 else 0.0

    if annual_income < 100000:
        income_tier = 15.0
    elif annual_income < 250000:
        income_tier = 10.0
    elif annual_income < 500000:
        income_tier = 5.0
    else:
        income_tier = 0.0

    assistance_adj = -10.0 if has_assistance else 5.0

    raw_score = income_pressure + pending_pressure + income_tier + assistance_adj
    score = round(_clamp(raw_score), 1)

    reasons: List[str] = []
    positives: List[str] = []

    if annual_income < 250000:
        reasons.append(f"Annual family income (₹{annual_income:,.0f}) places high sensitivity on educational expenses.")
    else:
        positives.append("Family income provides moderate buffer against routine educational costs.")

    if pending_fees > 0:
        reasons.append(f"Pending college fees of ₹{pending_fees:,.0f} create immediate financial pressure.")
    else:
        positives.append("No pending college fees reported.")

    if scholarship_amount > 0:
        positives.append(f"Existing scholarship/aid of ₹{scholarship_amount:,.0f} reduces net fee burden.")
    elif net_fee_gap > 25000:
        reasons.append("No active scholarship offsetting annual college fees.")

    if has_assistance:
        positives.append("Access to external financial assistance is available.")
    else:
        reasons.append("No external financial assistance currently available.")

    return {
        "score": score,
        "net_fee_gap": round(net_fee_gap, 2),
        "reasons": reasons,
        "positives": positives,
    }


def calculate_academic_score(data: Dict[str, Any]) -> Dict[str, Any]:
    """Calculate academic difficulty score (0-100).

    Formula:
      - Percentage component (0-45): max(0, (85 - academic_percentage) * 0.75)
      - Backlog component (0-35): min(35, backlogs * 10)
      - Study hours component (0-15): max(0, (4 - daily_study_hours) * 5)
      - Learning resources (-5 if available, +10 if unavailable)
    """
    percentage = _clamp(_safe_float(data, "academic_percentage", 70.0), 0.0, 100.0)
    backlogs = max(0, _safe_int(data, "backlogs", 0))
    study_hours = _clamp(_safe_float(data, "daily_study_hours", 2.5), 0.0, 16.0)
    has_resources = _safe_bool(data, "learning_resources_available", True)

    pct_component = max(0.0, (85.0 - percentage) * 0.75)
    pct_component = min(45.0, pct_component)
    backlog_component = min(35.0, backlogs * 10.0)
    study_component = max(0.0, (4.0 - study_hours) * 5.0)
    resource_adj = -5.0 if has_resources else 10.0

    score = round(_clamp(pct_component + backlog_component + study_component + resource_adj), 1)

    reasons: List[str] = []
    positives: List[str] = []

    if percentage < 60:
        reasons.append(f"Academic percentage ({percentage:.1f}%) is below the 60% comfort threshold.")
    elif percentage >= 75:
        positives.append(f"Strong academic performance ({percentage:.1f}%).")

    if backlogs > 0:
        reasons.append(f"{backlogs} active backlog(s) require targeted remediation.")
    else:
        positives.append("Zero active academic backlogs.")

    if study_hours < 2.0:
        reasons.append(f"Daily self-study ({study_hours:.1f} hrs) is below recommended 2+ hours.")
    elif study_hours >= 3.0:
        positives.append(f"Consistent daily study routine ({study_hours:.1f} hrs/day).")

    if not has_resources:
        reasons.append("Limited access to textbooks, notes, or learning materials.")
    else:
        positives.append("Adequate access to learning resources.")

    return {"score": score, "reasons": reasons, "positives": positives}


def calculate_attendance_score(data: Dict[str, Any]) -> Dict[str, Any]:
    """Calculate attendance concern score (0-100).

    Formula:
      - Below 75% (standard university minimum): steep penalty
      - >= 75%: (100 - attendance) * 1.2 (max 30)
      - < 75%: 30 + (75 - attendance) * 1.4 (max 100)
    """
    attendance = _clamp(_safe_float(data, "attendance_percentage", 80.0), 0.0, 100.0)

    if attendance >= 75.0:
        raw = (100.0 - attendance) * 1.2
    else:
        raw = 30.0 + (75.0 - attendance) * 1.4

    score = round(_clamp(raw), 1)

    reasons: List[str] = []
    positives: List[str] = []

    if attendance < 65:
        reasons.append(f"Attendance ({attendance:.1f}%) is critically below the 75% institutional requirement.")
    elif attendance < 75:
        reasons.append(f"Attendance ({attendance:.1f}%) is below the 75% threshold, risking exam eligibility.")
    else:
        positives.append(f"Attendance ({attendance:.1f}%) meets the 75% institutional requirement.")

    return {"score": score, "reasons": reasons, "positives": positives}


def calculate_environment_score(data: Dict[str, Any]) -> Dict[str, Any]:
    """Calculate learning environment concern score (0-100).

    Formula:
      - No internet: +25
      - No laptop/device: +25
      - Travel time > 60 mins: +20 (30-60 mins: +10)
      - High family responsibilities: +20 (moderate: +10)
      - No academic guidance/mentorship: +15
    """
    has_internet = _safe_bool(data, "internet_available", True)
    has_laptop = _safe_bool(data, "laptop_available", True)
    travel_minutes = max(0.0, _safe_float(data, "travel_time_minutes", 30.0))
    family_resp = str(data.get("family_responsibilities", "low")).strip().lower()
    has_guidance = _safe_bool(data, "academic_guidance_available", True)

    raw = 0.0
    reasons: List[str] = []
    positives: List[str] = []

    if not has_internet:
        raw += 25.0
        reasons.append("Lack of reliable internet restricts online coursework and scholarship applications.")
    else:
        positives.append("Reliable internet access available.")

    if not has_laptop:
        raw += 25.0
        reasons.append("No personal laptop/computer for assignments and technical practice.")
    else:
        positives.append("Personal computing device available.")

    if travel_minutes > 60:
        raw += 20.0
        reasons.append(f"Long daily commute ({travel_minutes:.0f} mins one-way) reduces study time.")
    elif travel_minutes > 30:
        raw += 10.0
        reasons.append(f"Moderate commute time ({travel_minutes:.0f} mins one-way).")
    else:
        positives.append("Manageable commute time to college.")

    if family_resp == "high":
        raw += 20.0
        reasons.append("High family responsibilities compete with academic focus.")
    elif family_resp == "moderate":
        raw += 10.0
    else:
        positives.append("Low competing family responsibilities.")

    if not has_guidance:
        raw += 15.0
        reasons.append("No regular academic mentorship or faculty guidance.")
    else:
        positives.append("Academic guidance/mentorship is accessible.")

    score = round(_clamp(raw), 1)
    return {"score": score, "reasons": reasons, "positives": positives}


def evaluate_assessment(data: Dict[str, Any]) -> Dict[str, Any]:
    """Run full weighted support assessment and return explainable results."""
    fin = calculate_financial_score(data)
    acad = calculate_academic_score(data)
    att = calculate_attendance_score(data)
    env = calculate_environment_score(data)

    overall = round(
        fin["score"] * WEIGHTS["financial"]
        + acad["score"] * WEIGHTS["academic"]
        + att["score"] * WEIGHTS["attendance"]
        + env["score"] * WEIGHTS["environment"],
        1,
    )
    overall = _clamp(overall)
    priority = classify_priority(overall)

    recommendations: List[str] = []
    if fin["score"] >= 50:
        recommendations.append("Apply for state and central scholarships to reduce net fee gap.")
    if acad["score"] >= 50:
        recommendations.append("Join peer-tutoring or faculty office hours to clear backlogs and boost grades.")
    if att["score"] >= 40:
        recommendations.append("Create a weekly attendance recovery plan to stay above 75%.")
    if env["score"] >= 40:
        recommendations.append("Utilize college library, campus Wi-Fi, and computer labs for study.")
    if not recommendations:
        recommendations.append("Maintain current academic momentum and explore merit-based scholarships.")

    return {
        "overall_score": overall,
        "priority_level": priority,
        "weights": WEIGHTS,
        "category_scores": {
            "financial": fin["score"],
            "academic": acad["score"],
            "attendance": att["score"],
            "environment": env["score"],
        },
        "net_fee_gap": fin["net_fee_gap"],
        "reasons": {
            "financial": fin["reasons"],
            "academic": acad["reasons"],
            "attendance": att["reasons"],
            "environment": env["reasons"],
        },
        "positives": fin["positives"] + acad["positives"] + att["positives"] + env["positives"],
        "recommendations": recommendations,
        "model_disclaimer": (
            "Transparent heuristic support-assessment model. Not a trained ML model or "
            "scientifically validated dropout predictor."
        ),
    }
