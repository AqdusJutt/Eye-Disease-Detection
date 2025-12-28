# Eye Disease Detection Web Application

A professional, full-stack medical AI system for detecting retinal diseases from fundus images.

## Structure
- `frontend/`: Next.js (App Router) + Tailwind CSS + Framer Motion
- `backend/`: NestJS (Node.js) REST API
- `ml-service/`: Python FastAPI + TensorFlow/Keras + ReportLab

## Prerequisites
- Node.js (v18+)
- Python (v3.9+)
- npm or yarn

## Setup Instructions

### 1. ML Service (Python)
The ML Service loads the trained model and handles inference.

```bash
cd ml-service
pip install -r requirements.txt
python main.py
```
*Runs on port 8000.*

### 2. Backend (NestJS)
The Backend orchestrates requests and runs image uploads.

```bash
cd backend
npm install
npm run start
```
*Runs on port 3000.*

### 3. Frontend (Next.js)
The Frontend provides the medical dashboard.

```bash
cd frontend
npm install
npm run dev
```
*Runs on port 3001 (or 3000 if backend is on a different port, Next.js usually auto-detects).*

**Note:** Ensure Backend CORS is enabled (already configured) and points to `http://127.0.0.1:8000` for ML Service.

## Cloud Deployment Guide
1. **Containerization**: Create `Dockerfile` for each service.
2. **Frontend**: Deploy to Vercel or Netlify (Configure environment variables for Backend URL).
3. **Backend & ML Service**: Deploy to AWS EC2, Google Cloud Run, or Render.
    - **Note**: The ML service requires significant RAM for the TensorFlow model.
4. **Integration**: Update environment variables in Frontend to point to production Backend URL.

## Features
- **Multi-class Detection**: 8 Classes (Cataract, Glaucoma, Diabetic Retinopathy, etc.)
- **Smart Prediction**: "Safe Prediction" logic to warn about low-confidence results or false positives.
- **Quality Check**: Blur, Brightness, Contrast detection.
- **Advanced Reporting**: Auto-generated PDF with **Patient Image**, **Clinical Graphs**, and detailed medical disclaimer.
- **Interactive Graphs**: Radar chart for quality, Donut for confidence, Bar for probabilities.
