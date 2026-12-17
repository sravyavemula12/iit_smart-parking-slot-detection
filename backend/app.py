from flask import Flask, Response, jsonify, request
from flask_cors import CORS
import cv2
import threading
from ultralytics import YOLO
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes, so React frontend can access APIs

# ====== CONFIG (match your Colab) ======
CONF_THRES = 0.5
OCC_COLOR = (0, 0, 255)   # red
EMP_COLOR = (0, 255, 0)   # green
TEXT_WHITE = (255, 255, 255)
#WEIGHTS = r"C:\Users\narot\Downloads\new_parking_dashboard_zip53 (2)\new_parking_dashboard_zip (2)\runs\detect\train30\weights\best.pt"
#WEIGHTS = r"C:\Users\amaro\Downloads\fin (1)\new_parking_dashboard_zip53 (2)\new_parking_dashboard_zip (2)\runs\detect\train30\weights\best.pt"
from pathlib import Path
BASE_DIR = Path(__file__).resolve().parent
WEIGHTS = str(BASE_DIR / "weights" / "best.pt")


# Load model once
detector = YOLO(WEIGHTS)
NAMES = detector.model.names  # class index -> name

# Video state (protected by a lock for thread safety)
_video_lock = threading.Lock()
_cap = None
_video_path = "car_video3.mp4"  # default video path

latest_counts = {"total_slots": 0, "occupied": 0, "empty": 0}

def _open_capture(path):
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        raise FileNotFoundError(f"Cannot open video: {path}")
    return cap

def set_video_source(path):
    global _cap, _video_path
    with _video_lock:
        _video_path = path
        if _cap is not None:
            try:
                _cap.release()
            except Exception:
                pass
        _cap = _open_capture(_video_path)

# Open initial video source
set_video_source(_video_path)

def count_and_draw_colab_style(frame):
    results_list = detector(frame, conf=CONF_THRES, verbose=False)

    total_slots = 0
    occupied_count = 0
    empty_count = 0

    colors = {}
    for i, name in NAMES.items():
        lower = str(name).strip().lower()
        if lower == "occupied":
            colors[i] = OCC_COLOR
        elif lower == "empty":
            colors[i] = EMP_COLOR
        else:
            colors[i] = (200, 200, 200)

    for r in results_list:
        if not hasattr(r, "boxes") or r.boxes is None:
            continue
        for box in r.boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0])
            cls_id = int(box.cls[0])
            conf = float(box.conf[0]) if box.conf is not None else 0.0
            label = NAMES.get(cls_id, str(cls_id))
            color = colors.get(cls_id, (200, 200, 200))

            total_slots += 1
            if label.lower() == "occupied":
                occupied_count += 1
            elif label.lower() == "empty":
                empty_count += 1

            cv2.rectangle(frame, (x1, y1), (x2, y2), color, 3)
            cv2.putText(frame, f"{label} {conf:.2f}",
                        (x1, max(0, y1 - 8)),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)

    cv2.putText(frame, f"Total Slots: {total_slots}", (20, 30),
                cv2.FONT_HERSHEY_SIMPLEX, 0.8, TEXT_WHITE, 2)
    cv2.putText(frame, f"Occupied: {occupied_count}", (20, 60),
                cv2.FONT_HERSHEY_SIMPLEX, 0.8, OCC_COLOR, 2)
    cv2.putText(frame, f"Empty: {empty_count}", (20, 90),
                cv2.FONT_HERSHEY_SIMPLEX, 0.8, EMP_COLOR, 2)

    return frame, total_slots, occupied_count, empty_count


def gen_frames():
    global latest_counts
    while True:
        with _video_lock:
            cap = _cap
        if cap is None:
            break

        ret, frame = cap.read()
        if not ret:
            with _video_lock:
                cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
            continue

        frame_copy = frame.copy()
        frame_copy, total, occ, emp = count_and_draw_colab_style(frame_copy)

        latest_counts.update({"total_slots": total, "occupied": occ, "empty": emp})

        ok, buffer = cv2.imencode(".jpg", frame_copy)
        if not ok:
            continue
        yield (b"--frame\r\nContent-Type: image/jpeg\r\n\r\n" +
               buffer.tobytes() + b"\r\n")


@app.route("/")
def index():
    # React frontend should be served separately.
    return jsonify({"msg": "Use React frontend on port 3000 or wherever."})


@app.route("/video_feed")
def video_feed():
    return Response(gen_frames(),
                    mimetype="multipart/x-mixed-replace; boundary=frame")


@app.route("/get_counts")
def get_counts():
    return jsonify(latest_counts)


@app.route("/set_video")
def set_video():
    path = request.args.get("path")
    if not path:
        return jsonify({"ok": False, "msg": "Provide ?path=/full/or/relative/path.mp4"}), 400
    try:
        set_video_source(path)
        return jsonify({"ok": True, "path": path})
    except Exception as e:
        return jsonify({"ok": False, "msg": str(e)}), 400


if __name__ == "__main__":
    app.run(debug=True, threaded=True)