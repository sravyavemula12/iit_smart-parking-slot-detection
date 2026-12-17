from ultralytics import YOLO
import os

# Get the directory of this script
script_dir = os.path.dirname(os.path.abspath(__file__))
print(f"Script directory: {script_dir}")

# Build path to data.yaml relative to this script directory
data_yaml_path = os.path.join(script_dir, "model", "data.yaml")

# Check if file exists
if not os.path.exists(data_yaml_path):
    raise FileNotFoundError(f"YAML file not found at: {data_yaml_path}")

print(f"Using data.yaml from: {data_yaml_path}")

# Load YOLOv8 model
model = YOLO("yolov8n.pt")  # Or any other variant (s, m, l)

# Train the model
model.train(
    data=data_yaml_path,
    epochs=40,
    imgsz=640,
    batch=8
)
