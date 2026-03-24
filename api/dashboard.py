"""
Dashboard API for analytics and overview
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.database import db, User, Farm, CropData, DiseaseDetection, YieldPrediction
from sqlalchemy import func, desc
from datetime import datetime, timedelta

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/overview', methods=['GET'])
@jwt_required()
def get_overview():
    """Get dashboard overview"""
    user_id = int(get_jwt_identity())
    
    farms = Farm.query.filter_by(user_id=user_id).all()
    farm_ids = [f.id for f in farms]
    
    if not farm_ids:
        return jsonify({
            'overview': {
                'total_farms': 0,
                'total_area': 0,
                'recent_detections': 0,
                'recent_predictions': 0
            },
            'farms': []
        }), 200
    
    # Calculate metrics
    total_area = sum(f.area_hectares or 0 for f in farms)
    
    recent_date = datetime.utcnow() - timedelta(days=30)
    recent_detections = DiseaseDetection.query\
        .filter(DiseaseDetection.farm_id.in_(farm_ids))\
        .filter(DiseaseDetection.detection_date >= recent_date).count()
    
    recent_predictions = YieldPrediction.query\
        .filter(YieldPrediction.farm_id.in_(farm_ids))\
        .filter(YieldPrediction.prediction_date >= recent_date).count()
    
    # Latest activities
    latest_detections = DiseaseDetection.query\
        .filter(DiseaseDetection.farm_id.in_(farm_ids))\
        .order_by(desc(DiseaseDetection.detection_date)).limit(5).all()
    
    latest_predictions = YieldPrediction.query\
        .filter(YieldPrediction.farm_id.in_(farm_ids))\
        .order_by(desc(YieldPrediction.prediction_date)).limit(5).all()
    
    return jsonify({
        'overview': {
            'total_farms': len(farms),
            'total_area_hectares': round(total_area, 2),
            'recent_detections': recent_detections,
            'recent_predictions': recent_predictions
        },
        'recent_activities': {
            'disease_detections': [d.to_dict() for d in latest_detections],
            'yield_predictions': [p.to_dict() for p in latest_predictions]
        },
        'farms': [f.to_dict() for f in farms]
    }), 200

@dashboard_bp.route('/analytics/disease-trends', methods=['GET'])
@jwt_required()
def get_disease_trends():
    """Get disease detection trends"""
    user_id = int(get_jwt_identity())
    days = request.args.get('days', 90, type=int)
    
    farm_ids = [f.id for f in Farm.query.filter_by(user_id=user_id).all()]
    if not farm_ids:
        return jsonify({'trends': {}}), 200
    
    start_date = datetime.utcnow() - timedelta(days=days)
    detections = DiseaseDetection.query\
        .filter(DiseaseDetection.farm_id.in_(farm_ids))\
        .filter(DiseaseDetection.detection_date >= start_date).all()
    
    if not detections:
        return jsonify({'trends': {'total_detections': 0}}), 200
    
    # Analyze trends
    disease_counts = {}
    severity_counts = {}
    
    for d in detections:
        disease_counts[d.disease_detected] = disease_counts.get(d.disease_detected, 0) + 1
        severity_counts[d.severity_level] = severity_counts.get(d.severity_level, 0) + 1
    
    return jsonify({
        'trends': {
            'total_detections': len(detections),
            'disease_distribution': disease_counts,
            'severity_distribution': severity_counts,
            'most_common_disease': max(disease_counts, key=disease_counts.get) if disease_counts else None
        }
    }), 200

@dashboard_bp.route('/analytics/yield-trends', methods=['GET'])
@jwt_required()
def get_yield_trends():
    """Get yield prediction trends"""
    user_id = int(get_jwt_identity())
    days = request.args.get('days', 180, type=int)
    
    farm_ids = [f.id for f in Farm.query.filter_by(user_id=user_id).all()]
    if not farm_ids:
        return jsonify({'trends': {}}), 200
    
    start_date = datetime.utcnow() - timedelta(days=days)
    predictions = YieldPrediction.query\
        .filter(YieldPrediction.farm_id.in_(farm_ids))\
        .filter(YieldPrediction.prediction_date >= start_date).all()
    
    if not predictions:
        return jsonify({'trends': {'total_predictions': 0}}), 200
    
    # Analyze trends
    crop_yields = {}
    risk_counts = {}
    
    for p in predictions:
        if p.crop_type not in crop_yields:
            crop_yields[p.crop_type] = []
        crop_yields[p.crop_type].append(p.predicted_yield)
        risk_counts[p.risk_level] = risk_counts.get(p.risk_level, 0) + 1
    
    crop_averages = {
        crop: {
            'average_yield': round(sum(yields) / len(yields), 2),
            'max_yield': round(max(yields), 2),
            'min_yield': round(min(yields), 2),
            'prediction_count': len(yields)
        }
        for crop, yields in crop_yields.items()
    }
    
    return jsonify({
        'trends': {
            'total_predictions': len(predictions),
            'crop_yields': crop_averages,
            'risk_distribution': risk_counts,
            'best_performing_crop': max(crop_averages, key=lambda x: crop_averages[x]['average_yield']) if crop_averages else None
        }
    }), 200

@dashboard_bp.route('/alerts', methods=['GET'])
@jwt_required()
def get_alerts():
    """Get alerts and notifications"""
    user_id = int(get_jwt_identity())
    
    farm_ids = [f.id for f in Farm.query.filter_by(user_id=user_id).all()]
    if not farm_ids:
        return jsonify({'alerts': [], 'summary': {'total': 0}}), 200
    
    alerts = []
    recent_date = datetime.utcnow() - timedelta(days=7)
    
    # Disease alerts
    severe_diseases = DiseaseDetection.query\
        .filter(DiseaseDetection.farm_id.in_(farm_ids))\
        .filter(DiseaseDetection.severity_level == 'severe')\
        .filter(DiseaseDetection.detection_date >= recent_date).all()
    
    for d in severe_diseases:
        alerts.append({
            'type': 'disease_alert',
            'priority': 'high',
            'title': f'Severe Disease: {d.disease_detected}',
            'message': f'Immediate treatment required for {d.crop_type}',
            'farm_id': d.farm_id,
            'date': d.detection_date.isoformat()
        })
    
    # Yield risk alerts
    high_risk = YieldPrediction.query\
        .filter(YieldPrediction.farm_id.in_(farm_ids))\
        .filter(YieldPrediction.risk_level == 'high')\
        .filter(YieldPrediction.prediction_date >= recent_date).all()
    
    for p in high_risk:
        alerts.append({
            'type': 'yield_risk',
            'priority': 'medium',
            'title': f'High Yield Risk: {p.crop_type}',
            'message': 'Review risk factors and take action',
            'farm_id': p.farm_id,
            'date': p.prediction_date.isoformat()
        })
    
    alerts.sort(key=lambda x: (0 if x['priority'] == 'high' else 1, x['date']), reverse=True)
    
    return jsonify({
        'alerts': alerts,
        'summary': {
            'total': len(alerts),
            'high_priority': len([a for a in alerts if a['priority'] == 'high']),
            'medium_priority': len([a for a in alerts if a['priority'] == 'medium'])
        }
    }), 200

@dashboard_bp.route('/farms', methods=['POST'])
@jwt_required()
def create_farm():
    """Create a new farm"""
    user_id = int(get_jwt_identity())
    data = request.json
    
    if not data.get('name'):
        return jsonify({'error': 'Farm name required'}), 400
    
    farm = Farm(
        name=data['name'],
        user_id=user_id,
        location=data.get('location'),
        latitude=data.get('latitude'),
        longitude=data.get('longitude'),
        area_hectares=data.get('area_hectares'),
        soil_type=data.get('soil_type')
    )
    
    db.session.add(farm)
    db.session.commit()
    
    return jsonify({
        'message': 'Farm created successfully',
        'farm': farm.to_dict()
    }), 201

@dashboard_bp.route('/farms/<int:farm_id>', methods=['GET'])
@jwt_required()
def get_farm(farm_id):
    """Get farm details"""
    user_id = int(get_jwt_identity())
    
    farm = Farm.query.filter_by(id=farm_id, user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm not found'}), 404
    
    return jsonify({'farm': farm.to_dict()}), 200

@dashboard_bp.route('/farms/<int:farm_id>', methods=['PUT'])
@jwt_required()
def update_farm(farm_id):
    """Update farm details"""
    user_id = int(get_jwt_identity())
    
    farm = Farm.query.filter_by(id=farm_id, user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm not found'}), 404
    
    data = request.json
    
    if 'name' in data:
        farm.name = data['name']
    if 'location' in data:
        farm.location = data['location']
    if 'latitude' in data:
        farm.latitude = data['latitude']
    if 'longitude' in data:
        farm.longitude = data['longitude']
    if 'area_hectares' in data:
        farm.area_hectares = data['area_hectares']
    if 'soil_type' in data:
        farm.soil_type = data['soil_type']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Farm updated successfully',
        'farm': farm.to_dict()
    }), 200

@dashboard_bp.route('/farms/<int:farm_id>', methods=['DELETE'])
@jwt_required()
def delete_farm(farm_id):
    """Delete a farm"""
    user_id = int(get_jwt_identity())
    
    farm = Farm.query.filter_by(id=farm_id, user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm not found'}), 404
    
    farm_name = farm.name
    db.session.delete(farm)
    db.session.commit()
    
    return jsonify({
        'message': f'Farm "{farm_name}" deleted successfully'
    }), 200
