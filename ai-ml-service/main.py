"""CivicPulse AI – FastAPI AI/ML Microservice Entry Point (Phase 2: Image Classification)."""

from contextlib import asynccontextmanager
import hmac
import logging
from typing import Optional

from fastapi import Depends, FastAPI, Header, HTTPException, status

from config import AI_ISSUE_LABELS, DEPARTMENT_CATALOG, SEVERITY_LEVELS, settings
from services.department_recommender import DepartmentRecommender
from services.duplicate_detector import DuplicateComplaintDetector
from services.image_classifier import CivicImageClassifier, ModelNotReadyError
from services.severity_detector import SeverityDetector
from utils.image_loader import (
    ImageDownloadError,
    InvalidImageUrlError,
    UnsupportedImageFormatError,
)
from utils.schemas import (
    CheckDuplicateRequest,
    ClassifyImageRequest,
    ImageClassificationResponse,
    PredictRequest,
    PredictSeverityRequest,
    RecommendDepartmentRequest,
)

logger = logging.getLogger(__name__)

image_classifier = CivicImageClassifier(
    model_name=settings.image_classifier_model,
    device=settings.model_device,
    confidence_threshold=settings.image_confidence_threshold,
)
severity_detector = SeverityDetector(device=settings.model_device)
department_recommender = DepartmentRecommender()
duplicate_detector = DuplicateComplaintDetector(
    model_name=settings.sentence_embedding_model,
    device=settings.model_device,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Load ML models once during FastAPI startup instead of per-request."""
    try:
        image_classifier.load_model()
    except ModelNotReadyError as exc:
        logger.error("Startup model initialization warning: %s", exc)
    yield


app = FastAPI(
    title="CivicPulse AI – Intelligent Civic Issue ML Service",
    version=settings.service_version,
    description=(
        "Standalone Python FastAPI service for civic issue image classification, "
        "severity detection, department recommendation, and duplicate complaint detection."
    ),
    lifespan=lifespan,
)


def verify_service_token(
    authorization: Optional[str] = Header(default=None),
) -> None:
    """Validate Bearer token sent by the Node/Express backend via AI_ML_SERVICE_TOKEN."""
    expected = settings.service_token
    if not expected:
        return
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Bearer token.",
        )
    provided = authorization.removeprefix("Bearer ").strip()
    if not hmac.compare_digest(provided, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid AI/ML service token.",
        )


@app.get("/health")
def health_check() -> dict:
    return {
        "ok": True,
        "service": settings.service_name,
        "version": settings.service_version,
        "phase": 2,
        "authConfigured": bool(settings.service_token),
        "supportedCategories": list(AI_ISSUE_LABELS),
        "supportedSeverities": list(SEVERITY_LEVELS),
        "supportedDepartments": list(DEPARTMENT_CATALOG.keys()),
        "models": {
            "imageClassifierLoaded": image_classifier.is_loaded,
            "imageClassifierModel": image_classifier.model_name,
            "imageClassifierDevice": image_classifier.device,
            "imageClassifierError": image_classifier.load_error,
            "severityDetectorLoaded": severity_detector.is_loaded,
            "departmentRecommenderReady": department_recommender.is_ready,
            "duplicateDetectorLoaded": duplicate_detector.is_loaded,
        },
    }


@app.post("/predict", dependencies=[Depends(verify_service_token)])
def predict_full_pipeline(_payload: PredictRequest) -> dict:
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Full ML pipeline will be wired after Phases 3-5 are implemented.",
    )


@app.post(
    "/classify-image",
    response_model=ImageClassificationResponse,
    dependencies=[Depends(verify_service_token)],
)
def classify_image(payload: ClassifyImageRequest) -> dict:
    try:
        return image_classifier.classify_from_url(payload.imageUrl)
    except InvalidImageUrlError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except UnsupportedImageFormatError as exc:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=str(exc),
        ) from exc
    except ImageDownloadError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc),
        ) from exc
    except ModelNotReadyError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc


@app.post("/predict-severity", dependencies=[Depends(verify_service_token)])
def predict_severity(_payload: PredictSeverityRequest) -> dict:
    try:
        return severity_detector.predict_severity(
            description=_payload.description,
            predicted_category=_payload.predictedCategory,
            image_url=str(_payload.imageUrl) if _payload.imageUrl else None,
            title=_payload.title,
        )
    except NotImplementedError as exc:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail=str(exc),
        ) from exc


@app.post("/recommend-department", dependencies=[Depends(verify_service_token)])
def recommend_department(_payload: RecommendDepartmentRequest) -> dict:
    try:
        return department_recommender.recommend(
            predicted_category=_payload.predictedCategory,
            severity=_payload.severity,
            description=_payload.description,
        )
    except NotImplementedError as exc:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail=str(exc),
        ) from exc


@app.post("/check-duplicate", dependencies=[Depends(verify_service_token)])
def check_duplicate(_payload: CheckDuplicateRequest) -> dict:
    try:
        return duplicate_detector.find_duplicates(
            complaint_id=_payload.complaintId,
            description=_payload.description,
            category=_payload.category,
            latitude=_payload.latitude,
            longitude=_payload.longitude,
            existing_complaints=[item.model_dump() for item in _payload.existingComplaints],
        )
    except NotImplementedError as exc:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail=str(exc),
        ) from exc
