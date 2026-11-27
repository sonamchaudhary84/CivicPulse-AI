"""Phase 2 tests for civic issue image classification, URL validation, and CLIP inference."""

import importlib.util
from pathlib import Path
import sys
import unittest

SERVICE_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = SERVICE_ROOT.parent
if str(SERVICE_ROOT) not in sys.path:
    sys.path.insert(0, str(SERVICE_ROOT))

import config  # noqa: E402
from services.image_classifier import (  # noqa: E402
    CivicImageClassifier,
    ModelNotReadyError,
    build_prediction_result,
)
from utils.image_loader import (  # noqa: E402
    InvalidImageUrlError,
    UnsupportedImageFormatError,
    decode_and_validate_image,
    validate_image_url,
)

HAS_PIL = importlib.util.find_spec("PIL") is not None
HAS_ML_STACK = all(
    importlib.util.find_spec(pkg) is not None
    for pkg in ("torch", "transformers", "PIL", "fastapi", "httpx")
)
SAMPLE_POTHOLE_IMAGE = (
    REPO_ROOT / "src" / "assets" / "images" / "issue_pothole_1795667313906.jpg"
)


class TestPhase2ImageClassification(unittest.TestCase):
    def test_firestore_category_mapping(self) -> None:
        expected = {
            "Pothole": "Pothole",
            "Garbage": "Garbage",
            "Road Damage": "Road Damage",
            "Broken Streetlight": "Streetlight",
            "Water Leakage": "Water Leakage",
            "Drainage Problem": "Drainage",
            "Public Infrastructure Damage": "Public Infrastructure",
        }
        for ai_label, firestore_label in expected.items():
            self.assertEqual(
                config.map_label_to_firestore_category(ai_label, is_uncertain=False),
                firestore_label,
            )
            self.assertEqual(
                config.map_label_to_firestore_category(ai_label, is_uncertain=True),
                "Other",
            )

    def test_prompt_templates_cover_all_classes(self) -> None:
        self.assertEqual(
            set(config.CLASS_PROMPT_TEMPLATES.keys()),
            set(config.AI_ISSUE_LABELS),
        )
        for label, prompts in config.CLASS_PROMPT_TEMPLATES.items():
            self.assertGreaterEqual(len(prompts), 1, f"No prompts defined for {label}")

    def test_image_url_validation_security(self) -> None:
        valid_url = "https://res.cloudinary.com/demo/image/upload/v1/sample.jpg"
        self.assertEqual(validate_image_url(valid_url), valid_url)

        invalid_urls = [
            "",
            "not-a-url",
            "http://res.cloudinary.com/demo/image/upload/sample.jpg",
            "https://localhost/image.jpg",
            "https://127.0.0.1/image.jpg",
            "https://192.168.1.10/image.jpg",
            "https://169.254.169.254/latest/meta-data",
            "https://internal.local/photo.png",
        ]
        for bad_url in invalid_urls:
            with self.assertRaises(InvalidImageUrlError, msg=f"Should reject {bad_url}"):
                validate_image_url(bad_url)

    def test_confidence_threshold_and_uncertain_output(self) -> None:
        raw_probs = {
            "Pothole": 68.4,
            "Garbage": 4.1,
            "Road Damage": 18.2,
            "Broken Streetlight": 2.1,
            "Water Leakage": 3.0,
            "Drainage Problem": 2.5,
            "Public Infrastructure Damage": 1.7,
        }
        confident = build_prediction_result(
            probabilities=raw_probs,
            model_name="openai/clip-vit-base-patch32",
            inference_time_ms=42.5,
            confidence_threshold=35.0,
        )
        self.assertFalse(confident["isUncertain"])
        self.assertEqual(confident["predictedLabel"], "Pothole")
        self.assertEqual(confident["topCandidateLabel"], "Pothole")
        self.assertEqual(confident["firestoreCategory"], "Pothole")
        self.assertEqual(confident["confidence"], 68.4)
        self.assertEqual(set(confident["probabilities"].keys()), set(config.AI_ISSUE_LABELS))

        low_probs = {
            "Pothole": 21.0,
            "Garbage": 18.0,
            "Road Damage": 19.0,
            "Broken Streetlight": 10.0,
            "Water Leakage": 11.0,
            "Drainage Problem": 11.0,
            "Public Infrastructure Damage": 10.0,
        }
        uncertain = build_prediction_result(
            probabilities=low_probs,
            model_name="openai/clip-vit-base-patch32",
            inference_time_ms=40.0,
            confidence_threshold=35.0,
        )
        self.assertTrue(uncertain["isUncertain"])
        self.assertEqual(uncertain["predictedLabel"], "Uncertain")
        self.assertEqual(uncertain["topCandidateLabel"], "Pothole")
        self.assertEqual(uncertain["firestoreCategory"], "Other")

    def test_unloaded_classifier_raises_model_not_ready(self) -> None:
        classifier = CivicImageClassifier()
        with self.assertRaises(ModelNotReadyError):
            classifier.classify_from_url("https://res.cloudinary.com/demo/image/upload/sample.jpg")

    @unittest.skipIf(not HAS_PIL, "Pillow not installed in current Python runtime.")
    def test_decode_rejects_invalid_and_unsupported_bytes(self) -> None:
        with self.assertRaises(UnsupportedImageFormatError):
            decode_and_validate_image(b"")
        with self.assertRaises(UnsupportedImageFormatError):
            decode_and_validate_image(b"not a real image payload")

    @unittest.skipIf(
        not HAS_ML_STACK or not SAMPLE_POTHOLE_IMAGE.exists(),
        "PyTorch/Transformers/FastAPI/Pillow not installed in container Python; run inside VS Code venv.",
    )
    def test_real_clip_inference_and_endpoint_contract(self) -> None:
        from PIL import Image
        from fastapi.testclient import TestClient
        import main
        from utils.schemas import ImageClassificationResponse

        classifier = CivicImageClassifier(
            model_name=config.settings.image_classifier_model,
            device="cpu",
            confidence_threshold=config.settings.image_confidence_threshold,
        )
        classifier.load_model()
        self.assertTrue(classifier.is_loaded)

        with Image.open(SAMPLE_POTHOLE_IMAGE) as img:
            result = classifier.classify_pil_image(img.convert("RGB"))

        validated = ImageClassificationResponse(**result)
        self.assertEqual(validated.modelName, config.settings.image_classifier_model)
        self.assertGreater(validated.confidence, 0.0)
        self.assertLessEqual(validated.confidence, 100.0)
        self.assertGreater(validated.inferenceTimeMs, 0.0)
        self.assertIn(validated.topCandidateLabel, config.AI_ISSUE_LABELS)
        print(
            f"\n[CLIP Live Inference] model={validated.modelName} "
            f"top={validated.topCandidateLabel} predicted={validated.predictedLabel} "
            f"confidence={validated.confidence}% time={validated.inferenceTimeMs}ms"
        )

        # Verify FastAPI endpoint validation on invalid URL (without faking predictions)
        with TestClient(main.app) as client:
            headers = {}
            if config.settings.service_token:
                headers["Authorization"] = f"Bearer {config.settings.service_token}"
            bad_resp = client.post(
                "/classify-image",
                headers=headers,
                json={"imageUrl": "http://127.0.0.1/bad.jpg"},
            )
            self.assertEqual(bad_resp.status_code, 400)


if __name__ == "__main__":
    unittest.main()
