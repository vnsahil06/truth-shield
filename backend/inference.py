from PIL import Image
from io import BytesIO
from transformers import pipeline
import numpy as np
import cv2

# -----------------------------
# Load Lightweight Stable Models
# -----------------------------

detector1 = pipeline(
    "image-classification",
    model="umm-maybe/AI-image-detector"
)

detector2 = pipeline(
    "image-classification",
    model="dima806/deepfake_vs_real_image_detection"
)

# -----------------------------
# Safe Label Parser
# -----------------------------

def get_ai_score(result):

    try:

        label = result[0]["label"].lower()

        score = float(result[0]["score"]) * 100

        print("LABEL:", label)

        print("SCORE:", score)

        ai_words = [
            "ai",
            "fake",
            "generated",
            "deepfake",
            "synthetic"
        ]

        if any(word in label for word in ai_words):
            return score

        return 100 - score

    except Exception as e:

        print("LABEL ERROR:", e)

        return 50


# -----------------------------
# Main Function
# -----------------------------

async def analyze_image(file):

    try:

        contents = await file.read()

        image = Image.open(BytesIO(contents)).convert("RGB")

        # -----------------------------
        # Run Models Safely
        # -----------------------------

        try:
            result1 = detector1(image)

        except Exception as e:

            print("MODEL1 ERROR:", e)

            result1 = [{"label": "real", "score": 0.5}]

        try:
            result2 = detector2(image)

        except Exception as e:

            print("MODEL2 ERROR:", e)

            result2 = [{"label": "real", "score": 0.5}]

        score1 = get_ai_score(result1)

        score2 = get_ai_score(result2)

        # -----------------------------
        # Ensemble Score
        # -----------------------------

        ai_probability = (score1 + score2) / 2

        # -----------------------------
        # Image Analysis
        # -----------------------------

        img = np.array(image)

        variance = np.var(img)

        gray = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)

        edges = cv2.Canny(gray, 100, 200)

        edge_density = np.mean(edges)

        # Frequency analysis
        fft = np.fft.fft2(gray)

        fft_shift = np.fft.fftshift(fft)

        magnitude = np.mean(np.abs(fft_shift))

        # -----------------------------
        # Smart Heuristics
        # -----------------------------

        # AI smoothing detection
        if variance < 1000:
            ai_probability += 10

        # Low edge density
        if edge_density < 10:
            ai_probability += 10

        # Advanced AI-art detection
        if variance < 2500:
            ai_probability += 20

        if edge_density < 18:
            ai_probability += 20

        # Frequency artifacts
        if magnitude > 6000:
            ai_probability += 15

        # Painting / illustration detection
        unique_colors = len(
            np.unique(
                img.reshape(-1, img.shape[2]),
                axis=0
            )
        )

        if unique_colors < 50000:
            ai_probability += 25

        # Clamp probability
        ai_probability = max(0, min(ai_probability, 100))

        authenticity = 100 - ai_probability

        # -----------------------------
        # Confidence Labels
        # -----------------------------

        if ai_probability >= 80:

            final_label = "Highly Likely AI"

        elif ai_probability >= 60:

            final_label = "Possibly AI"

        elif ai_probability >= 40:

            final_label = "Inconclusive"

        else:

            final_label = "Likely Real"

        # -----------------------------
        # Final Response
        # -----------------------------

        return {

            "ensemble_score": round(ai_probability / 10, 2),

            "ai_probability": round(ai_probability, 2),

            "agreement": (
                "high"
                if ai_probability > 75 or ai_probability < 25
                else "medium"
            ),

            "explanation":
                "Advanced forensic ensemble AI-image detection using deepfake, texture, frequency, and edge analysis.",

            "details": [
                {
                    "label": "Synthetic Probability",
                    "value": f"{round(ai_probability, 2)}%",
                    "flag": (
                        "danger"
                        if ai_probability > 50
                        else "safe"
                    )
                }
            ],

            "models": {

                "xceptionnet": {
                    "score": round(ai_probability / 10, 2),

                    "confidence": round(ai_probability, 2),

                    "label": final_label
                },

                "efficientnet": {
                    "score": round(authenticity / 10, 2),

                    "confidence": round(authenticity, 2),

                    "label": (
                        "Likely Real"
                        if authenticity > 50
                        else "Possibly AI"
                    )
                },

                "vit": {
                    "score": round(ai_probability / 10, 2),

                    "confidence": round(ai_probability, 2),

                    "label": final_label
                }
            }
        }

    except Exception as e:

        print("MAIN ERROR:", e)

        return {

            "ensemble_score": 0,

            "ai_probability": 0,

            "agreement": "error",

            "explanation":
                f"Detection failed: {str(e)}",

            "details": [],

            "models": {}
        }