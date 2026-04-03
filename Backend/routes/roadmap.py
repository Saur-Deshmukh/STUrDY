from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from services.roadmap_engine import (
    get_all_roadmaps,
    get_roadmap_with_progress,
    update_node_progress
)

roadmap_bp = Blueprint("roadmap", __name__)


@roadmap_bp.route("/", methods=["GET"])
@jwt_required()
def list_roadmaps():
    return jsonify(get_all_roadmaps()), 200


@roadmap_bp.route("/<exam_type>", methods=["GET"])
@jwt_required()
def get_roadmap(exam_type):
    user_id = get_jwt_identity()

    data = get_roadmap_with_progress(user_id, exam_type)

    if not data:
        return jsonify({"error": "Roadmap not found"}), 404

    return jsonify(data), 200


@roadmap_bp.route("/<exam_type>/progress", methods=["POST"])
@jwt_required()
def update_progress(exam_type):
    user_id = get_jwt_identity()
    data = request.get_json()

    node_id = data.get("node_id")
    status = data.get("status")

    if not node_id or status not in ["pending", "completed"]:
        return jsonify({"error": "Invalid input"}), 400

    result = update_node_progress(user_id, exam_type, node_id, status)

    if not result:
        return jsonify({"error": "Roadmap not found"}), 404

    return jsonify(result), 200