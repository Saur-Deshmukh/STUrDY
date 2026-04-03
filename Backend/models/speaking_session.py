import uuid
from datetime import datetime
from extensions import db
from sqlalchemy.dialects.postgresql import UUID, JSONB


class SpeakingSession(db.Model):
    __tablename__ = "speaking_sessions"

    id = db.Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    user_id = db.Column(
        UUID(as_uuid=True),
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    duration_seconds = db.Column(db.Float)
    speech_rate_wpm = db.Column(db.Float)
    average_pause = db.Column(db.Float)
    long_pauses = db.Column(db.Integer)
    filler_density = db.Column(db.Float)
    pitch_mean = db.Column(db.Float)
    pitch_variance = db.Column(db.Float)
    vocab_diversity = db.Column(db.Float)
    complex_sentence_ratio = db.Column(db.Float)

    feedback = db.Column(JSONB)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationship to User
    user = db.relationship("User", backref="speaking_sessions")