"""
Database models for AI Agriculture System
"""

from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
import json

db = SQLAlchemy()

class User(db.Model):
    """User model"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20))
    user_type = db.Column(db.String(20), default='farmer')
    location = db.Column(db.String(100))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)
    
    farms = db.relationship('Farm', backref='owner', lazy=True, cascade='all, delete-orphan')
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'full_name': self.full_name,
            'user_type': self.user_type,
            'location': self.location,
            'created_at': self.created_at.isoformat()
        }

class Farm(db.Model):
    """Farm model"""
    __tablename__ = 'farms'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    location = db.Column(db.String(100))
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    area_hectares = db.Column(db.Float)
    soil_type = db.Column(db.String(50))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    crop_data = db.relationship('CropData', backref='farm', lazy=True, cascade='all, delete-orphan')
    disease_detections = db.relationship('DiseaseDetection', backref='farm', lazy=True, cascade='all, delete-orphan')
    yield_predictions = db.relationship('YieldPrediction', backref='farm', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'location': self.location,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'area_hectares': self.area_hectares,
            'soil_type': self.soil_type,
            'created_at': self.created_at.isoformat()
        }

class CropData(db.Model):
    """Crop data model"""
    __tablename__ = 'crop_data'
    
    id = db.Column(db.Integer, primary_key=True)
    farm_id = db.Column(db.Integer, db.ForeignKey('farms.id'), nullable=False)
    crop_type = db.Column(db.String(50), nullable=False)
    variety = db.Column(db.String(50))
    planting_date = db.Column(db.Date)
    expected_harvest_date = db.Column(db.Date)
    area_planted = db.Column(db.Float)
    
    soil_ph = db.Column(db.Float)
    nitrogen_level = db.Column(db.Float)
    phosphorus_level = db.Column(db.Float)
    potassium_level = db.Column(db.Float)
    organic_matter = db.Column(db.Float)
    
    avg_temperature = db.Column(db.Float)
    total_rainfall = db.Column(db.Float)
    humidity = db.Column(db.Float)
    
    fertilizer_used = db.Column(db.Text)
    irrigation_method = db.Column(db.String(50))
    pesticide_used = db.Column(db.Text)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'farm_id': self.farm_id,
            'crop_type': self.crop_type,
            'variety': self.variety,
            'planting_date': self.planting_date.isoformat() if self.planting_date else None,
            'area_planted': self.area_planted,
            'soil_ph': self.soil_ph,
            'nitrogen_level': self.nitrogen_level,
            'phosphorus_level': self.phosphorus_level,
            'potassium_level': self.potassium_level
        }

class DiseaseDetection(db.Model):
    """Disease detection results"""
    __tablename__ = 'disease_detections'
    
    id = db.Column(db.Integer, primary_key=True)
    farm_id = db.Column(db.Integer, db.ForeignKey('farms.id'), nullable=False)
    image_path = db.Column(db.String(255), nullable=False)
    crop_type = db.Column(db.String(50), nullable=False)
    
    disease_detected = db.Column(db.String(100))
    confidence_score = db.Column(db.Float)
    severity_level = db.Column(db.String(20))
    
    treatment_recommendation = db.Column(db.Text)
    preventive_measures = db.Column(db.Text)
    
    detection_date = db.Column(db.DateTime, default=datetime.utcnow)
    model_version = db.Column(db.String(20))
    
    def to_dict(self):
        return {
            'id': self.id,
            'farm_id': self.farm_id,
            'crop_type': self.crop_type,
            'disease_detected': self.disease_detected,
            'confidence_score': self.confidence_score,
            'severity_level': self.severity_level,
            'treatment_recommendation': self.treatment_recommendation,
            'detection_date': self.detection_date.isoformat()
        }

class YieldPrediction(db.Model):
    """Yield prediction results"""
    __tablename__ = 'yield_predictions'
    
    id = db.Column(db.Integer, primary_key=True)
    farm_id = db.Column(db.Integer, db.ForeignKey('farms.id'), nullable=False)
    crop_type = db.Column(db.String(50), nullable=False)
    
    predicted_yield = db.Column(db.Float)
    confidence_interval_lower = db.Column(db.Float)
    confidence_interval_upper = db.Column(db.Float)
    
    input_features = db.Column(db.Text)
    
    risk_level = db.Column(db.String(20))
    risk_factors = db.Column(db.Text)
    
    recommendations = db.Column(db.Text)
    
    prediction_date = db.Column(db.DateTime, default=datetime.utcnow)
    model_version = db.Column(db.String(20))
    harvest_season = db.Column(db.String(20))
    
    def to_dict(self):
        return {
            'id': self.id,
            'farm_id': self.farm_id,
            'crop_type': self.crop_type,
            'predicted_yield': self.predicted_yield,
            'confidence_interval_lower': self.confidence_interval_lower,
            'confidence_interval_upper': self.confidence_interval_upper,
            'risk_level': self.risk_level,
            'recommendations': self.recommendations,
            'prediction_date': self.prediction_date.isoformat()
        }

class Produce(db.Model):
    """Marketplace produce listing"""
    __tablename__ = 'produce'
    
    id = db.Column(db.Integer, primary_key=True)
    farmer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    farm_id = db.Column(db.Integer, db.ForeignKey('farms.id'), nullable=False)
    crop_name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50))  # Cereals, Pulses, Vegetables, Fruits
    quantity_kg = db.Column(db.Float, nullable=False)
    price_per_kg = db.Column(db.Float, nullable=False)
    quality_grade = db.Column(db.String(20))  # A, B, C
    is_organic = db.Column(db.Boolean, default=False)
    is_certified = db.Column(db.Boolean, default=False)
    harvest_date = db.Column(db.Date)
    available = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    farmer = db.relationship('User', backref='produce_listings')
    farm = db.relationship('Farm', backref='produce_listings')
    
    def to_dict(self):
        return {
            'id': self.id,
            'farmer_id': self.farmer_id,
            'farmer_name': self.farmer.full_name if self.farmer else 'Unknown',
            'farm_id': self.farm_id,
            'farm_name': self.farm.name if self.farm else 'Unknown',
            'farm_location': self.farm.location if self.farm else 'Unknown',
            'crop_name': self.crop_name,
            'category': self.category,
            'quantity_kg': self.quantity_kg,
            'price_per_kg': self.price_per_kg,
            'quality_grade': self.quality_grade,
            'is_organic': self.is_organic,
            'is_certified': self.is_certified,
            'harvest_date': self.harvest_date.isoformat() if self.harvest_date else None,
            'available': self.available,
            'created_at': self.created_at.isoformat()
        }

class Order(db.Model):
    """Buyer orders"""
    __tablename__ = 'orders'
    
    id = db.Column(db.Integer, primary_key=True)
    buyer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    produce_id = db.Column(db.Integer, db.ForeignKey('produce.id'), nullable=False)
    quantity_kg = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    delivery_location = db.Column(db.String(200))
    delivery_date = db.Column(db.Date)
    special_requirements = db.Column(db.Text)
    status = db.Column(db.String(20), default='pending')  # pending, confirmed, shipped, delivered, cancelled
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    buyer = db.relationship('User', backref='orders')
    produce = db.relationship('Produce', backref='orders')
    
    def to_dict(self):
        return {
            'id': self.id,
            'buyer_id': self.buyer_id,
            'produce': self.produce.to_dict() if self.produce else None,
            'quantity_kg': self.quantity_kg,
            'total_price': self.total_price,
            'delivery_location': self.delivery_location,
            'delivery_date': self.delivery_date.isoformat() if self.delivery_date else None,
            'special_requirements': self.special_requirements,
            'status': self.status,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
