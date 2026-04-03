import uuid
from datetime import datetime
from extensions import db
from sqlalchemy.dialects.postgresql import UUID, JSONB


class TestSession(db.Model):
    __tablename__ = "test_sessions"

    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    student_id = db.Column(
        UUID(as_uuid=True),
        db.ForeignKey("student_profiles.id"),
        nullable=False
    )

    test_type = db.Column(db.String)   # GRE / GMAT / LSAT / MCAT
    section = db.Column(db.String)     # quant / verbal / etc.

    score = db.Column(db.Float)
    correct_answers = db.Column(db.Integer)
    total_questions = db.Column(db.Integer)

    response_data = db.Column(JSONB)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)