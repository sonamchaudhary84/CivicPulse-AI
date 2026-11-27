"""Phase 1 tests verifying structure, config alignment, syntax, and Phase 1 stubs."""

import importlib.util
from pathlib import Path
import py_compile
import sys
import unittest

SERVICE_ROOT = Path(__file__).resolve().parents[1]
if str(SERVICE_ROOT) not in sys.path:
    sys.path.insert(0, str(SERVICE_ROOT))

import config  # noqa: E402
from services.department_recommender import DepartmentRecommender  # noqa: E402
from services.duplicate_detector import DuplicateComplaintDetector  # noqa: E402
from services.image_classifier import CivicImageClassifier  # noqa: E402
from services.severity_detector import SeverityDetector  # noqa: E402
from utils.image_loader import validate_image_url  # noqa: E402


class TestPhase1Structure(unittest.TestCase):
    def test_expected_files_exist(self) -> None:
        expected_paths = [
            "main.py",
            "requirements.txt",
            "config.py",
            "models/__init__.py",
            "services/image_classifier.py",
            "services/severity_detector.py",
            "services/department_recommender.py",
            "services/duplicate_detector.py",
            "utils/schemas.py",
            "utils/image_loader.py",
            "tests/test_phase1_structure.py",
        ]
        for rel in expected_paths:
            self.assertTrue((SERVICE_ROOT / rel).exists(), f"Missing {rel}")

    def test_python_files_compile_cleanly(self) -> None:
        for py_file in SERVICE_ROOT.rglob("*.py"):
            if ".venv" in py_file.parts:
                continue
            py_compile.compile(str(py_file), doraise=True)

    def test_category_and_department_alignment(self) -> None:
        self.assertEqual(len(config.AI_ISSUE_LABELS), 7)
        self.assertEqual(
            set(config.AI_ISSUE_LABELS),
            set(config.AI_TO_FIRESTORE_CATEGORY.keys()),
        )
        self.assertEqual(
            config.SEVERITY_LEVELS,
            ("Low", "Medium", "High", "Critical"),
        )
        self.assertEqual(
            config.DEPARTMENT_CATALOG["Road Maintenance"],
            "Public Works Department (PWD)",
        )

    def test_validate_image_url_rejects_non_https(self) -> None:
        self.assertEqual(
            validate_image_url("https://res.cloudinary.com/demo/image/upload/sample.jpg"),
            "https://res.cloudinary.com/demo/image/upload/sample.jpg",
        )
        with self.assertRaises(ValueError):
            validate_image_url("http://example.com/photo.jpg")

    def test_unimplemented_services_raise_not_implemented(self) -> None:
        with self.assertRaises(NotImplementedError):
            SeverityDetector().predict_severity(
                description="Deep pothole blocking traffic",
                predicted_category="Pothole",
            )
        with self.assertRaises(NotImplementedError):
            DepartmentRecommender().recommend(predicted_category="Pothole")
        with self.assertRaises(NotImplementedError):
            DuplicateComplaintDetector(config.settings.sentence_embedding_model).find_duplicates(
                complaint_id="CP-2026-1001",
                description="Water leak",
                category="Water Leakage",
                latitude=27.49,
                longitude=77.67,
                existing_complaints=[],
            )

    @unittest.skipIf(
        importlib.util.find_spec("fastapi") is None
        or importlib.util.find_spec("httpx") is None,
        "FastAPI and httpx not installed in container Python; run inside VS Code venv.",
    )
    def test_fastapi_health_and_unimplemented_phase_endpoints(self) -> None:
        from fastapi.testclient import TestClient
        import main

        client = TestClient(main.app)
        resp = client.get("/health")
        self.assertEqual(resp.status_code, 200)
        body = resp.json()
        self.assertTrue(body["ok"])
        self.assertGreaterEqual(body["phase"], 1)

        sev_resp = client.post(
            "/predict-severity",
            json={"description": "Deep pothole on main road", "predictedCategory": "Pothole"},
        )
        self.assertEqual(sev_resp.status_code, 501)


if __name__ == "__main__":
    unittest.main()
