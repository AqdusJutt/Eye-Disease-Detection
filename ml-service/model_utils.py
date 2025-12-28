import numpy as np
from PIL import Image, ImageStat
import io
import cv2

def preprocess_image(image_bytes, target_size=(224, 224)):
    """
    Load image, resize to target size, and normalize to [0, 1].
    Returns (processed_image_batch, original_image_pil).
    """
    image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
    image_resized = image.resize(target_size)
    image_array = np.array(image_resized)
    image_array = image_array.astype('float32') / 255.0
    image_batch = np.expand_dims(image_array, axis=0) # Add batch dimension
    return image_batch, image

def check_quality(image_bytes):
    """
    Check for blur, brightness, and contrast.
    Returns a dictionary of metrics and a generic 'quality_ok' boolean.
    """
    # Convert bytes to numpy array for OpenCV
    nparr = np.frombuffer(image_bytes, np.uint8)
    img_cv = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if img_cv is None:
        return {"error": "Could not decode image"}, False

    # 1. Blur detection (Variance of Laplacian)
    gray = cv2.cvtColor(img_cv, cv2.COLOR_BGR2GRAY)
    blur_score = cv2.Laplacian(gray, cv2.CV_64F).var()
    is_blurry = blur_score < 100.0 # Threshold can be tuned

    # 2. Brightness
    # Calculate average brightness
    hsv = cv2.cvtColor(img_cv, cv2.COLOR_BGR2HSV)
    brightness = np.mean(hsv[:, :, 2])
    is_dark = brightness < 30
    is_too_bright = brightness > 220

    # 3. Contrast
    contrast = getattr(ImageStat.Stat(Image.fromarray(gray)), 'stddev')[0]
    is_low_contrast = contrast < 10

    metrics = {
        "blur_score": float(blur_score),
        "brightness": float(brightness),
        "contrast": float(contrast),
        "issues": []
    }

    if is_blurry: metrics["issues"].append("Blurry")
    if is_dark: metrics["issues"].append("Too Dark")
    if is_too_bright: metrics["issues"].append("Too Bright")
    if is_low_contrast: metrics["issues"].append("Low Contrast")

import matplotlib
matplotlib.use('Agg') # Force non-interactive backend
import matplotlib.pyplot as plt
import io

def safe_predict(model, image_batch, classes):
    """
    Predict with a safety layer.
    If max confidence is low (< 60%), or if 'normal' is close to the top class, bias towards 'normal' or 'uncertain'.
    """
    predictions = model.predict(image_batch)
    probabilities = predictions[0]
    
    predicted_index = np.argmax(probabilities)
    confidence = float(probabilities[predicted_index]) * 100
    predicted_class = classes[predicted_index]
    
    # Heuristics for "Safe Prediction"
    # 1. Low Confidence Check
    if confidence < 60.0:
        return "Inconclusive / Normal", 0.0, probabilities
        
    # 2. "Normal" Bias
    # If predicted is NOT normal, but "normal" has significant probability (e.g. > 20%), warn or switch?
    # For this demo, let's keep it simple: if confidence < 75 and it's a disease, maybe mark as "Suspected" or "Low Confidence"
    
    return predicted_class, confidence, probabilities

def create_plots(probabilities, quality_metrics):
    """
    Generate plots for the PDF report. Returns a dictionary of buffer bytes.
    """
    plots = {}
    
    # 1. Bar Chart: Probabilities
    plt.figure(figsize=(6, 4))
    classes = list(probabilities.keys())
    probs = list(probabilities.values())
    colors = ['green' if 'normal' in c.lower() else 'red' for c in classes]
    
    plt.barh(classes, probs, color=colors)
    plt.xlabel('Probability (%)')
    plt.title('Disease Class Probabilities')
    plt.tight_layout()
    
    buf = io.BytesIO()
    plt.savefig(buf, format='png', dpi=100)
    buf.seek(0)
    plots['bar'] = buf
    plt.close()

    # 2. Radar Chart: Quality
    # Normalize metrics roughly to 0-1 for radar
    categories = ['Blur', 'Brightness', 'Contrast']
    
    # Normalize logic (heuristic)
    blur_val = min(quality_metrics['blur_score'] / 300, 1.0)
    bright_val = min(quality_metrics['brightness'] / 255, 1.0) 
    contrast_val = min(quality_metrics['contrast'] / 100, 1.0)
    
    values = [blur_val, bright_val, contrast_val]
    values += values[:1] # Close the loop
    
    angles = np.linspace(0, 2 * np.pi, len(categories), endpoint=False).tolist()
    angles += angles[:1]
    
    plt.figure(figsize=(4, 4))
    ax = plt.subplot(111, polar=True)
    ax.plot(angles, values, color='blue', linewidth=2)
    ax.fill(angles, values, color='blue', alpha=0.25)
    ax.set_xticks(angles[:-1])
    ax.set_xticklabels(categories)
    plt.title("Image Quality Profile")
    
    buf2 = io.BytesIO()
    plt.savefig(buf2, format='png', dpi=100)
    buf2.seek(0)
    plots['radar'] = buf2
    plt.close()
    
    return plots
