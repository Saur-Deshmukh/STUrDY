import uuid
from datetime import datetime
from extensions import db


class TestSkillProfile(db.Model):
    __tablename__ = "test_skill_profiles"

    id = db.Column(db.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    student_id = db.Column(
        db.UUID(as_uuid=True),
        db.ForeignKey("student_profiles.id", ondelete="CASCADE"),
        nullable=False
    )

    test_type = db.Column(db.String)  # IELTS / GRE

    reading_score = db.Column(db.Float)
    writing_score = db.Column(db.Float)
    speaking_score = db.Column(db.Float)
    listening_score = db.Column(db.Float)

    target_score = db.Column(db.Float)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)