# EcoTrack — Google Cloud Platform Deployment Guide

## Prerequisites
- [x] Google Cloud account with billing enabled
- [x] `gcloud` CLI installed and authenticated
- [x] Docker installed locally
- [x] Firebase CLI installed (`npm install -g firebase-tools`)

---

## Option 1: Deploy to Cloud Run (Recommended)

### Step 1: Set up GCP project
```bash
# Create new project (or use existing)
gcloud projects create ecotrack-app --name="EcoTrack"
gcloud config set project ecotrack-app

# Enable required APIs
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com \
  artifactregistry.googleapis.com
```

### Step 2: Add your Gemini API key to Secret Manager
```bash
echo -n "your_gemini_api_key" | \
  gcloud secrets create GEMINI_API_KEY --data-file=-
```

### Step 3: Build and push Docker image
```bash
# Create Artifact Registry repository
gcloud artifacts repositories create ecotrack-repo \
  --repository-format=docker \
  --location=asia-south1

# Build and push (from ecotrack/ directory)
gcloud builds submit --tag asia-south1-docker.pkg.dev/ecotrack-app/ecotrack-repo/ecotrack:latest .
```

### Step 4: Deploy to Cloud Run
```bash
gcloud run deploy ecotrack \
  --image asia-south1-docker.pkg.dev/ecotrack-app/ecotrack-repo/ecotrack:latest \
  --region asia-south1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --min-instances 1 \
  --max-instances 10 \
  --memory 512Mi \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest
```

Your app will be live at the Cloud Run URL! ✅

---

## Option 2: Firebase Hosting (Static Export)

For a simpler deployment without a backend (no AI tips), use Next.js static export:

### Step 1: Update next.config.ts
```typescript
const config = {
  output: 'export',
  trailingSlash: true,
}
```

### Step 2: Build and deploy
```bash
npm run build

# Initialize Firebase
firebase login
firebase init hosting
# Set public directory to "out"
# Configure as SPA: Yes

firebase deploy --only hosting
```

---

## Environment Variables for Production

Set these in Cloud Run or Firebase:

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Your Gemini API key from Google AI Studio |
| `NODE_ENV` | Set to `production` |
| `PORT` | Set to `8080` for Cloud Run |

---

## Cost Estimate

| Service | Free Tier | Paid (Startup) |
|---|---|---|
| Cloud Run | 2M requests/month free | ~$5-15/month |
| Firebase Hosting | 10GB/month free | ~$0.026/GB |
| Gemini API | 60 RPM free | ~$0.001/request |
| **Total** | **Free for small scale** | **~$5-20/month** |

---

## Custom Domain

```bash
# Add custom domain to Cloud Run
gcloud run domain-mappings create \
  --service ecotrack \
  --domain yourdomain.com \
  --region asia-south1
```
