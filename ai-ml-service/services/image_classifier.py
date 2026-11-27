"""Feature 1: Real zero-shot civic issue image classification using PyTorch + Hugging Face CLIP."""

from __future__ import annotations

import logging
import time
from typing import Any

from config import (
    AI_ISSUE_LABELS,
    CLASS_PROMPT_TEMPLATES,
    map_label_to_firestore_category,
    settings,
)
from utils.image_loader import load_image_from_url

logger = logging.getLogger(__name__)


class ModelNotReadyError(RuntimeError):
    """Raised when image classification is requested before the ML model has loaded."""


def build_prediction_result(
    *,
    probabilities: dict[str, float],
    model_name: str,
    inference_time_ms: float,
    confidence_threshold: float,
) -> dict[str, Any]:
    """Build standardized classification output with uncertainty thresholding and Firestore mapping."""
    if not probabilities:
        raise ValueError("Probabilities dictionary cannot be empty.")

    top_candidate_label = max(probabilities, key=probabilities.get)
    top_confidence = round(float(probabilities[top_candidate_label]), 2)
    is_uncertain = top_confidence < float(confidence_threshold)
    predicted_label = "Uncertain" if is_uncertain else top_candidate_label
    firestore_category = map_label_to_firestore_category(
        top_candidate_label,
        is_uncertain=is_uncertain,
    )

    return {
        "predictedLabel": predicted_label,
        "topCandidateLabel": top_candidate_label,
        "firestoreCategory": firestore_category,
        "confidence": top_confidence,
        "confidenceThreshold": round(float(confidence_threshold), 2),
        "isUncertain": is_uncertain,
        "modelName": model_name,
        "inferenceTimeMs": round(float(inference_time_ms), 2),
        "probabilities": {
            label: round(float(probabilities.get(label, 0.0)), 2)
            for label in AI_ISSUE_LABELS
        },
    }


class CivicImageClassifier:
    """Zero-shot CLIP classifier loaded once at application startup."""

    def __init__(
        self,
        model_name: str = settings.image_classifier_model,
        device: str = settings.model_device,
        confidence_threshold: float = settings.image_confidence_threshold,
    ) -> None:
        self.model_name = model_name
        self.requested_device = device
        self.device = device
        self.confidence_threshold = confidence_threshold
        self.is_loaded = False
        self.load_error: str | None = None
        self._torch = None
        self._model = None
        self._processor = None
        self._text_features = None

    def load_model(self) -> None:
        """Download/load Hugging Face CLIP model once and precompute class text embeddings."""
        if self.is_loaded and self._model is not None and self._text_features is not None:
            return

        self.load_error = None
        try:
            import torch
            from transformers import CLIPModel, CLIPProcessor
        except ImportError as exc:
            self.load_error = (
                "PyTorch and Hugging Face Transformers are required for image classification. "
                "Install dependencies with: pip install -r requirements.txt"
            )
            raise ModelNotReadyError(self.load_error) from exc

        resolved_device = self.requested_device
        if resolved_device.startswith("cuda") and not torch.cuda.is_available():
            logger.warning("CUDA requested but unavailable; falling back to CPU.")
            resolved_device = "cpu"
        elif resolved_device == "mps" and not (
            hasattr(torch.backends, "mps") and torch.backends.mps.is_available()
        ):
            logger.warning("MPS requested but unavailable; falling back to CPU.")
            resolved_device = "cpu"

        try:
            start = time.perf_counter()
            processor = CLIPProcessor.from_pretrained(self.model_name)
            model = CLIPModel.from_pretrained(self.model_name)
            model.to(resolved_device)
            model.eval()

            # Precompute one L2-normalized text prototype vector per civic issue class
            class_embeddings = []
            with torch.no_grad():
                for label in AI_ISSUE_LABELS:
                    prompts = list(CLASS_PROMPT_TEMPLATES[label])
                    text_inputs = processor(
                        text=prompts,
                        return_tensors="pt",
                        padding=True,
                        truncation=True,
                    )
                    text_inputs = {k: v.to(resolved_device) for k, v in text_inputs.items()}
                    prompt_features = model.get_text_features(**text_inputs)
                    prompt_features = prompt_features / prompt_features.norm(
                        dim=-1, keepdim=True
                    )
                    mean_feature = prompt_features.mean(dim=0, keepdim=True)
                    mean_feature = mean_feature / mean_feature.norm(dim=-1, keepdim=True)
                    class_embeddings.append(mean_feature)

                text_features = torch.cat(class_embeddings, dim=0)

            self._torch = torch
            self._processor = processor
            self._model = model
            self._text_features = text_features
            self.device = resolved_device
            self.is_loaded = True
            elapsed_ms = (time.perf_counter() - start) * 1000.0
            logger.info(
                "Loaded CLIP image classifier '%s' on '%s' in %.1f ms.",
                self.model_name,
                self.device,
                elapsed_ms,
            )
        except Exception as exc:
            self.is_loaded = False
            self._model = None
            self._processor = None
            self._text_features = None
            self.load_error = f"Failed to load CLIP model '{self.model_name}': {exc}"
            logger.exception(self.load_error)
            raise ModelNotReadyError(self.load_error) from exc

    def classify_pil_image(self, pil_image) -> dict[str, Any]:
        """Run real PyTorch CLIP zero-shot inference on a preprocessed RGB PIL Image."""
        if not self.is_loaded or self._model is None or self._processor is None:
            raise ModelNotReadyError(
                self.load_error or "Image classifier model is not loaded."
            )

        torch = self._torch
        start = time.perf_counter()

        inputs = self._processor(images=pil_image, return_tensors="pt")
        pixel_values = inputs["pixel_values"].to(self.device)

        with torch.no_grad():
            image_features = self._model.get_image_features(pixel_values=pixel_values)
            image_features = image_features / image_features.norm(dim=-1, keepdim=True)
            logit_scale = self._model.logit_scale.exp()
            logits = logit_scale * (image_features @ self._text_features.T)
            probs_tensor = torch.softmax(logits.squeeze(0), dim=-1).detach().cpu()

        probabilities = {
            label: round(float(probs_tensor[idx].item()) * 100.0, 2)
            for idx, label in enumerate(AI_ISSUE_LABELS)
        }
        inference_time_ms = (time.perf_counter() - start) * 1000.0

        return build_prediction_result(
            probabilities=probabilities,
            model_name=self.model_name,
            inference_time_ms=inference_time_ms,
            confidence_threshold=self.confidence_threshold,
        )

    def classify_from_url(self, image_url: str) -> dict[str, Any]:
        """Validate/download image from HTTPS URL (e.g., Cloudinary) and classify it."""
        if not self.is_loaded:
            raise ModelNotReadyError(
                self.load_error or "Image classifier model is not loaded."
            )

        pil_image = load_image_from_url(image_url)
        return self.classify_pil_image(pil_image)
