import os
from flask import Flask, request, render_template, jsonify, send_from_directory
from werkzeug.utils import secure_filename
from model import DeepFakeModel

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app = Flask(__name__)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

# initialize model (will use fallback if models/model.h5 missing)
model = DeepFakeModel(model_path=os.path.join(BASE_DIR, "models", "model.h5"))


@app.route("/", methods=["GET"]) 
def index():
    return render_template("index.html")


@app.route("/predict", methods=["POST"]) 
def predict():
    if "image" not in request.files:
        return render_template("index.html", error="No file part")
    file = request.files["image"]
    if file.filename == "":
        return render_template("index.html", error="No selected file")
    filename = secure_filename(file.filename)
    path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
    file.save(path)
    result = model.predict_image(path)
    return render_template("index.html", result=result, filename=filename)


@app.route("/api/predict", methods=["POST"]) 
def api_predict():
    if "image" not in request.files:
        return jsonify({"error": "no image file provided"}), 400
    file = request.files["image"]
    filename = secure_filename(file.filename or "upload.jpg")
    path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
    file.save(path)
    result = model.predict_image(path)
    return jsonify(result)


@app.route('/uploads/<path:filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
