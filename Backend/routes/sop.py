from flask_jwt_extended import jwt_required, get_jwt_identity
from flask import Blueprint, request, jsonify
from services.sop_engine import analyze_sop_text

sop_bp = Blueprint("sop", __name__)

@sop_bp.route("/analyze", methods=["POST"])
@jwt_required()
def analyze_sop():

    data = request.json

    required = ["sop_text", "target_university", "program_name"]

    for field in required:
        if field not in data:
            return jsonify({"error": f"Missing {field}"}), 400

    analysis = analyze_sop_text(
        sop_text=data["sop_text"],
        university=data["target_university"],
        program=data["program_name"],
        career_goal=data.get("career_goal")
    )

    return jsonify(analysis)