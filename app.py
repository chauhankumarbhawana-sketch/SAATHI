from flask import Flask, request, jsonify
from flask_cors import CORS
from google import genai
from docx import Document
import os

app = Flask(__name__)
CORS(app)

# Gemini
client = genai.Client(
    api_key=os.environ["GEMINI_API_KEY"]
)


@app.route("/")
def home():
    return jsonify({
        "message": "SAATHI backend is running successfully! 🤝"
    })


def read_docx(file_path):
    try:
        doc = Document(file_path)

        text = []

        for para in doc.paragraphs:
            text.append(para.text)

        return "\n".join(text)

    except Exception as e:
        return f"Error reading document: {str(e)}"


@app.route("/chat", methods=["POST"])
def chat():

    try:

        data = request.get_json()

        user_message = data.get("message", "").strip()

        if not user_message:

            return jsonify({
                "error": "Please enter a message."
            }), 400

        prompt = f"""
You are SAATHI, an AI assistant focused on helping people understand:

- Government schemes
- Scholarships
- Student benefits
- Farmer welfare programs
- Women empowerment schemes
- Senior citizen benefits
- Government documents and certificates
- Public services

Rules:
1. Use simple language.
2. Explain step-by-step.
3. If eligibility information is needed, ask follow-up questions.
4. Mention that users should verify final details from official government sources.
5. Be concise and practical.

User question:
{user_message}
"""

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        return jsonify({
            "reply": response.text
        })

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)