"""
Disease Detection API
"""

from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
import os
import uuid
from models.database import db, DiseaseDetection, Farm
from models.ml_models import disease_model

disease_bp = Blueprint('disease', __name__)

def allowed_file(filename):
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@disease_bp.route('/detect', methods=['POST'])
@jwt_required()
def detect_disease():
    """Detect disease from uploaded image"""
    user_id = int(get_jwt_identity())
    
    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400
    
    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if not allowed_file(file.filename):
        return jsonify({'error': 'Invalid file type'}), 400
    
    farm_id = request.form.get('farm_id', type=int)
    crop_type = request.form.get('crop_type', 'unknown')
    
    if not farm_id:
        return jsonify({'error': 'farm_id required'}), 400
    
    # Verify farm ownership
    farm = Farm.query.filter_by(id=farm_id, user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm not found'}), 404
    
    try:
        # Save file
        filename = secure_filename(file.filename)
        unique_filename = f"{uuid.uuid4()}_{filename}"
        upload_folder = current_app.config['UPLOAD_FOLDER']
        file_path = os.path.join(upload_folder, unique_filename)
        file.save(file_path)
        
        # Predict disease
        result = disease_model.predict(file_path)
        treatment = disease_model.get_treatment_recommendation(
            result['disease'], result['severity']
        )
        
        # Save to database
        detection = DiseaseDetection(
            farm_id=farm_id,
            image_path=file_path,
            crop_type=crop_type,
            disease_detected=result['disease'],
            confidence_score=result['confidence'],
            severity_level=result['severity'],
            treatment_recommendation=treatment,
            model_version='1.0'
        )
        
        db.session.add(detection)
        db.session.commit()
        
        return jsonify({
            'message': 'Detection completed',
            'detection_id': detection.id,
            'results': {
                'disease': result['disease'],
                'confidence': result['confidence'],
                'severity': result['severity'],
                'treatment': treatment
            }
        }), 200
        
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        return jsonify({'error': str(e)}), 500

@disease_bp.route('/history/<int:farm_id>', methods=['GET'])
@jwt_required()
def get_history(farm_id):
    """Get detection history"""
    user_id = int(get_jwt_identity())
    
    farm = Farm.query.filter_by(id=farm_id, user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm not found'}), 404
    
    detections = DiseaseDetection.query.filter_by(farm_id=farm_id)\
        .order_by(DiseaseDetection.detection_date.desc()).limit(50).all()
    
    return jsonify({
        'detections': [d.to_dict() for d in detections]
    }), 200
