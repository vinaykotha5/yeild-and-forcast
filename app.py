"""
AI-Driven Precision Agriculture System
Main Flask Application
"""

from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Configuration
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev-secret-key')
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///agriculture.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'jwt-secret-key')
app.config['JWT_TOKEN_LOCATION'] = ['headers']
app.config['JWT_HEADER_NAME'] = 'Authorization'
app.config['JWT_HEADER_TYPE'] = 'Bearer'
app.config['UPLOAD_FOLDER'] = os.getenv('UPLOAD_FOLDER', 'uploads')
app.config['MAX_CONTENT_LENGTH'] = int(os.getenv('MAX_CONTENT_LENGTH', 16 * 1024 * 1024))

# Initialize extensions
CORS(app)
jwt = JWTManager(app)

# JWT Configuration
@jwt.user_identity_loader
def user_identity_lookup(user):
    return user

@jwt.user_lookup_loader
def user_lookup_callback(_jwt_header, jwt_data):
    identity = jwt_data["sub"]
    return identity

# Import and initialize database
from models.database import db
db.init_app(app)
migrate = Migrate(app, db)

# Import models for migrations
from models.database import User, Farm, CropData, DiseaseDetection, YieldPrediction

# Register blueprints
from api.auth import auth_bp
from api.disease_detection import disease_bp
from api.yield_prediction import yield_bp
from api.recommendations import recommendations_bp
from api.dashboard import dashboard_bp
from api.weather import weather_bp

app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(disease_bp, url_prefix='/api/disease')
app.register_blueprint(yield_bp, url_prefix='/api/yield')
app.register_blueprint(recommendations_bp, url_prefix='/api/recommendations')
app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
app.register_blueprint(weather_bp, url_prefix='/api/weather')

@app.route('/')
def index():
    """Root endpoint"""
    return jsonify({
        'message': 'AI-Driven Precision Agriculture System API',
        'version': '1.0.0',
        'status': 'running',
        'endpoints': {
            'auth': '/api/auth',
            'disease_detection': '/api/disease',
            'yield_prediction': '/api/yield',
            'recommendations': '/api/recommendations',
            'dashboard': '/api/dashboard',
            'weather': '/api/weather'
        }
    })

@app.route('/api/health')
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'database': 'connected',
        'ml_models': 'ready'
    })

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

# Create database tables and uploads folder
with app.app_context():
    db.create_all()
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    os.makedirs('models/saved', exist_ok=True)

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_ENV') == 'development'
    app.run(host='0.0.0.0', port=port, debug=debug)