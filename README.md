# 🌍 EcoTrack — Personal Carbon Footprint Tracker & AI Guide

EcoTrack is a beautiful, modern, and privacy-first web application designed to help individuals **understand, track, reduce, and share** their carbon footprint. Featuring localized Indian and global averages, personalized goal tracking, daily log streaks, and an interactive Gemini-powered **EcoAI Assistant**.

[![Deployed on Cloud Run](https://img.shields.io/badge/GCP_Cloud_Run-Deployed-blue?logo=googlecloud&logoColor=white&style=flat-square)](https://ecotrack-359296719807.us-central1.run.app)
[![Next.js 14](https://img.shields.io/badge/Next.js-14-black?logo=nextdotjs&logoColor=white&style=flat-square)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue?logo=typescript&logoColor=white&style=flat-square)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?logo=tailwindcss&logoColor=white&style=flat-square)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

---

## 📸 Screenshots

| 📊 Interactive Dashboard | 💡 EcoAI Assistant & Tips |
|:---:|:---:|
| ![Dashboard](./public/screenshots/dashboard.png) | ![Tips & Assistant](./public/screenshots/tips.png) |

---

## ✨ Features

- **⚡ Instant Activity Logging**: Log daily activities across 5 categories:
  - **Transport**: Commutes by car, bike, bus, train, or flight.
  - **Food**: Meal logs (beef, chicken, fish, vegetarian, vegan).
  - **Energy**: Electricity (kWh) and LPG consumption.
  - **Shopping**: Clothing, electronics, furniture, or generic items.
  - **Waste**: Recyclable and landfill waste tracking.
- **🧮 Scientific Calculations**: Auto-calculates emissions using IPCC AR6 & Central Electricity Authority (CEA) grid factors.
- **🤖 EcoAI Assistant**: Chat with a Gemini-powered environmental coach for personalized carbon reduction plans.
- **📈 Advanced Analytics**: Interactive area trends (last 7 days) and monthly breakdown pie charts built with Recharts.
- **🎯 Carbon Budgeting & Streaks**: Set a monthly limit (e.g., 150 kg), view a dynamic progress ring, and build a logging streak.
- **🎨 Modern Design System**: Responsive glassmorphism interface with custom dark mode colors and sleek micro-animations.

---

## 📐 Architecture & Data Flow

### 1. High-Level App Structure
```mermaid
graph TD
    User([User Client]) -->|Log Activity| UI[Next.js App Router UI]
    UI -->|Persist Logs| LS[(LocalStorage)]
    UI -->|Retrieve Factors| Calc[Emission Calculator Engine]
    UI -->|Fetch AI Tips| API[Next.js API Routes /api/tips]
    API -->|Get Insights| Gemini[Google Gemini API]
    
    classDef highlight fill:#10B981,stroke:#047857,stroke-width:2px,color:#fff;
    classDef external fill:#3B82F6,stroke:#1D4ED8,stroke-width:2px,color:#fff;
    class UI,Calc,API highlight;
    class Gemini external;
```

### 2. Emission Log Calculation Flow
```mermaid
sequenceDiagram
    autonumber
    User->>UI: Enter activity inputs (e.g., Car: 10km)
    UI->>Calculator: Pass inputs to getCarbonEquivalent(distance, 'car')
    Note over Calculator: Distance (10km) * Factor (0.21 kg/km)
    Calculator-->>UI: Return result (2.1 kg CO₂e)
    UI->>LocalStorage: Save activity entry
    UI->>User: Render updated Dashboard & weekly charts
```

### 3. EcoAI Assistant API Call Flow
```mermaid
sequenceDiagram
    autonumber
    User->>Tips UI: Enter question: "How do I reduce my food footprint?"
    Tips UI->>API Route: POST /api/tips (JSON Body: prompt + user logs)
    Note over API Route: Read GEMINI_API_KEY from Secret Manager
    API Route->>Gemini API: Send formatted prompt with carbon context
    Gemini API-->>API Route: Generate environmental advice
    API Route-->>Tips UI: Return markdown response
    Tips UI->>User: Display answers with streaming-like rendering
```

---

## 📁 Project Structure

```
ecotrack/
├── public/                 # Static assets (icons, screenshots)
├── src/
│   ├── app/                # Next.js App Router Pages
│   │   ├── api/tips/       # Gemini AI API route
│   │   ├── leaderboard/    # Friends comparisons & global rankings
│   │   ├── logger/         # Activity Logging page
│   │   ├── settings/       # Target Carbon Budget & profile settings
│   │   ├── share/          # Social Share Card Canvas generator
│   │   ├── tips/           # AI Coach & action guidelines
│   │   ├── layout.tsx      # App wrapper, responsive navigation, sidebar
│   │   └── page.tsx        # Dashboard page (Charts, Score Ring, vs India Avg)
│   ├── lib/
│   │   ├── emissions.ts    # Scientific emission factors (IPCC / CEA India)
│   │   └── storage.ts      # LocalStorage data persistence layer
│   └── styles/
│       └── globals.css     # Styling, variables, animations & scrollbars
├── Dockerfile              # Multi-stage production container setup
└── next.config.ts          # Standalone output builder config
```

---

## 🛠️ Local Development

### Prerequisites
- [Node.js v20+](https://nodejs.org/)
- A [Gemini API Key](https://aistudio.google.com/)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/ecotrack.git
   cd ecotrack
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up Environment Variables**:
   Create a `.env.local` file in the root directory:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open the browser**:
   Navigate to [http://localhost:3000](http://localhost:3000).

---

## 🚀 Deployment to Google Cloud Run

EcoTrack is configured for Cloud Run utilizing a Docker multi-stage build for optimal performance.

### 1. Build and Push Container using Cloud Build
```bash
gcloud config set project carbon-footprint-499410

# Create Artifact Registry Repository
gcloud artifacts repositories create ecotrack-repo \
  --repository-format=docker \
  --location=us-central1 \
  --description="EcoTrack Docker images"

# Submit build to Cloud Build
gcloud builds submit --tag us-central1-docker.pkg.dev/carbon-footprint-499410/ecotrack-repo/ecotrack:latest .
```

### 2. Configure Secret Manager for Gemini API Key
```bash
# Create the secret
gcloud secrets create GEMINI_API_KEY --replication-policy="automatic"

# Add your Gemini Key version
echo -n "YOUR_API_KEY" | gcloud secrets versions add GEMINI_API_KEY --data-file=-

# Grant Secret Accessor permissions to the Default Service Account
gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
  --member="serviceAccount:359296719807-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

### 3. Deploy to Cloud Run
```bash
gcloud run deploy ecotrack \
  --image us-central1-docker.pkg.dev/carbon-footprint-499410/ecotrack-repo/ecotrack:latest \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest
```

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
