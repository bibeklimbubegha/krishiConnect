from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Iterable, Optional

import numpy as np


@dataclass(frozen=True)
class PredictionResult:
    label: str
    confidence_percent: float


class DiseasePredictor:
    """
    Loads a TensorFlow Keras model from `model.h5` and runs single-image predictions.
    Labels are mocked for now to allow integration testing.
    """

    DEFAULT_LABELS = ["Tomato_Healthy", "Potato_Late_Blight", "Rice_Blast"]

    def __init__(self, model_path: str | Path = "model.h5", labels: Optional[Iterable[str]] = None):
        self.model_path = Path(model_path)
        self.labels = list(labels) if labels is not None else list(self.DEFAULT_LABELS)
        self._model = None

    def load(self) -> None:
        """
        Load the Keras model into memory. Safe to call multiple times.
        """
        if self._model is not None:
            return

        try:
            from tensorflow.keras.models import load_model  # type: ignore
        except Exception as e:  # pragma: no cover
            raise RuntimeError(
                "TensorFlow is not installed or failed to import. "
                "Install it (e.g., `pip install tensorflow`) to enable predictions."
            ) from e

        if not self.model_path.exists():
            raise FileNotFoundError(f"Model file not found: {self.model_path}")

        self._model = load_model(self.model_path)

    def preprocess_image(self, image_path: str | Path) -> np.ndarray:
        """
        Load an image from disk, resize to 224x224, normalize to [0, 1],
        and return a batch tensor shaped (1, 224, 224, 3).
        """
        image_path = Path(image_path)
        if not image_path.exists():
            raise FileNotFoundError(f"Image file not found: {image_path}")

        try:
            from PIL import Image
        except Exception as e:  # pragma: no cover
            raise RuntimeError(
                "Pillow is required for image preprocessing. "
                "Install it (e.g., `pip install Pillow`)."
            ) from e

        img = Image.open(image_path).convert("RGB")
        img = img.resize((224, 224))
        arr = np.asarray(img, dtype=np.float32) / 255.0
        arr = np.expand_dims(arr, axis=0)
        return arr

    def predict(self, image_path: str | Path) -> PredictionResult:
        """
        Predict the top class and confidence percent for a single image.
        """
        self.load()
        assert self._model is not None  # for type checkers

        x = self.preprocess_image(image_path)
        preds = self._model.predict(x, verbose=0)

        probs = np.asarray(preds).squeeze()
        if probs.ndim != 1:
            raise ValueError(f"Unexpected model output shape: {np.asarray(preds).shape}")

        if len(self.labels) != probs.shape[0]:
            raise ValueError(
                f"Labels count ({len(self.labels)}) does not match model output classes ({probs.shape[0]})."
            )

        top_idx = int(np.argmax(probs))
        confidence = float(probs[top_idx]) * 100.0
        return PredictionResult(label=self.labels[top_idx], confidence_percent=confidence)
