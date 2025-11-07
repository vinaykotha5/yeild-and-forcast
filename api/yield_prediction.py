"""
Yield Prediction API (Software-only, no hardware required)
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.database import db, YieldPrediction, Farm
from models.ml_models import yield_model
import json

yield_bp = Blueprint('yield', __name__)

@yield_bp.route('/predict', methods=['POST'])
@jwt_required()
def predict_yield():
    """Predict crop yield based on user-provided data"""
    user_id = int(get_jwt_identity())
    data = request.json
    
    # Validate required fields
    required_fields = ['farm_id', 'crop_type', 'temperature_avg', 'rainfall_total', 
                      'humidity_avg', 'soil_ph', 'nitrogen_level', 'phosphorus_level',
                      'potassium_level', 'organic_matter', 'area_planted', 'days_to_harvest']
    
    missing_fields = [f for f in required_fields if f not in data]
    if missing_fields:
        return jsonify({'error': f'Missing fields: {", ".join(missing_fields)}'}), 400
    
    # Verify farm ownership
    farm = Farm.query.filter_by(id=data['farm_id'], user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm not found'}), 404
    
    try:
        # Prepare input features
        input_features = {
            'temperature_avg': float(data['temperature_avg']),
            'rainfall_total': float(data['rainfall_total']),
            'humidity_avg': float(data['humidity_avg']),
            'soil_ph': float(data['soil_ph']),
            'nitrogen_level': float(data['nitrogen_level']),
            'phosphorus_level': float(data['phosphorus_level']),
            'potassium_level': float(data['potassium_level']),
            'organic_matter': float(data['organic_matter']),
            'area_planted': float(data['area_planted']),
            'days_to_harvest': int(data['days_to_harvest'])
        }
        
        # Make prediction
        result = yield_model.predict(input_features)
        
        # Generate recommendations
        recommendations = generate_recommendations(input_features, result, data['crop_type'])
        
        # Save to database
        prediction = YieldPrediction(
            farm_id=data['farm_id'],
            crop_type=data['crop_type'],
            predicted_yield=result['predicted_yield'],
            confidence_interval_lower=result['confidence_lower'],
            confidence_interval_upper=result['confidence_upper'],
            input_features=json.dumps(input_features),
            risk_level=result['risk_level'],
            risk_factors=json.dumps(result['risk_factors']),
            recommendations=recommendations,
            model_version='1.0',
            harvest_season=data.get('harvest_season', 'current')
        )
        
        db.session.add(prediction)
        db.session.commit()
        
        return jsonify({
            'message': 'Prediction completed',
            'prediction_id': prediction.id,
            'results': {
                'predicted_yield_per_hectare': result['predicted_yield'],
                'total_expected_yield': result['predicted_yield'] * input_features['area_planted'],
                'confidence_interval': {
                    'lower': result['confidence_lower'],
                    'upper': result['confidence_upper']
                },
                'risk_assessment': {
                    'level': result['risk_level'],
                    'factors': result['risk_factors']
                },
                'recommendations': recommendations
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@yield_bp.route('/history/<int:farm_id>', methods=['GET'])
@jwt_required()
def get_history(farm_id):
    """Get yield prediction history"""
    user_id = int(get_jwt_identity())
    
    farm = Farm.query.filter_by(id=farm_id, user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm not found'}), 404
    
    predictions = YieldPrediction.query.filter_by(farm_id=farm_id)\
        .order_by(YieldPrediction.prediction_date.desc()).limit(50).all()
    
    return jsonify({
        'predictions': [p.to_dict() for p in predictions]
    }), 200

def generate_recommendations(features, result, crop_type):
    """Generate farming recommendations based on prediction"""
    recommendations = []
    
    if result['risk_level'] == 'high':
        recommendations.append("⚠️ High risk detected - implement mitigation strategies")
    
    if features['rainfall_total'] < 400:
        recommendations.append("💧 Low rainfall - ensure adequate irrigation")
    
    if features['temperature_avg'] > 35:
        recommendations.append("🌡️ High temperature - consider shade nets or cooling")
    
    if features['soil_ph'] < 6.0:
        recommendations.append("🧪 Acidic soil - apply lime to raise pH")
    elif features['soil_ph'] > 7.5:
        recommendations.append("🧪 Alkaline soil - apply sulfur to lower pH")
    
    if features['nitrogen_level'] < 30:
        recommendations.append("🌱 Low nitrogen - apply nitrogen fertilizer")
    
    if features['phosphorus_level'] < 20:
        recommendations.append("🌿 Low phosphorus - apply phosphate fertilizer")
    
    if features['potassium_level'] < 150:
        recommendations.append("🍃 Low potassium - apply potash fertilizer")
    
    if features['organic_matter'] < 2.5:
        recommendations.append("♻️ Low organic matter - add compost or manure")
    
    if not recommendations:
        recommendations.append("✅ Conditions are favorable - continue current practices")
    
    return " | ".join(recommendations)
