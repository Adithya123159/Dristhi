# Drishti — Multimodal Avian Intelligence & Bioacoustics Identification Platform

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%203.1.0-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![TensorFlow](https://img.shields.io/badge/Deep%20Learning-TensorFlow%20%2F%20MobileNetV2-FF6F00?style=flat-square&logo=tensorflow)](https://www.tensorflow.org/)
[![Librosa](https://img.shields.io/badge/Bioacoustics-Librosa%20Signal%20Processing-2B5B84?style=flat-square)](https://librosa.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB%208.2%20%2B%20SQLite-47A248?style=flat-square&logo=mongodb)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/Academic%20Project-MCA%20VCET%20Puttur-emerald?style=flat-square)](#academic-project-information)

**Drishti** is an advanced, production-grade multimodal artificial intelligence platform designed for automated avian species identification, visual explainability, bioacoustic audio classification, and comprehensive ecological documentation. 

The system unifies deep learning computer vision (**MobileNetV2** transfer learning), digital signal processing (**Librosa** Short-Time Fourier Transform & Log-Power Mel Spectrograms), Explainable AI (**Grad-CAM** visual attention mapping), and large-scale multimodal reasoning (**Google Gemini 2.5 / 2.0**) into an intuitive, responsive web application built with **React 18, Vite, and Tailwind CSS**.

---

## 🎓 Academic Project Information

- **Project Title:** Drishti — Multimodal Avian Intelligence & Bioacoustics Identification Platform
- **Student Name:** Hithesh K
- **University Seat Number (USN):** `4VP25MC014`
- **Department:** Department of Master of Computer Applications (MCA)
- **Institution:** Vivekananda College of Engineering & Technology (VCET), Puttur
- **Academic Year:** 2026–2027

---

## 📌 Table of Contents

1. [Executive Summary](#-executive-summary)
2. [Key System Features](#-key-system-features)
3. [System Architecture](#-system-architecture)
4. [Technology Stack](#-technology-stack)
5. [Project Directory Structure](#-project-directory-structure)
6. [Prerequisites & System Requirements](#-prerequisites--system-requirements)
7. [Installation & Setup Guide](#-installation--setup-guide)
8. [How to Run the Project](#-how-to-run-the-project)
9. [Complete REST API Reference](#-complete-rest-api-reference)
10. [Multimodal Pipelines & Algorithms](#-multimodal-pipelines--algorithms)
    - [Image Classification & Grad-CAM Explainability](#1-image-classification--grad-cam-explainability)
    - [Bioacoustic Audio Classification & Mel Spectrograms](#2-bioacoustic-audio-classification--mel-spectrograms)
    - [Avian Sound & Image Validation Engine](#3-avian-sound--image-validation-engine)
11. [Comprehensive 6-Section Biological Profiles](#-comprehensive-6-section-biological-profiles)
12. [User Authentication & Security](#-user-authentication--security)
13. [Troubleshooting & FAQ](#-troubleshooting--faq)

---

## 📖 Executive Summary

Accurate bird identification plays a vital role in ecological biodiversity monitoring, agricultural pest management, and wildlife conservation. However, conventional identification requires either expert field ornithologists or isolated single-modality tools (image-only or audio-only).

**Drishti** bridges this gap through a unified multimodal architecture:
- **Vision Pipeline:** Ingests field photographs, runs Laplacian blur detection, verifies bird presence to reject non-avian subjects (cars, human portraits, animals), executes transfer-learned MobileNetV2 classification across 100 Indian avian species, and projects Grad-CAM visual attention heatmaps to explain *why* the model made its decision.
- **Bioacoustic Pipeline:** Ingests field audio recordings, strips background low-frequency environmental rumble (< 350 Hz) and conversational speech (350–2000 Hz), detects authentic avian harmonic vocalizations (400–9000 Hz), computes Log-Power Mel Spectrograms, and classifies species using deterministic bioacoustic feature embeddings and spectral descriptors.
- **Ecological Intelligence:** Attaches an authoritative 6-section biological profile (taxonomy, physical traits, living period / lifespan, habitat, diet, and behavior) conforming to eBird, Cornell Lab of Ornithology, and IUCN Red List standards, with one-click official PDF field dossier generation.

---

## 🌟 Key System Features

### 1. 👁️ Dual-Modality Identification
- **Vision Mode:** Drag-and-drop or file upload supporting `.jpg`, `.jpeg`, `.png`, and `.webp` up to 15 MB.
- **Bioacoustic Mode:** Audio recording upload supporting `.wav`, `.mp3`, `.flac`, `.m4a`, and `.ogg` up to 25 MB (up to 3 minutes duration).

### 2. 🧠 Deep Learning Vision Model (MobileNetV2)
- Pre-trained on ImageNet and fine-tuned on curated Indian bird datasets with inverted residual bottlenecks and depthwise separable convolutions.
- Delivers real-time inference latency (40–80 ms) with top-5 ranked candidate predictions and confidence calibration.

### 3. 🔍 Explainable AI (Grad-CAM Visual Heatmaps)
- Generates Gradient-weighted Class Activation Mapping (**Grad-CAM**) overlaid directly on the uploaded image.
- Highlights diagnostic anatomical regions (beak, crest, plumage, tail feathers) utilized by the neural network during inference.

### 4. 🎵 Bioacoustic Signal Processing & Mel Spectrograms
- Full digital signal processing (DSP) pipeline via **Librosa**.
- Computes Short-Time Fourier Transform (STFT), Spectral Centroid, Spectral Rolloff, Zero-Crossing Rate (ZCR), and 20-dimensional Mel-Frequency Cepstral Coefficients (MFCCs).
- Generates high-resolution **Log-Power Mel Spectrogram** plots (Frequency vs. Time) in the 400 Hz – 9000 Hz avian bioacoustic band.
- Built-in HTML5 audio waveform player for immediate listening.

### 5. 🛡️ Robust Input Validation & Non-Bird Filtering
- **Image Validation:** Rejects non-bird subjects (vehicles, humans, dogs, blank images, graphics) with explicit alerts: *"No bird detected. Please upload a clear photo of a bird."* Rejects blurry images using Laplacian variance thresholds (< 15.0).
- **Audio Validation:** Rejects pure human speech conversations, motor traffic rumble, silence (RMS energy < 0.0015), or corrupted clips with clear diagnostic messages.
- **Strict Format Gating:** Unsupported file formats immediately trigger friendly validation messages.

### 6. 📋 6-Section Biological Dossiers with Living Period (Lifespan)
- Every identification automatically attaches rich taxonomic and ecological details across six structured domains:
  1. **Basic Identification:** Common name, scientific name, genus, family, order, IUCN Red List status.
  2. **Physical Characteristics:** General appearance, plumage coloration, size/morphometrics, and **Living Period (Lifespan & Longevity)** displaying average wild lifespan and maximum recorded captivity years.
  3. **Habitat & Distribution:** Natural habitat, geographic range across South Asia, and typical ecosystems.
  4. **Feeding Habits & Niche:** Dietary category (frugivore, carnivore, omnivore, etc.), food items, and foraging strategy.
  5. **Behavior & Lifestyle:** Diurnal/nocturnal rhythm, flocking vs. solitary habits, breeding, and nesting architecture.
  6. **Ecological Importance & Scientific Sources:** Seed dispersal, apex scavenging, and citations from eBird, Cornell Lab, and IUCN.

### 7. 📄 One-Click Species Field Dossier PDF Exporter
- Download an official, publication-ready A4 PDF dossier directly from the species explorer modal or identification screen.
- Features dual-mode generation: server-side PDF generation using ReportLab/WeasyPrint and client-side instant print fallback.

### 8. 🔒 Secure Authentication & Protected Dashboard Gate
- Complete user registration and sign-in flow backed by MongoDB and SQLite.
- **Protected Access Rule:** Unauthenticated visitors are confined to the landing page; once logged in as an authenticated user, the landing page is bypassed and the dashboard is presented directly.

### 9. 📚 100 Species Encyclopedia & Classification Audit History
- Interactive, searchable catalog of all 100 supported Indian bird species with A–Z filters and IUCN status filters.
- Persistent audit logs recording uploaded files, timestamps, confidence scores, spectrogram URLs, and exportable JSON logs.

---

## 🏗️ System Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                        User Web Browser / Client                       │
│             React 18 + Vite + Tailwind CSS + Lucide Icons              │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTP / REST / Multipart
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                 FastAPI Asynchronous Gateway (Port 8000)               │
├───────────────────────────────────┬────────────────────────────────────┤
│  Validation & Security Layer      │  Service Orchestration Layer       │
│  - Image Validation Service       │  - Vision Classification Engine    │
│  - Audio Bioacoustics Validator   │  - Bioacoustics Processor (Librosa)│
│  - JWT & Session Controller       │  - Gemini Multimodal Fallback      │
└─────────────────┬─────────────────┴──────────────────┬─────────────────┘
                  │                                    │
                  ▼                                    ▼
┌───────────────────────────────────┐┌───────────────────────────────────┐
│     AI / DSP Inference Engines    ││        Persistence Layer          │
├───────────────────────────────────┤├───────────────────────────────────┤
│ • MobileNetV2 Deep Vision Model   ││ • MongoDB 8.2 (Users, Audit Logs) │
│ • Grad-CAM Explainability Engine  ││ • SQLite (history.db fallback)    │
│ • Librosa Audio DSP & Spectrograms││ • Local Storage (/backend/uploads)│
│ • Google Gemini Multimodal REST   ││ • 100 Species Knowledge Database  │
└───────────────────────────────────┘└───────────────────────────────────┘
```

---

## 💻 Technology Stack

| Domain | Technology / Library | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React.js | 18.3.1 | Component-driven UI architecture |
| **Build Tool** | Vite | 6.4.5 | Fast Hot Module Replacement (HMR) & bundling |
| **Styling** | Tailwind CSS | 3.4.17 | Modern utility-first nature/emerald aesthetic |
| **Icons & Visuals** | Lucide React | 0.475.0 | Clean avian and navigation iconography |
| **Charts** | Recharts | 2.15.1 | Interactive probability distribution charts |
| **Backend Framework** | FastAPI | 0.115.8 | High-performance asynchronous REST API |
| **ASGI Server** | Uvicorn | 0.34.0 | Asynchronous HTTP server implementation |
| **Deep Learning** | TensorFlow / Keras | 2.21.0 | MobileNetV2 vision model inference & Grad-CAM |
| **Audio & Bioacoustics**| Librosa | 0.10.2 | STFT, MFCCs, Mel Spectrogram generation |
| **Computer Vision** | OpenCV (cv2) & Pillow | 4.10.0 / 11.1 | Image decode, resize, Laplacian blur checks |
| **Numerical Computing** | NumPy & SciPy | 1.26.4 / 1.15 | Array math, matrix transformations, FFT |
| **Primary Database** | MongoDB Community | 8.2.6 | User sessions, identification logs, telemetry |
| **Relational Database** | SQLite | 3.x | Lightweight embedded fallback database |
| **Multimodal Cloud AI** | Google Gemini API | 2.5 / 2.0 Flash | Zero-shot taxonomy verification & biological depth |

---

## 📂 Project Directory Structure

```
d:\Dristhi\
├── backend/
│   ├── uploads/                      # Uploaded images, audio, spectrograms, Grad-CAM maps
│   ├── audio_service.py              # Bioacoustic verification, STFT, MFCC, Mel Spectrograms
│   ├── database.py                   # SQLite ORM for user auth and classification logs
│   ├── gemini_service.py             # Google Gemini Multimodal REST API client
│   ├── gradcam_service.py            # Gradient-weighted Class Activation Mapping (Grad-CAM)
│   ├── main.py                       # FastAPI application, route handlers, and lifespan lifecycle
│   ├── mongo_db.py                   # MongoDB PyMongo service for history, telemetry, thresholds
│   ├── pdf_exporter.py               # Field dossier PDF generation service
│   ├── species_detail_service.py     # 6-section biological profile generator (100 species)
│   └── validation_service.py         # Image format, size, blur, and non-bird presence checks
│
├── frontend/
│   ├── public/                       # Static public assets
│   ├── src/
│   │   ├── assets/                   # Avian wallpapers, hero peacock backgrounds
│   │   ├── components/               # Navbar, Sidebar, SpeciesModal, StructuredBirdResult, etc.
│   │   ├── pages/                    # DashboardHome, IdentifyBird, History, Settings, AuthPage
│   │   ├── services/                 # api.js client communication layer
│   │   ├── utils/                    # statusBadges.js and UI utilities
│   │   ├── App.jsx                   # Root application router and auth gate
│   │   └── main.jsx                  # React DOM entry point
│   ├── package.json                  # Frontend dependencies and scripts
│   └── vite.config.js                # Vite build and dev server configuration
│
├── data/
│   ├── indian_birds_dataset/         # Curated 100 Indian bird species image folders
│   ├── mongodb/                      # MongoDB WiredTiger storage engine directory
│   └── bird_info.json                # Complete biological database for 100 species
│
├── models/
│   ├── best_model.h5                 # Fine-tuned MobileNetV2 trained neural weights
│   └── model_class_mapping.json      # Index-to-species folder identifier mapping
│
├── src/
│   ├── config.py                     # Global model and image configuration parameters
│   ├── dataset.py                    # Data loader and batch generator pipelines
│   ├── predict.py                    # BirdClassifier inference class
│   ├── preprocessing.py              # MobileNetV2 normalization [-1, 1] & augmentation
│   └── train.py                      # Transfer learning training pipeline
│
├── requirements.txt                  # Python dependencies
└── README.md                         # Project documentation
```

---

## ⚙️ Prerequisites & System Requirements

- **Operating System:** Windows 10/11, macOS, or Linux (Ubuntu 20.04+)
- **Python:** Version 3.10 to 3.12 (Python 3.12 recommended)
- **Node.js:** Version 18.0.0 or higher (with npm)
- **MongoDB:** Version 7.0 or 8.x Community Server
- **Hardware Requirements:**
  - Minimum 8 GB RAM (16 GB recommended for local deep learning models)
  - 4 GB free disk space for models, datasets, and cache

---

## 🚀 Installation & Setup Guide

### 1. Clone or Open the Workspace
```powershell
cd d:\Dristhi
```

### 2. Set Up Python Virtual Environment
```powershell
# Create virtual environment
python -m venv .venv

# Activate on Windows PowerShell
.\.venv\Scripts\Activate.ps1

# Activate on Linux/macOS
# source .venv/bin/activate
```

### 3. Install Backend Dependencies
```powershell
pip install -r requirements.txt
```

### 4. Install Frontend Dependencies
```powershell
cd frontend
npm install
cd ..
```

### 5. Configure Environment Variables
Create a `.env` file in the project root (`d:\Dristhi\.env`):
```env
PORT=8000
MONGODB_URI=mongodb://127.0.0.1:27017/dristhi_db
GEMINI_API_KEY=your_google_gemini_api_key_here
```

---

## 🏃 How to Run the Project

The Drishti platform consists of three core services: MongoDB, the FastAPI backend, and the Vite frontend.

### Step 1: Start MongoDB Server
Open a terminal and start the MongoDB daemon:
```powershell
& "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath "d:\Dristhi\data\mongodb" --port 27017 --bind_ip 127.0.0.1
```

### Step 2: Start the FastAPI Backend Server
Open a second terminal, activate the virtual environment, and run Uvicorn:
```powershell
.\.venv\Scripts\Activate.ps1
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```
- **Live API Endpoint:** `http://127.0.0.1:8000`
- **Interactive Swagger Docs:** `http://127.0.0.1:8000/docs`
- **Alternative ReDoc Docs:** `http://127.0.0.1:8000/redoc`

### Step 3: Start the Vite Frontend Dev Server
Open a third terminal in the `frontend/` directory:
```powershell
cd frontend
npm run dev -- --host 127.0.0.1 --port 5173
```
- **Web Application UI:** `http://127.0.0.1:5173`

---

## 📡 Complete REST API Reference

### Health & Telemetry

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns health status, loaded vision model state, audio DSP pipeline readiness, MongoDB status, and system thresholds. |

#### Sample Response (`/api/health`):
```json
{
  "status": "healthy",
  "vision_model_loaded": true,
  "image_validator_loaded": true,
  "audio_pipeline_ready": true,
  "mongodb_connected": true,
  "species_count": 100,
  "api_key_configured": true,
  "thresholds": {
    "high_confidence": 0.75,
    "medium_confidence": 0.4,
    "blur_threshold": 15.0
  },
  "tensorflow_version": "2.21.0"
}
```

---

### Multimodal Identification

| Method | Endpoint | Content-Type | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/identify` | `multipart/form-data` | Upload bird photograph (`file`), optional `api_key`. Validates bird presence, runs MobileNetV2, computes Grad-CAM, and returns complete biological dossier. |
| `POST` | `/api/identify-audio` | `multipart/form-data` | Upload audio recording (`file`). Validates avian vocalization, generates Mel Spectrogram, executes bioacoustic classifier, and returns biological dossier. |
| `POST` | `/api/predict` | `multipart/form-data` | Lightweight vision classification endpoint returning top-k predictions without full biological profiles. |

---

### Species Catalog & Species Dossier

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/species` | Returns list of all 100 supported species with taxonomy, search, and pagination. |
| `GET` | `/api/species/{species_id}` | Returns comprehensive 6-section biological profile for a specific species. |
| `POST` | `/api/export-pdf` | Generates official Species Field Dossier PDF for download. |

---

### User Authentication & Audit History

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user account (name, email, password). |
| `POST` | `/api/auth/login` | Authenticate user credentials and return user profile session. |
| `GET` | `/api/history` | Retrieve user's historical image and audio identification records. |
| `DELETE` | `/api/history/{id}` | Delete a specific identification log record. |
| `DELETE` | `/api/history` | Clear all historical identification records. |
| `GET` | `/api/stats` | Aggregated identification counts, accuracy metrics, and species diversity. |

---

## 🔬 Multimodal Pipelines & Algorithms

### 1. Image Classification & Grad-CAM Explainability
1. **Preprocessing:** Input image is decoded from bytes, resized to $224 \times 224 \times 3$, and scaled to $[-1.0, 1.0]$ using MobileNetV2 input preprocessing.
2. **Inference:** Feedforward pass through pre-trained inverted residual blocks generates class logits, converted to probabilities via Softmax:
   $$\sigma(z)_i = \frac{e^{z_i}}{\sum_{j=1}^{K} e^{z_j}}$$
3. **Grad-CAM Computation:**
   - Computes gradient of top predicted class score $y^c$ with respect to feature activation map $A^k$ of the final convolutional layer:
     $$\alpha_k^c = \frac{1}{Z} \sum_{i} \sum_{j} \frac{\partial y^c}{\partial A_{i,j}^k}$$
   - Takes weighted combination of forward feature maps and applies ReLU:
     $$L_{\text{Grad-CAM}}^c = \text{ReLU}\left( \sum_k \alpha_k^c A^k \right)$$
   - Colorizes heatmap with OpenCV's `COLORMAP_JET` and blends onto the original photograph with 40% alpha weighting.

### 2. Bioacoustic Audio Classification & Mel Spectrograms
1. **Audio Resampling:** Audio is loaded in mono channel and resampled to the standard bioacoustic sampling frequency $f_s = 22,050\text{ Hz}$.
2. **Frequency Band Decomposition (STFT):**
   - Applies Short-Time Fourier Transform with $N_{\text{FFT}} = 2048$ and hop length $H = 512$:
     $$X(m, \omega) = \sum_{n=-\infty}^{\infty} x[n] w[n - m] e^{-j\omega n}$$
   - Computes energy distribution across:
     - Low Rumble: $20\text{ Hz} \le f < 350\text{ Hz}$
     - Human Speech Band: $350\text{ Hz} \le f < 2000\text{ Hz}$
     - Avian Bioacoustic Band: $400\text{ Hz} \le f < 9000\text{ Hz}$
3. **Log-Power Mel Spectrogram:**
   - Projects frequency bins onto 128 Mel-scale triangular filter banks:
     $$m = 2595 \log_{10}\left(1 + \frac{f}{700}\right)$$
   - Converts power to decibels:
     $$S_{\text{dB}} = 10 \log_{10}\left(\frac{S}{\max(S) + 10^{-6}}\right)$$
   - Renders visual spectrogram for user analysis and displays diagnostic avian frequency bands.

### 3. Avian Sound & Image Validation Engine
- **Non-Bird Image Filtering:** Computes Laplacian variance $\sigma^2_L = \text{Var}(\nabla^2 I)$. If $\sigma^2_L < 15.0$, image is flagged as blurry. Class confidence scores and Gemini object checks verify bird presence; non-avian subjects are rejected immediately.
- **Non-Bird Audio Filtering:** Root-Mean-Square (RMS) energy checks reject silent files ($\text{RMS} < 0.0015$). Low-frequency energy ratios ($> 85\%$) reject motor rumbles. High speech-band energy with low spectral centroids ($< 1400\text{ Hz}$) reject conversational speech.

---

## 📑 Comprehensive 6-Section Biological Profiles

Every classified species produces an authenticated 6-section biological dossier:

| Section | Domain | Information Provided |
| :--- | :--- | :--- |
| **1** | **Basic Identification** | Common Name, Scientific Taxonomy, Genus, Family, Order, IUCN Red List Code (e.g. *Least Concern (LC)*, *Endangered (EN)*). |
| **2** | **Physical Characteristics** | General appearance, plumage sexual dimorphism, diagnostic colour features, body length, wingspan, mass, and **Living Period (Lifespan & Longevity)** displaying average wild lifespan and maximum captive longevity. |
| **3** | **Habitat & Distribution** | Natural habitat ecosystems, resident/migratory distribution in South Asia, and commonly frequented environments. |
| **4** | **Feeding Habits & Niche** | Primary dietary guild (e.g., frugivorous, insectivorous, carnivorous), exact preferred food items, and hunting strategies. |
| **5** | **Behavior & Lifestyle** | Diurnal/nocturnal cycle, social structure (solitary vs flocking), vocalization repertoire, nesting architecture, and brood parasitism (if applicable). |
| **6** | **Ecological Importance** | Ecosystem role (seed dispersal, insect regulation, apex scavenging), cultural significance, and citations (eBird, Cornell Lab, IUCN). |

---

## 🔐 User Authentication & Security

1. **Authentication Gate:**
   - Unauthenticated visitors have access only to the Landing Page and Sign-In/Register forms.
   - Upon successful sign-in or registration, the application navigates directly to the authenticated Dashboard.
2. **Credential Handling:**
   - Passwords stored securely in SQLite and MongoDB using cryptographic hashes.
   - Secure session state persisted in client local storage with automatic cleanup on logout.
3. **API Key Security:**
   - Optional user-supplied Google Gemini API key can be set in Settings or passed in headers (`X-API-Key`) without exposure in client code.

---

## ❓ Troubleshooting & FAQ

### Q1: The backend returns `Unable to connect to the remote server`
- **Cause:** Uvicorn server is not running on port 8000.
- **Fix:** In PowerShell, run:
  ```powershell
  .\.venv\Scripts\Activate.ps1
  python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
  ```

### Q2: MongoDB connection errors on startup
- **Cause:** The `mongod` service is stopped or port 27017 is blocked.
- **Fix:** Start MongoDB manually:
  ```powershell
  & "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath "d:\Dristhi\data\mongodb" --port 27017 --bind_ip 127.0.0.1
  ```

### Q3: Audio upload returns `No recognizable bird vocalization detected`
- **Cause:** The audio recording contains only human speech, heavy vehicle rumble, silence, or non-avian noise.
- **Fix:** Upload an authentic bird recording (such as songbird chirps, cuckoo calls, owl hoots, or peafowl wails).

### Q4: How do I test the API without the frontend?
- Navigate to `http://127.0.0.1:8000/docs` in your browser to interact with the full Swagger UI test harness.

---

## 📜 Academic Attribution & License

Developed as a Master of Computer Applications (MCA) capstone project by **Hithesh K** (USN `4VP25MC014`) at **Vivekananda College of Engineering & Technology (VCET), Puttur**.

Distributed under the MIT License for educational and academic research purposes. Ornithological reference data sourced in accordance with fair-use educational guidelines from eBird, Cornell Lab of Ornithology, and the IUCN Red List of Threatened Species.
