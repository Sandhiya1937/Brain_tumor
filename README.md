#  Brain Tumor Detection System

A deep learning–powered web application that detects, classifies, and segments brain tumors from MRI scans.  
The project uses a **FastAPI** backend for model inference and a **React** frontend for an interactive interface.

##  Features

- 🧩 Upload MRI images directly from the web app  
- 🧠 Tumor detection and classification using deep learning models  
- 🎯 Tumor region segmentation using U-Net architecture  
- 🌐 Integrated dice + focal loss to minimize loss
- ⚡ Fast inference powered by FastAPI backend  

## Tech Stack

**Frontend:**  
- React.js  
- Tailwind CSS / Material UI  

**Backend:**  
- FastAPI  
- Uvicorn  
- TensorFlow / Keras / PyTorch  
- NumPy, OpenCV, Pillow  

**Machine Learning Models:**  
- CNN for tumor detection  
- U-Net for segmentation  

##  Project Structure
```text
-BrainTumorDetection/
-│
-├── frontend/                
-│   ├── src/
-│   │   ├── components/
-│   │   │   ├── ResultDisplay.css
-│   │   │   ├── ResultDisplay.jsx
-│   │   │   ├── UploadForm.css
-│   │   │   └── UploadForm.jsx
-│   │   ├── App.css
-│   │   ├── App.jsx
-│   │   ├── index.css
-│   │   └── index.jsx
-│   ├── package.json
-│   └── ...
-│
-├── backend/                 
-│   ├── main.py             
-│   ├── model/
-│   │   ├── classification_model.h5
-│   │   └── segmentation_model.h5
-│   ├── utils.py
-│   └── requirements.txt
-│
-└── README.md
```
---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository
git clone https://github.com/<your-username>/BrainTumorDetection.git
cd BrainTumorDetection

### 2️⃣ Backend Setup (FastAPI)
cd backend
pip install -r requirements.txt

Run the backend server:
uvicorn main:app --reload --host 127.0.0.1 --port 8000
Backend runs at:
-> http://127.0.0.1:8000

### 3️⃣ Frontend Setup (React)
Open a new terminal and run:
cd frontend
npm install
npm start
Frontend runs at:
-> http://localhost:3000

### 4️⃣ Connecting Frontend & Backend
In your frontend API file (e.g., src/api.js), ensure the base URL points to:
http://127.0.0.1:8000


### Usage
Open the web app at http://localhost:3000
Upload an MRI scan image
Wait for the results:
  -> Tumor detection (Yes/No)
  -> Tumor type and grade
  -> Segmented tumor region visualization


###  Dataset
The project uses the Brain Tumor MRI Dataset from Kaggle:
1. https://www.kaggle.com/datasets/masoudnickparvar/brain-tumor-mri-dataset
2. https://www.kaggle.com/datasets/nikhilroxtomar/brain-tumor-segmentation

