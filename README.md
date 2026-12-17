# Smart Parking Slot Detection System

Real-time parking slot occupancy detection and management dashboard built with **YOLOv8**, **Python (Flask)**, **Node.js (Express + MongoDB)**, and **React (Vite)**.

## Features
- **Real-Time Vehicle & Slot Detection:** Uses a custom-trained YOLOv8 model to detect occupied and empty parking spaces from live video feeds.
- **Live Monitoring Dashboard:** Displays total, occupied, and available slot counts alongside an annotated live video stream.
- **Full-Stack Authentication & Role Management:** Supports user registration/login and admin views.

## How to Run Locally

### 1. Python YOLO Inference Server (Port 5000)
```bash
cd backend
pip install -r requirements.txt
python app.py


cd backend
npm install
node server.js

cd frontend
npm install
npm run dev

@"
# Smart Parking Slot Detection System

Real-time parking slot occupancy detection and management dashboard built with YOLOv8, Python (Flask), Node.js (Express + MongoDB), and React (Vite).

## Features
- Real-Time Vehicle & Slot Detection using a custom-trained YOLOv8 model.
- Live Monitoring Dashboard showing total, occupied, and empty slot counts with live video feed.
- Full-Stack User Authentication and Admin Management.

## How to Run Locally
1. Python YOLO Server (Port 5000): cd backend -> pip install -r requirements.txt -> python app.py
2. Node.js API Server (Port 4000): cd backend -> npm install -> node server.js
3. React Frontend (Port 5173): cd frontend -> npm install -> npm run dev
