from flask_jwt_extended import jwt_required, get_jwt_identity
from flask import Blueprint, request, jsonify
from services.lor_engine import generate_lor_text

lor_bp = Blueprint("lor", __name__)

@lor_bp.route("/generate", methods=["POST"])
@jwt_required()
def generate_lor():

    data = request.json

    required = [
        "recommender_type",
        "relationship_duration",
        "student_strengths",
        "projects",
        "target_university",
        "program_name"
    ]

    for field in required:
        if field not in data:
            return jsonify({"error": f"Missing {field}"}), 400

    draft = generate_lor_text(data)

    return jsonify(draft)