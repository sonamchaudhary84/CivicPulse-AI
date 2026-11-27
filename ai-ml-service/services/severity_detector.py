"""Feature 2: Civic issue severity detection service (scheduled for Phase 3)."""

from typing import Any, Optional


class SeverityDetector:
    """Hybrid ML + domain signal severity predictor (implemented in Phase 3)."""

    def __init__(self, device: str = "cpu") -> None:
        self.device = device
        self.is_loaded = False

    def predict_severity(
        self,
        *,
        description: str,
        predicted_category: str,
        image_url: Optional[str] = None,
        title: Optional[str] = None,
    ) -> dict[str, Any]:
        raise NotImplementedError(
            "Severity detection will be implemented in Phase 3."
        )
