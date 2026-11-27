"""Configuration for the CivicPulse AI Python FastAPI service."""

from dataclasses import dataclass
import os
from pathlib import Path

try:
    from dotenv import load_dotenv
    load_dotenv(Path(__file__).resolve().parent / ".env")
except ImportError:
    pass


BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"


# Canonical CivicPulse AI issue classes and mapping from ML labels to Firestore enum values
AI_ISSUE_LABELS = (
    "Pothole",
    "Garbage",
    "Road Damage",
    "Broken Streetlight",
    "Water Leakage",
    "Drainage Problem",
    "Public Infrastructure Damage",
)

AI_TO_FIRESTORE_CATEGORY = {
    "Pothole": "Pothole",
    "Garbage": "Garbage",
    "Road Damage": "Road Damage",
    "Broken Streetlight": "Streetlight",
    "Water Leakage": "Water Leakage",
    "Drainage Problem": "Drainage",
    "Public Infrastructure Damage": "Public Infrastructure",
}

# Descriptive CLIP zero-shot prompt templates per civic issue class
CLASS_PROMPT_TEMPLATES = {
    "Pothole": (
        "a street photograph of a deep pothole in an asphalt road",
        "a photo of a road crater or sunken pothole filled with water",
    ),
    "Garbage": (
        "a street photograph of overflowing garbage bins and piled litter",
        "a photo of uncollected municipal trash and waste bags on a roadside",
    ),
    "Road Damage": (
        "a photograph of cracked asphalt, broken road pavement, or damaged tarmac",
        "a photo of severe road surface erosion and broken street edge",
    ),
    "Broken Streetlight": (
        "a photograph of a broken, fallen, or non-working streetlight pole",
        "a photo of a damaged street lamp post with a dark or shattered light fixture",
    ),
    "Water Leakage": (
        "a photograph of clean water leaking from a burst pipe or roadside water valve",
        "a photo of a leaking municipal water pipeline flooding the street",
    ),
    "Drainage Problem": (
        "a photograph of a clogged stormwater drain grate or blocked street gutter",
        "a photo of an overflowing open sewer or stagnant drainage culvert",
    ),
    "Public Infrastructure Damage": (
        "a photograph of damaged public infrastructure such as broken railings, benches, or walls",
        "a photo of a damaged municipal footpath, guardrail, or civic facility structure",
    ),
}

SEVERITY_LEVELS = ("Low", "Medium", "High", "Critical")

# Maps ML department names to the exact municipal department names in src/data/mockData.js
DEPARTMENT_CATALOG = {
    "Road Maintenance": "Public Works Department (PWD)",
    "Sanitation": "Municipal Sanitation & Waste",
    "Electrical Department": "Street Lighting & Electrical Wing",
    "Water Supply": "Jal Nigam & Water Supply",
    "Drainage Department": "Storm Water & Drainage Division",
    "Public Works Department": "Urban Infrastructure Maintenance",
}

ALLOWED_IMAGE_FORMATS = frozenset({"JPEG", "PNG", "WEBP"})


def map_label_to_firestore_category(label: str, *, is_uncertain: bool = False) -> str:
    """Map an AI issue label to the Firestore complaint category enum."""
    if is_uncertain:
        return "Other"
    return AI_TO_FIRESTORE_CATEGORY.get(label, "Other")


@dataclass(frozen=True)
class Settings:
    service_name: str = "civicpulse-ai-ml-service"
    service_version: str = "0.2.0-phase2"
    host: str = os.getenv("AI_ML_HOST", "0.0.0.0")
    port: int = int(os.getenv("AI_ML_PORT", "8001"))
    service_token: str = os.getenv("AI_ML_SERVICE_TOKEN", "").strip()
    model_device: str = os.getenv("MODEL_DEVICE", "cpu").strip()
    image_classifier_model: str = os.getenv(
        "IMAGE_CLASSIFIER_MODEL", "openai/clip-vit-base-patch32"
    ).strip()
    image_confidence_threshold: float = float(
        os.getenv("IMAGE_CONFIDENCE_THRESHOLD", "35.0")
    )
    max_image_bytes: int = int(os.getenv("MAX_IMAGE_BYTES", str(10 * 1024 * 1024)))
    sentence_embedding_model: str = os.getenv(
        "SENTENCE_EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2"
    ).strip()
    duplicate_similarity_threshold: float = float(
        os.getenv("DUPLICATE_SIMILARITY_THRESHOLD", "0.75")
    )
    duplicate_radius_meters: float = float(
        os.getenv("DUPLICATE_RADIUS_METERS", "250.0")
    )
    image_fetch_timeout_sec: float = float(
        os.getenv("IMAGE_FETCH_TIMEOUT_SEC", "15.0")
    )


settings = Settings()
