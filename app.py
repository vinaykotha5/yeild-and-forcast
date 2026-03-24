"""
AI-Driven Precision Agriculture System
Main Flask Application
"""

from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate
import os
from datetime import timedelta
from dotenv import load_dotenv
import logging
from logging.handlers import RotatingFileHandler

# Load environment variables
load_dotenv()

# Configure logging
def setup_logging(app):
    """Setup logging configuration"""
    if not app.debug:
        if not os.path.exists('logs'):
            os.mkdir('logs')
        
        file_handler = RotatingFileHandler('logs/agriculture_app.log', maxBytes=10240000, backupCount=10)
        file_handler.setFormatter(logging.Formatter(
            '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'
        ))
        file_handler.setLevel(logging.INFO)
        app.logger.addHandler(file_handler)
        
        app.logger.setLevel(logging.INFO)
        app.logger.info('Agriculture application startup')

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
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)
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

# Setup logging
setup_logging(app)

# Import models for migrations
from models.database import User, Farm, CropData, DiseaseDetection, YieldPrediction, Produce, Order

# Register blueprints
from api.auth import auth_bp
from api.disease_detection import disease_bp
from api.yield_prediction import yield_bp
from api.recommendations import recommendations_bp
from api.dashboard import dashboard_bp
from api.weather import weather_bp
from api.admin import admin_bp
from api.buyer import buyer_bp
from api.farmer import farmer_bp

app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(disease_bp, url_prefix='/api/disease')
app.register_blueprint(yield_bp, url_prefix='/api/yield')
app.register_blueprint(recommendations_bp, url_prefix='/api/recommendations')
app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
app.register_blueprint(weather_bp, url_prefix='/api/weather')
app.register_blueprint(admin_bp, url_prefix='/api/admin')
app.register_blueprint(buyer_bp, url_prefix='/api/buyer')
app.register_blueprint(farmer_bp, url_prefix='/api/farmer')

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

@app.route('/api/demo-credentials')
def demo_credentials():
    """Get demo account credentials for testing"""
    return jsonify({
        'message': 'Demo account credentials',
        'username': 'demo',
        'password': 'demo123',
        'email': 'demo@example.com'
    }), 200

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
    
    # Create demo account if it doesn't exist
    demo_user = User.query.filter_by(username='demo').first()
    if not demo_user:
        demo_user = User(
            username='demo',
            email='demo@example.com',
            full_name='Demo User',
            phone='+1234567891',
            user_type='farmer',
            location='Hyderabad'
        )
        demo_user.set_password('demo123')
        db.session.add(demo_user)
        db.session.commit()
        app.logger.info('✅ Demo account created: username=demo, password=demo123')
    elif demo_user.location in ('Texas, USA', None, ''):
        # Fix existing demo user with wrong location
        demo_user.location = 'Hyderabad'
        db.session.commit()
        app.logger.info('✅ Demo user location updated to Hyderabad')

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_ENV') == 'development'
    # Disable reloader to prevent constant restarts and improve performance
    app.run(host='0.0.0.0', port=port, debug=debug, use_reloader=False)