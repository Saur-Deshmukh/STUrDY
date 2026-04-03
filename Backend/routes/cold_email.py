from flask_jwt_extended import jwt_required, get_jwt_identity
from flask import Blueprint, request, jsonify
from services.cold_email_engine import generate_cold_email_content

cold_email_bp = Blueprint("cold_email", __name__)

@cold_email_bp.route("/generate", methods=["POST"])
@jwt_required()
def generate_cold_email():

    data = request.json

    required = [
        "professor_name",
        "university",
        "paper_abstract",
        "student_background",
        "relevant_project",
        "intended_duration"
    ]

    for field in required:
        if field not in data:
            return jsonify({"error": f"Missing {field}"}), 400

    result = generate_cold_email_content(data)

    return jsonify(result)