"""Pydantic API request/response contracts for CivicPulse AI FastAPI endpoints."""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field, HttpUrl


IssueSeverity = Literal["Low", "Medium", "High", "Critical"]


class ExistingComplaintCandidate(BaseModel):
    complaintId: str = Field(..., min_length=4, max_length=64)
    title: Optional[str] = Field(default=None, max_length=180)
    description: str = Field(..., min_length=1, max_length=2000)
    category: str = Field(..., min_length=2, max_length=80)
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)


class PredictRequest(BaseModel):
    complaintId: str = Field(..., min_length=4, max_length=64)
    requestedBy: Optional[str] = Field(default=None, max_length=128)
    imageUrl: HttpUrl
    title: Optional[str] = Field(default=None, max_length=180)
    description: str = Field(..., min_length=5, max_length=2000)
    category: Optional[str] = Field(default=None, max_length=80)
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    existingComplaints: List[ExistingComplaintCandidate] = Field(default_factory=list)


class ClassifyImageRequest(BaseModel):
    imageUrl: str = Field(..., min_length=8, max_length=1000)


class PredictSeverityRequest(BaseModel):
    imageUrl: Optional[HttpUrl] = None
    title: Optional[str] = Field(default=None, max_length=180)
    description: str = Field(..., min_length=5, max_length=2000)
    predictedCategory: str = Field(..., min_length=2, max_length=80)
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)


class RecommendDepartmentRequest(BaseModel):
    predictedCategory: str = Field(..., min_length=2, max_length=80)
    severity: Optional[IssueSeverity] = None
    description: Optional[str] = Field(default=None, max_length=2000)


class CheckDuplicateRequest(BaseModel):
    complaintId: str = Field(..., min_length=4, max_length=64)
    description: str = Field(..., min_length=5, max_length=2000)
    category: str = Field(..., min_length=2, max_length=80)
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    existingComplaints: List[ExistingComplaintCandidate] = Field(default_factory=list)


class ImageClassificationResponse(BaseModel):
    predictedLabel: str
    topCandidateLabel: str
    firestoreCategory: str
    confidence: float = Field(..., ge=0, le=100)
    confidenceThreshold: float = Field(..., ge=0, le=100)
    isUncertain: bool
    modelName: str
    inferenceTimeMs: float = Field(..., ge=0)
    probabilities: dict[str, float] = Field(default_factory=dict)


class SeverityPredictionResponse(BaseModel):
    severity: IssueSeverity
    confidence: float = Field(..., ge=0, le=100)
    predictionSource: str
    modelSignals: dict[str, float] = Field(default_factory=dict)
    ruleAdjustments: List[str] = Field(default_factory=list)


class DepartmentRecommendationResponse(BaseModel):
    recommendedDepartment: str
    departmentShortLabel: str
    routingConfidence: float = Field(..., ge=0, le=100)
    rationale: str


class DuplicateMatch(BaseModel):
    complaintId: str
    similarityScore: float = Field(..., ge=0, le=1)
    distanceMeters: Optional[float] = None
    categoryMatch: bool


class DuplicateCheckResponse(BaseModel):
    isPotentialDuplicate: bool
    topMatch: Optional[DuplicateMatch] = None
    matches: List[DuplicateMatch] = Field(default_factory=list)


class PredictResponse(BaseModel):
    complaintId: str
    status: Literal["Completed"]
    predictedCategory: str
    rawPredictedLabel: str
    confidence: float = Field(..., ge=0, le=100)
    severity: IssueSeverity
    recommendedDepartment: str
    departmentShortLabel: str
    duplicateCheck: DuplicateCheckResponse
    modelMetadata: dict[str, str]
