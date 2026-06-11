# DeepFake Detector (simple scaffold)

This project provides a minimal Flask app where users can upload an image and receive a classification of `fake` or `real`.

Quick start

1. Create a Python environment (recommended):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

2. (Optional) If you have a trained Keras model, place it at `models/model.h5`.

3. Run the app:

```powershell
python app.py
```

4. Open http://localhost:5000 in your browser, or POST an image to `/api/predict`.

Notes
- If no `models/model.h5` is present or TensorFlow is not installed, the server uses a deterministic fallback classifier (hash-based) for demo purposes. Replace `models/model.h5` with your trained model for real predictions.
