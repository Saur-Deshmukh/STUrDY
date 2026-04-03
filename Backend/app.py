from flask import Flask
from config import Config
from extensions import db, migrate, jwt
from sqlalchemy import text
from flask_cors import CORS


def create_app():
    app = Flask(__name__)
    CORS(app)  # Enable CORS for all routes
    app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    # Import models (important so SQLAlchemy registers them)
    from models.user import User
    from models.student_profile import StudentProfile
    from models.target_preference import TargetPreference
    from models.profile_intake_log import ProfileIntakeLog
    from models.schedule_block import ScheduleBlock
    from models.weekly_digest import WeeklyDigest
    from models.application_milestone import ApplicationMilestone
    from models.speaking_session import SpeakingSession
    from models.test_diagnostic import TestDiagnostic
    from models.test_skill_profile import TestSkillProfile
    from models.writing_submission import WritingSubmission
    from models.writing_question import WritingQuestion
    from models.roadmap import Roadmap, RoadmapNode, UserRoadmapProgress

    # Register blueprints
    from routes.auth import auth_bp
    from routes.profile import profile_bp
    from routes.schedule import schedule_bp
    from routes.test_prep import test_prep_bp
    from routes.speaking import speaking_bp
    from routes.sop import sop_bp
    from routes.lor import lor_bp
    from routes.cold_email import cold_email_bp
    from routes.roadmap import roadmap_bp
    from routes.test_module import test_module_bp
    from routes.people import people_bp

    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(profile_bp, url_prefix="/profile")
    app.register_blueprint(schedule_bp, url_prefix="/schedule")
    app.register_blueprint(test_prep_bp, url_prefix="/test-prep")
    app.register_blueprint(speaking_bp, url_prefix="/speaking")
    app.register_blueprint(sop_bp, url_prefix="/sop")
    app.register_blueprint(lor_bp, url_prefix="/lor")
    app.register_blueprint(cold_email_bp, url_prefix="/cold-email")
    app.register_blueprint(roadmap_bp, url_prefix="/roadmaps")
    app.register_blueprint(test_module_bp, url_prefix="/test-module")
    app.register_blueprint(people_bp, url_prefix="/people")

    # CLI command for full DB reset (DEV ONLY)
    @app.cli.command("resetdb")
    def resetdb():
        with app.app_context():
            db.session.execute(text("DROP SCHEMA public CASCADE;"))
            db.session.execute(text("CREATE SCHEMA public;"))
            db.session.commit()
            db.create_all()
        print("Database reset complete.")

    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=True)