from flask import Blueprint, request, jsonify
from db import profiles_collection

people_bp = Blueprint("people", __name__)


@people_bp.route("/by-university", methods=["GET"])
def get_people_by_university():
    try:
        university = request.args.get("university")

        if not university:
            return jsonify({"error": "University parameter is required"}), 400

        # 🔥 Case-insensitive exact match
        query = {
            "university": {
                "$regex": f"^{university}$",
                "$options": "i"
            }
        }

        cursor = profiles_collection.find(query)

        results = []
        for doc in cursor:
            doc["_id"] = str(doc["_id"])  # convert ObjectId to string
            results.append(doc)

        return jsonify({
            "count": len(results),
            "university": university,
            "results": results
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500