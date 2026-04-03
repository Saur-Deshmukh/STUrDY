import uuid
import sys
import json
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from extensions import db
from models.roadmap import Roadmap, RoadmapNode
from app import app


# 📁 Path to your JSON file
JSON_PATH = Path(__file__).parent / "roadmap_data.json"


def load_json():
    if not JSON_PATH.exists():
        raise FileNotFoundError(f"❌ JSON file not found at {JSON_PATH}")

    with open(JSON_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def seed_exam_roadmaps():
    print("Seeding exam roadmaps from JSON...")

    # Prevent duplicate seeding
    existing = Roadmap.query.first()
    if existing:
        print("⚠️ Roadmaps already exist. Skipping...")
        return

    data = load_json()

    for roadmap_data in data:
        # 🔍 Basic validation (don’t skip this)
        if "exam_type" not in roadmap_data or "nodes" not in roadmap_data:
            print(f"❌ Invalid roadmap entry: {roadmap_data}")
            continue

        roadmap = Roadmap(
            exam_type=roadmap_data["exam_type"],
            title=roadmap_data.get("title", ""),
            description=roadmap_data.get("description", "")
        )

        db.session.add(roadmap)
        db.session.flush()

        nodes = roadmap_data["nodes"]

        for node in nodes:
            # 🔍 Node validation
            if "title" not in node or "order_index" not in node:
                print(f"❌ Invalid node skipped: {node}")
                continue

            db.session.add(RoadmapNode(
                roadmap_id=roadmap.id,
                title=node["title"],
                description=node.get("description", ""),
                video_links=node.get("video_links", []),
                order_index=node["order_index"],
                parent_node_id=node.get("parent_node_id")  # optional for future graph
            ))

    db.session.commit()
    print("✅ Roadmaps seeded successfully from JSON!")


# 🔥 ENTRY POINT
if __name__ == "__main__":
    with app.app_context():
        seed_exam_roadmaps()