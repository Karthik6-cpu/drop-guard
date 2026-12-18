# Building DropGuard: A Serverless Student Support Platform with AWS Lambda, DynamoDB and Amazon Bedrock

## Inspiration
Many undergraduate students face overlapping financial, attendance, and academic hurdles that can derail their education. DropGuard was built to surface these challenges early and connect students with actionable support.

## Solution & Architecture
DropGuard uses a serverless AWS architecture defined in `infrastructure/template.yaml`:
- **AWS Amplify Hosting** for the React + TypeScript + Vite frontend.
- **Amazon API Gateway (HTTP API)** routing `/health`, `/assessment`, `/simulate`, `/scholarships`, and `/mentor`.
- **AWS Lambda (Python 3.12)** running the transparent weighted scoring engine (`backend/shared/scoring.py`).
- **Amazon DynamoDB** (`DropGuardScholarships`) for scholarship records.
- **Amazon Bedrock** for multilingual Saathi AI mentoring, with a transparent rule-based fallback.

## Privacy & Limitations
DropGuard does not collect Aadhaar numbers or bank details. Its scoring engine is a transparent heuristic model—not a trained ML model or scientifically validated dropout predictor.
