# CivicPulse AI – Python AI/ML Microservice (`ai-ml-service`)

Standalone FastAPI service providing real machine learning inference for **CivicPulse AI**.

> **Current Progress**: **Phase 2** (Real PyTorch + Hugging Face CLIP Zero-Shot Civic Issue Image Classification).  
> Phases 3–5 (severity detection, department recommendation, duplicate detection) currently return `501 Not Implemented` until implemented in subsequent phases.

---

## Folder Structure

```text
ai-ml-service/
├── main.py                      # FastAPI app, startup model loading (lifespan), Bearer auth, endpoints
├── config.py                    # Settings, CLIP prompt templates, confidence threshold, Firestore mappings
├── requirements.txt             # Python dependencies
├── .env.example                 # Environment template
├── models/                      # Reserved for future fine-tuned checkpoints
├── services/
│   ├── image_classifier.py      # Phase 2: Pretrained CLIP zero-shot classifier
│   ├── severity_detector.py     # Phase 3 (pending)
│   ├── department_recommender.py# Phase 4 (pending)
│   └── duplicate_detector.py    # Phase 5 (pending)
├── utils/
│   ├── schemas.py               # Pydantic request/response contracts
│   └── image_loader.py          # HTTPS + SSRF-safe image download & PIL preprocessing
└── tests/
    ├── test_phase1_structure.py
    └── test_phase2_image_classification.py
```

---

## 1. Create a Python Virtual Environment (VS Code)

Requires **Python 3.10+**.

### Windows (PowerShell)
```powershell
cd ai-ml-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### macOS / Linux
```bash
cd ai-ml-service
python3 -m venv .venv
source .venv/bin/activate
```

---

## 2. Install Dependencies

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

*(Note: If you have an NVIDIA CUDA GPU, install the matching PyTorch wheel from [pytorch.org](https://pytorch.org/get-started/locally/) and set `MODEL_DEVICE=cuda` in `.env`.)*

---

## 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Key settings in `ai-ml-service/.env`:
- `AI_ML_SERVICE_TOKEN`: Shared Bearer token matching `AI_ML_SERVICE_TOKEN` in Express (leave empty only for local unauthenticated dev testing).
- `IMAGE_CLASSIFIER_MODEL`: Default `openai/clip-vit-base-patch32`.
- `IMAGE_CONFIDENCE_THRESHOLD`: Default `35.0` (predictions below this percentage return `isUncertain: true`, `predictedLabel: "Uncertain"`, `firestoreCategory: "Other"`).
- `MODEL_DEVICE`: `cpu`, `cuda`, or `mps`.

---

## 4. Download / Load the Pretrained CLIP Model

When you start FastAPI, `lifespan` automatically downloads `openai/clip-vit-base-patch32` (~600 MB) once from Hugging Face into your local cache (`~/.cache/huggingface`) and precomputes the normalized text embeddings for all 7 civic categories.

To pre-download the weights ahead of time:

```bash
python -c "from transformers import CLIPModel, CLIPProcessor; CLIPProcessor.from_pretrained('openai/clip-vit-base-patch32'); CLIPModel.from_pretrained('openai/clip-vit-base-patch32'); print('CLIP model cached successfully.')"
```

---

## 5. Run the FastAPI Server

```bash
uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

Verify health & startup model status:

```bash
curl http://localhost:8001/health
```

Confirm `"imageClassifierLoaded": true` in the response.

---

## 6. Test Image Classification

### Automated Tests (`pytest` / `unittest`)
```bash
pytest -v
```
This runs structural checks, URL/SSRF validation, category/threshold mapping tests, and (once dependencies and CLIP weights are installed) real PyTorch CLIP inference against `../src/assets/images/issue_pothole_1795667313906.jpg`.

### Live Endpoint Test (`POST /classify-image`)
```bash
curl -X POST http://localhost:8001/classify-image \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer change-me-to-match-express-token" \
  -d '{"imageUrl": "https://res.cloudinary.com/<your-cloud>/image/upload/<your-image>.jpg"}'
```

Example response shape (values come from real CLIP softmax probabilities):

```json
{
  "predictedLabel": "Pothole",
  "topCandidateLabel": "Pothole",
  "firestoreCategory": "Pothole",
  "confidence": 87.5,
  "confidenceThreshold": 35.0,
  "isUncertain": false,
  "modelName": "openai/clip-vit-base-patch32",
  "inferenceTimeMs": 148.2,
  "probabilities": {
    "Pothole": 87.5,
    "Garbage": 3.2,
    "Road Damage": 5.1,
    "Broken Streetlight": 1.0,
    "Water Leakage": 1.2,
    "Drainage Problem": 1.0,
    "Public Infrastructure Damage": 1.0
  }
}
```
