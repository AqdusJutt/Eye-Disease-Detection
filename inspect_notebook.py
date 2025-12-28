import json
import os

notebook_path = r"C:\Users\SH10\Desktop\BIOMEDICAL 2\model_train.ipynb"

try:
    with open(notebook_path, 'r', encoding='utf-8') as f:
        nb = json.load(f)
        
    for cell in nb['cells']:
        if cell['cell_type'] == 'code':
            source = "".join(cell['source'])
            if "ImageDataGenerator" in source or "flow_from_directory" in source or "classes" in source:
                print("--- CELL ---")
                print(source)
                print("------------")
except Exception as e:
    print(f"Error: {e}")
