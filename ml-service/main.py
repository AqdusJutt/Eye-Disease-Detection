from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel
from typing import List, Optional, Dict
import uvicorn
import tensorflow as tf
import numpy as np
import io
import os
import json
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from reportlab.lib import colors

from model_utils import preprocess_image, check_quality, safe_predict, create_plots

app = FastAPI(title="Eye Disease Detection API")

# Load Model (Global)
MODEL_PATH = r"C:\Users\SH10\Desktop\BIOMEDICAL 2\multi_disease_model.h5"
try:
    model = tf.keras.models.load_model(MODEL_PATH)
    print("Model loaded successfully.")
except Exception as e:
    print(f"FAILED to load model: {e}")
    model = None

# Define Classes (Alphabetical order of merged_dataset)
CLASSES = [
    'Bulging_Eyes', 'Cataracts', 'Crossed_Eyes', 'Glaucoma', 
    'Uveitis', 'cataract', 'diabetic_retinopathy', 'normal'
]

@app.get("/")
def read_root():
    return {"status": "ok", "service": "Eye Disease Detection ML Service"}

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    try:
        contents = await file.read()
        
        # Quality Check
        try:
            quality_metrics, quality_ok = check_quality(contents)
        except Exception as e:
            print(f"Quality Check Failed: {e}")
            quality_metrics = {"issues": ["Quality Check Failed"], "blur_score":0, "brightness":0, "contrast":0}
            quality_ok = True # Proceed anyway
        
        # Preprocess
        img_batch, _ = preprocess_image(contents)
        
        # Inference with Safety Logic
        predicted_class, confidence, probabilities = safe_predict(model, img_batch, CLASSES)
        
        # Format Class Probabilities
        # Ensure probabilities is iterable and castable
        class_probs = {}
        for cls, prob in zip(CLASSES, probabilities):
            try:
                class_probs[cls] = float(prob) * 100
            except:
                class_probs[cls] = 0.0
        
        return {
            "predicted_class": predicted_class,
            "confidence": confidence,
            "quality_metrics": quality_metrics,
            "quality_ok": quality_ok,
            "probabilities": class_probs,
            "warnings": quality_metrics.get("issues", [])
        }

    except Exception as e:
        import traceback
        trace_str = traceback.format_exc()
        print(f"PREDICTION ERROR: {trace_str}")
        return JSONResponse(status_code=500, content={"message": f"Prediction Failed: {str(e)}", "trace": trace_str})

@app.post("/generate-report")
async def generate_report(
    file: UploadFile = File(None),
    data: str = Form(...)
):
    try:
        # 0. Parse Data
        try:
            request_data = json.loads(data)
            print(f"DEBUG: Report Data received: {request_data.keys()}")
        except Exception as e:
            print(f"ERROR Parsing JSON: {e}")
            request_data = {}

        buffer = io.BytesIO()
        c = canvas.Canvas(buffer, pagesize=letter)
        width, height = letter

        # 1. Header
        c.setFont("Helvetica-Bold", 24)
        c.setFillColor(colors.darkblue)
        c.drawString(50, height - 50, "OphthalmoAI Clinical Report")
        c.setFillColor(colors.black)
        
        c.setStrokeColor(colors.blue)
        c.setLineWidth(2)
        c.line(50, height - 65, width - 50, height - 65)

        # 2. Patient Info
        c.setFont("Helvetica-Bold", 14)
        c.drawString(50, height - 100, "Patient Information")
        c.setFont("Helvetica", 12)
        c.drawString(50, height - 120, f"Name: {request_data.get('patientName', 'N/A')}")
        c.drawString(250, height - 120, f"ID: {request_data.get('patientId', 'N/A')}")
        c.drawString(50, height - 140, f"Date: {request_data.get('date', 'Today')}")

        # 3. Diagnosis Results
        c.setFont("Helvetica-Bold", 14)
        c.drawString(50, height - 180, "Diagnosis Results")
        
        diagnosis = request_data.get('diagnosis', 'Unknown')
        is_normal = 'normal' in diagnosis.lower()
        
        try:
            result_color = colors.lightgreen if is_normal else colors.mistyrose
            c.setFillColor(result_color)
            c.rect(50, height - 240, width - 100, 50, fill=1, stroke=0)
            c.setFillColor(colors.black)
        except Exception:
            pass # Paint safety
            
        c.setFont("Helvetica-Bold", 18)
        c.drawString(70, height - 215, f"Prediction: {diagnosis}")
        c.setFont("Helvetica", 14)
        val_conf = request_data.get('confidence', 0)
        c.drawString(70, height - 235, f"Confidence: {float(val_conf):.1f}%")

        # 4. Patient Image
        c.drawString(50, height - 290, "Retinal Scan:")
        if file:
            try:
                image_bytes = await file.read()
                img_reader = ImageReader(io.BytesIO(image_bytes))
                c.drawImage(img_reader, 50, height - 450, width=150, height=150, preserveAspectRatio=True)
            except Exception as e:
                print(f"ERROR Drawing Image: {e}")
                c.drawString(50, height - 350, "[Image Error]")
        else:
             c.drawString(50, height - 350, "[No Image Provided]")

        # 5. Graphs
        try:
            probs = request_data.get('probabilities', {})
            metrics = request_data.get('imageQuality', {})
            # Only try to plot if we have data
            if probs: 
                plots = create_plots(probs, metrics if metrics else {'blur_score':0, 'brightness':0, 'contrast':0})
                if 'bar' in plots:
                     bar_reader = ImageReader(plots['bar'])
                     c.drawImage(bar_reader, 220, height - 480, width=300, height=200, preserveAspectRatio=True)
        except Exception as e:
            print(f"ERROR Drawing Plots: {e}")
            c.drawString(220, height - 350, "[Graph Generation Failed]")

        # 6. Conclusion
        c.setFont("Helvetica-Bold", 12)
        c.drawString(50, 150, "Clinical Interpretation:")
        c.setFont("Helvetica", 10)
        
        conclusion = "The AI analysis indicates a healthy retina." if is_normal else f"The AI analysis has detected patterns consistent with {diagnosis}. This is a screening result."
        c.drawString(50, 135, conclusion)
        
        # Footer
        c.setStrokeColor(colors.grey)
        c.line(50, 80, width - 50, 80)
        c.setFont("Helvetica-Oblique", 9)
        c.setFillColor(colors.grey)
        c.drawString(50, 60, "DISCLAIMER: This report is generated by an automated AI pipeline and is NOT a medical diagnosis.")
        c.drawString(50, 50, "Please consult a certified ophthalmologist for clinical validation.")

        c.showPage()
        c.save()
        
        buffer.seek(0)
        return Response(content=buffer.getvalue(), media_type="application/pdf", headers={"Content-Disposition": "attachment; filename=report.pdf"})

    except Exception as e:
        import traceback
        traceback.print_exc()
        # Return a simple error PDF instead of 500? Or just details
        return JSONResponse(status_code=500, content={"detail": f"Report Gen Failed: {str(e)}"})

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
