from models.roadmap import Roadmap, RoadmapNode, UserRoadmapProgress
from extensions import db
from datetime import datetime
import uuid


def get_all_roadmaps():
    roadmaps = Roadmap.query.all()
    return [
        {
            "exam_type": r.exam_type,
            "title": r.title,
            "description": r.description,
        }
        for r in roadmaps
    ]


def get_roadmap_with_progress(user_id, exam_type):
    roadmap = Roadmap.query.filter_by(exam_type=exam_type).first()

    if not roadmap:
        return None

    nodes = RoadmapNode.query.filter_by(roadmap_id=roadmap.id).order_by(RoadmapNode.order_index).all()

    progress = UserRoadmapProgress.query.filter_by(
        user_id=user_id,
        roadmap_id=roadmap.id
    ).all()

    progress_map = {p.node_id: p.status for p in progress}

    return {
        "exam_type": roadmap.exam_type,
        "title": roadmap.title,
        "description": roadmap.description,
        "nodes": [
            {
                "id": str(n.id),
                "title": n.title,
                "description": n.description,
                "video_links": n.video_links,
                "order_index": n.order_index,
                "status": progress_map.get(n.id, "pending")  # 🔥 FIX HERE
            }
            for n in nodes
        ]
    }


def update_node_progress(user_id, exam_type, node_id, status):
    import uuid

    node_id = uuid.UUID(node_id)  # 🔥 FIX HERE

    roadmap = Roadmap.query.filter_by(exam_type=exam_type).first()

    if not roadmap:
        return None

    progress = UserRoadmapProgress.query.filter_by(
        user_id=user_id,
        node_id=node_id
    ).first()

    if not progress:
        progress = UserRoadmapProgress(
            user_id=user_id,
            roadmap_id=roadmap.id,
            node_id=node_id
        )
        db.session.add(progress)

    progress.status = status

    if status == "completed":
        progress.completed_at = datetime.utcnow()
    else:
        progress.completed_at = None

    db.session.commit()

    return {"message": "Progress updated"}