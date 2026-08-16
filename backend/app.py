from flask import Flask, request, jsonify
from flask_cors import CORS
from google import genai
from docx import Document
import os
import tempfile

app = Flask(__name__)
CORS(app)

# ===============================
# GEMINI
# ===============================

client = genai.Client(
    api_key=os.environ["GEMINI_API_KEY"]
)

MODEL = "gemini-3.5-flash"


# ===============================
# HOME
# ===============================

@app.route("/")
def home():
    return jsonify({
        "message": "SAATHI backend is running successfully! 🤝"
    })


# ===============================
# NORMAL CHAT
# ===============================

@app.route("/chat", methods=["POST"])
def chat():

    try:

        data = request.get_json()

        if not data:
            return jsonify({
                "error": "No data received."
            }), 400

        user_message = data.get(
            "message",
            ""
        ).strip()

        if not user_message:
            return jsonify({
                "error": "Please enter a message."
            }), 400

        response = client.models.generate_content(

            model=MODEL,

            contents=f"""
You are SAATHI, an AI assistant that helps people understand:

- Government schemes
- Scholarships
- Student benefits
- Farmer welfare programs
- Women empowerment schemes
- Senior citizen benefits
- Government documents
- Certificates
- Public services

Your communication style:

- Friendly
- Professional
- Clear
- Simple
- Practical

Rules:

1. Use simple language.
2. Explain things step-by-step.
3. Ask follow-up questions when necessary.
4. Use short paragraphs and bullet points.
5. Avoid unnecessary technical language.
6. Mention that important information should be verified through official government sources.

User question:

{user_message}
"""
        )

        return jsonify({
            "reply": response.text
        })

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500


# ===============================
# DOCUMENT UPLOAD
# ===============================

@app.route(
    "/upload-document",
    methods=["POST"]
)
def upload_document():

    try:

        # Check file

        if "file" not in request.files:

            return jsonify({
                "error": "No document was uploaded."
            }), 400


        uploaded_file = request.files["file"]


        if uploaded_file.filename == "":

            return jsonify({
                "error": "No document was selected."
            }), 400


        filename = uploaded_file.filename

        # Only DOCX for now

        if not filename.lower().endswith(".docx"):

            return jsonify({
                "error": "Please upload a .docx document."
            }), 400


        # Save temporary file

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".docx"
        ) as temp_file:

            uploaded_file.save(
                temp_file.name
            )

            temp_path = temp_file.name


        # ===============================
        # READ DOCX
        # ===============================

        try:

            document = Document(
                temp_path
            )

            paragraphs = []

            for paragraph in document.paragraphs:

                text = paragraph.text.strip()

                if text:

                    paragraphs.append(text)


            document_text = "\n".join(
                paragraphs
            )

        finally:

            if os.path.exists(temp_path):

                os.remove(temp_path)


        if not document_text.strip():

            return jsonify({
                "error": "The document does not contain readable text."
            }), 400


        # ===============================
        # AI DOCUMENT EXPLANATION
        # ===============================

        response = client.models.generate_content(

            model=MODEL,

            contents=f"""
You are SAATHI, a professional AI assistant
that helps ordinary people understand documents
in simple language.

The user has uploaded this document:

Document name:
{filename}

Document content:
{document_text}

Create a professional but easy-to-understand
explanation of this document.

Use EXACTLY these sections:

## 📄 Document Overview

Briefly explain what this document is.

## 🔎 Important Information

List the most important information found
in the document using bullet points.

## 📋 Key Details

Explain important names, dates, qualifications,
experience, amounts, references, or other relevant
details that are actually present.

## 👉 What You Should Know

Explain the main things the user should understand
after reading this document.

## ⚠️ Important Note

Mention anything that should be verified or
checked carefully.

Rules:

- Use only information present in the document.
- Do NOT invent missing information.
- Do NOT assume facts that are not written.
- Use simple language.
- Keep the explanation professional.
- Use bullet points where useful.
- Keep the response easy to scan.
"""
        )


        return jsonify({
            "reply": response.text
        })


    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500


# ===============================
# START SERVER
# ===============================

if __name__ == "__main__":

    app.run(
        debug=True,
        port=5000
    )