from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv

from config import Config
from extensions import db, migrate, ma

load_dotenv()


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    ma.init_app(app)
    CORS(app)

    # Import models so Flask-Migrate detects them
    import models  # noqa: F401

    # Register blueprints
    from routes.staff import staff_bp
    app.register_blueprint(staff_bp)

    # Health check
    @app.route("/api/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()

if __name__ == "__main__":
    app.run(debug=True, port=5000)
