import os
import hashlib
import numpy as np

try:
    from tensorflow.keras.models import load_model
    from tensorflow.keras.preprocessing import image as keras_image
    _HAS_KERAS = True
except Exception:
    _HAS_KERAS = False


class DeepFakeModel:
    def __init__(self, model_path=None):
        self.model = None
        self.model_path = model_path

        # Load model if available
        if model_path and os.path.exists(model_path) and _HAS_KERAS:
            try:
                self.model = load_model(model_path)
                print("✅ Keras model loaded successfully")
            except Exception as e:
                print("❌ Failed to load model:", e)
                self.model = None
        else:
            print("⚠️ Using fallback model")

    def predict_image(self, image_path):
        """
        Returns:
        {
            'label': 'real' | 'fake',
            'score': float (0 to 1),
            'model': 'keras' | 'fallback'
        }
        """

        # =============================
        # ✅ REAL MODEL (Keras)
        # =============================
        if self.model is not None:
            img = keras_image.load_img(image_path, target_size=(224, 224))
            x = keras_image.img_to_array(img)
            x = np.expand_dims(x, axis=0) / 255.0

            preds = self.model.predict(x)

            # Handle sigmoid or softmax output
            if preds.shape[-1] == 1:
                prob_fake = float(preds[0][0])
            else:
                prob_fake = float(preds[0][-1])

            # ✅ YOUR CUSTOM RULE
            label = "fake" if prob_fake < 0.4 else "real"

            return {
                "label": label,
                "score": prob_fake,
                "model": "keras"
            }

        # =============================
        # ✅ FALLBACK MODEL
        # =============================
        with open(image_path, "rb") as f:
            data = f.read()

        # Generate deterministic pseudo probability
        h = hashlib.sha256(data).hexdigest()
        val = int(h[:8], 16) % 100
        prob_fake = val / 100.0

        # ✅ YOUR CUSTOM RULE
        label = "fake" if prob_fake < 0.4 else "real"

        return {
            "label": label,
            "score": prob_fake,
            "model": "fallback"
        }