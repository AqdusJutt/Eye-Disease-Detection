import requests
import os

url = "http://localhost:3000/diagnosis/upload"
image_path = r"C:\Users\SH10\Desktop\BIOMEDICAL 2\Shah.jpg"

if not os.path.exists(image_path):
    print(f"Test image not found at {image_path}")
    exit(1)

try:
    with open(image_path, "rb") as f:
        files = {"file": f}
        response = requests.post(url, files=files)
        
    print("Status Code:", response.status_code)
    print("Response JSON:", response.json())
except Exception as e:
    print(f"Request failed: {e}")
