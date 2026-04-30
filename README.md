# AI Document Analysis Workflow

An AWS Step Functions workflow that ingests a document, extracts text via Lambda, summarizes and classifies it using **Amazon Bedrock Claude Sonnet**, then stores results and sends a notification.

A second express workflow provides standalone rapid sentiment analysis on short text.

---

## Workflows

### DocumentAnalysisPipeline
Full document processing pipeline:

```
IngestDocument → ExtractText → SummarizeDocument (Bedrock) → ClassifyDocument (Bedrock) → StoreAnalysis → NotifyAnalysisComplete
```

### ExpressSentimentAnalysis
Single-state express workflow for fast sentiment scoring of short text snippets.

---

## AWS Prerequisites

### 1. Enable Amazon Bedrock Model Access

This workflow uses **Amazon Nova Lite** (`us.amazon.nova-lite-v1:0`) via the AWS cross-region inference profile. You must explicitly enable model access before invocations will succeed.

1. Sign in to the **AWS Console**
2. Navigate to **Amazon Bedrock → Model access** (left sidebar)
3. Make sure you are in the **correct region** for your AWS profile (e.g. `us-west-1`, `us-west-2`)
4. Click **Modify model access**
5. Enable **Amazon Nova Lite** (Amazon)
6. Click **Save changes** — access is typically granted within a few minutes

> **Note:** The cross-region inference profile (`us.amazon.nova-lite-v1:0`) routes requests across US regions automatically, but model access must still be enabled in at least one US region associated with your account. Nova Lite is generally available in us-east-1 and us-west-2.

---

### 2. IAM Permissions

The IAM user or role used to invoke these workflows must have `bedrock:InvokeModel` permission.

#### Option A — Inline policy on an IAM user (quickest for local dev)

1. Go to **IAM → Users → {your user} → Add permissions → Create inline policy**
2. Switch to the **JSON** editor and paste:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowBedrockInvoke",
      "Effect": "Allow",
      "Action": [
        "bedrock:InvokeModel",
        "bedrock:InvokeModelWithResponseStream"
      ],
      "Resource": "*"
    }
  ]
}
```

3. Name the policy `BedrockInvokeModel` and save.

#### Option B — Managed policy (shared across multiple users/roles)

Create a customer-managed policy with the JSON above and attach it to any user or role that needs Bedrock access.

#### For deployed Step Functions state machines

The SAM `template.yaml` already includes the required policy on the state machine execution role:

```yaml
Policies:
  - Statement:
      - Effect: Allow
        Action: bedrock:InvokeModel
        Resource: "*"
```

This is applied automatically when you deploy with SAM — no extra setup needed for deployed workflows.

---

### 3. AWS Profile Region

Bedrock is a **regional service**. The model must be invoked in a region where:
- Your account has model access enabled
- The cross-region inference profile (`us.*`) is supported (US regions only)

When running locally with **Thrubit**, the region is read automatically from your `~/.aws/config` profile. Make sure the profile region matches where you enabled model access:

```ini
# ~/.aws/config
[profile thrubit]
region = us-west-2
```

Supported regions for `us.anthropic.claude-sonnet-4-6`:
- `us-east-1` (N. Virginia)
- `us-west-2` (Oregon)

> `us-west-1` (N. California) does not support Bedrock. If your profile uses `us-west-1`, change it to `us-west-2`.

**Nova Lite** is an Amazon-native model — no third-party model provider agreement required. Just enable it in Model access and it's ready to use.

---

## Running Locally with Thrubit

1. Open **Thrubit** and go to **Settings → AWS** — set your profile (e.g. `thrubit`)
2. Or set a per-project profile via the project settings modal
3. Select the **DocumentAnalysisPipeline** or **ExpressSentimentAnalysis** machine
4. Use one of the provided event files as input:

**`events/event-document.json`** — for DocumentAnalysisPipeline:
```json
{
  "documentId": "doc-2026-001",
  "documentType": "PDF",
  "source": "S3_UPLOAD",
  "submittedBy": "user@example.com",
  "metadata": {
    "title": "Q1 2026 Business Review",
    "department": "Finance",
    "confidentiality": "INTERNAL",
    "tags": ["quarterly", "finance", "review"]
  }
}
```

**`events/event-text.json`** — for ExpressSentimentAnalysis:
```json
{
  "text": "The new product launch exceeded all expectations..."
}
```

---

## Deploying to AWS

Requires the [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html).

```bash
sam build
sam deploy --guided
```

Follow the prompts to set your stack name, region, and confirm IAM role creation.
