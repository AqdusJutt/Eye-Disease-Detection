import tensorflow as tf
import os

model_path = r"C:\Users\SH10\Desktop\BIOMEDICAL 2\multi_disease_model.h5"

try:
    model = tf.keras.models.load_model(model_path)
    print(f"Input Shape: {model.input_shape}")
    print(f"Output Shape: {model.output_shape}")
    
    # Try to find class names if preserved in config (rare but possible) or just print summary
    # model.summary()
except Exception as e:
    print(f"Error loading model: {e}")
