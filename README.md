# DropGuard — AI-Powered Student Dropout Prevention & Scholarship Intelligence Platform

**Tagline:** *Every student deserves a chance to finish their education.*  
**Live Demo (Netlify):** https://elaborate-dodol-1a2ec4.netlify.app/  
**Hackathon:** AWS Winter League 2026

## Problem Statement
Many undergraduate students face overlapping financial, attendance, and academic hurdles that can derail their education. Institutions and students often lack a transparent way to identify support needs early, match relevant scholarships, and simulate which interventions will make the biggest difference.

## Proposed Solution
DropGuard is a cloud-ready student support and scholarship intelligence platform that:
1. Evaluates educational, academic, financial, and learning-environment factors using a **transparent weighted scoring engine** (no black-box claims).
2. Lets students test interventions in real time with the **What-If Future Simulator** and **Find My Best Intervention**.
3. Matches students with relevant **Andhra Pradesh & Indian scholarships** and provides multilingual guidance via **Saathi AI** (English, Telugu, Hindi).
4. Equips college administrators with **100-student synthetic analytics** and a **Scholarship Impact Optimizer**.

## Key Features
- **Explainable Support Assessment Engine**: Weighted scoring (Financial 40%, Academic 25%, Attendance 20%, Environment 15%) with clear reasons and protective factors.
- **What-If Future Simulator**: Real-time before/after comparison, preset scenarios, *Find My Best Intervention*, and 1-click *Apply Best Intervention*.
- **Scholarship Intelligence Engine**: Filterable AP & National scholarship matching with eligibility explanations.
- **Saathi AI Mentor**: Multilingual chat (English, Telugu, Hindi) powered by Amazon Bedrock (`amazon.nova-lite-v1:0`) with transparent *Offline Guidance* fallback.
- **College Administrator Analytics & Impact Optimizer**: 100 reproducible synthetic student records, CSV export, and budget allocation strategies.
- **Personalized PDF Report**: Client-side `jsPDF` export with a 30-day action plan.

## Technology Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide React, React Router, React Hook Form, Zod, jsPDF
- **Backend & AWS**: Python 3.12, AWS Lambda, Amazon API Gateway (HTTP API), Amazon DynamoDB, Amazon Bedrock (Amazon Nova Lite), AWS SAM, AWS Amplify Hosting

## AWS Architecture
```mermaid
flowchart LR
  U[Student / Admin Browser] --> F[React + Vite Frontend]
  F -->|Demo Mode| L[Local Scoring & Mock Data]
  F -->|Cloud Mode| APIGW[Amazon API Gateway HTTP API]
  APIGW --> LMB[AWS Lambda Python 3.12]
  LMB --> DDB[(Amazon DynamoDB)]
  LMB --> BRK[Amazon Bedrock Nova Lite]
```

> **Deployment Status:** The live Netlify URL above runs in **Demo Mode** (client-side scoring & synthetic data). All AWS SAM, Lambda, DynamoDB, and Bedrock integrations are implemented in `backend/` and `infrastructure/template.yaml` and ready for deployment once an AWS account is activated.

## Local Installation
```powershell
cd frontend
npm install
npm run dev
```

### Backend Unit Tests
```powershell
pytest backend/tests/test_scoring.py -v
```

## AWS Deployment (SAM)
```powershell
sam validate --lint --template-file infrastructure/template.yaml
sam build --template-file infrastructure/template.yaml
sam deploy --guided
```
Set `VITE_APP_MODE=cloud` and `VITE_API_URL=<ApiEndpoint>` in `frontend/.env` to connect the frontend to AWS.

## Future Enhancements
- Live DynamoDB scholarship sync & authenticated student assessment history
- College ERP/LMS attendance integration
- Expanded regional language support in Saathi AI
