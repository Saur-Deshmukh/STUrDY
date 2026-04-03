import uuid
from datetime import datetime
from extensions import db


class Roadmap(db.Model):
    __tablename__ = "roadmaps"

    id = db.Column(db.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    exam_type = db.Column(db.String, unique=True, nullable=False)  # ielts, gre, gmat
    title = db.Column(db.String, nullable=False)
    description = db.Column(db.Text)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    nodes = db.relationship("RoadmapNode", backref="roadmap", cascade="all, delete-orphan")


class RoadmapNode(db.Model):
    __tablename__ = "roadmap_nodes"

    id = db.Column(db.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    roadmap_id = db.Column(db.UUID(as_uuid=True), db.ForeignKey("roadmaps.id", ondelete="CASCADE"))

    title = db.Column(db.String, nullable=False)
    description = db.Column(db.Text)
    video_links = db.Column(db.JSON)

    order_index = db.Column(db.Integer, nullable=False)

    parent_node_id = db.Column(
        db.UUID(as_uuid=True),
        db.ForeignKey("roadmap_nodes.id"),
        nullable=True
    )

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    children = db.relationship("RoadmapNode")


class UserRoadmapProgress(db.Model):
    __tablename__ = "user_roadmap_progress"

    id = db.Column(db.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    user_id = db.Column(db.UUID(as_uuid=True), db.ForeignKey("users.id", ondelete="CASCADE"))
    roadmap_id = db.Column(db.UUID(as_uuid=True), db.ForeignKey("roadmaps.id", ondelete="CASCADE"))
    node_id = db.Column(db.UUID(as_uuid=True), db.ForeignKey("roadmap_nodes.id", ondelete="CASCADE"))

    status = db.Column(db.String, default="pending")  # pending / completed
    completed_at = db.Column(db.DateTime)

    __table_args__ = (
        db.UniqueConstraint("user_id", "node_id", name="unique_user_node"),
    )