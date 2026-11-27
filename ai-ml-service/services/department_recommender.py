"""Feature 3: Municipal department recommendation service (scheduled for Phase 4)."""

from typing import Any, Optional


class DepartmentRecommender:
    """Department recommendation engine (implemented in Phase 4)."""

    def __init__(self) -> None:
        self.is_ready = False

    def recommend(
        self,
        *,
        predicted_category: str,
        severity: Optional[str] = None,
        description: Optional[str] = None,
    ) -> dict[str, Any]:
        raise NotImplementedError(
            "Department recommendation will be implemented in Phase 4."
        )
