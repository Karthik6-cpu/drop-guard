# DropGuard — Windows PowerShell AWS Deployment Guide

## 1. Prerequisites
Install the following on Windows if not already present:
- **AWS CLI v2**: `winget install Amazon.AWSCLI`
- **AWS SAM CLI**: `winget install Amazon.SAM-CLI`
- **Git**: `winget install Git.Git`
- **Node.js (v20+)**: `winget install OpenJS.NodeJS.LTS`
- **Python 3.12+**: `winget install Python.Python.3.12`

## 2. Configure AWS Credentials
```powershell
aws configure
```
Enter your IAM Access Key ID, Secret Access Key, default region (e.g., `ap-south-1` or `us-east-1`), and output format (`json`).

## 3. Enable Amazon Bedrock Model Access
In the AWS Console → **Amazon Bedrock** → **Model access**, ensure `amazon.nova-lite-v1:0` (Amazon Nova Lite) is enabled in your chosen region.

## 4. Validate, Build, and Deploy Backend (SAM)
```powershell
cd C:\Users\raman\.gemini\antigravity\scratch\dropguard
sam validate --lint --template-file infrastructure/template.yaml
sam build --template-file infrastructure/template.yaml
sam deploy --guided
```
Copy the `ApiEndpoint` output URL from `sam deploy`.

## 5. Connect Frontend to Cloud Mode
Create `frontend\.env` from `.env.example`:
```env
VITE_APP_MODE=cloud
VITE_API_URL=https://<your-api-id>.execute-api.<region>.amazonaws.com
```
Then build and deploy `frontend/` to **AWS Amplify Hosting** (or run `npm run build` and upload `frontend/dist`).

## 6. Cleanup (Avoid Ongoing Charges)
```powershell
sam delete --stack-name dropguard
```
