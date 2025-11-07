"""
Crop and Fertilizer Recommendations API (Software-only)
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.database import db, Farm

recommendations_bp = Blueprint('recommendations', __name__)

@recommendations_bp.route('/crop', methods=['POST'])
@jwt_required()
def recommend_crop():
    """Recommend optimal crops based on soil and climate data"""
    user_id = int(get_jwt_identity())
    data = request.json
    
    required = ['farm_id', 'soil_ph', 'nitrogen_level', 'phosphorus_level', 
                'potassium_level', 'temperature_avg', 'rainfall_avg']
    
    missing = [f for f in required if f not in data]
    if missing:
        return jsonify({'error': f'Missing: {", ".join(missing)}'}), 400
    
    farm = Farm.query.filter_by(id=data['farm_id'], user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm not found'}), 404
    
    recommendations = get_crop_recommendations(data)
    
    return jsonify({
        'message': 'Recommendations generated',
        'recommendations': recommendations,
        'input_conditions': {
            'soil_ph': data['soil_ph'],
            'npk': {
                'nitrogen': data['nitrogen_level'],
                'phosphorus': data['phosphorus_level'],
                'potassium': data['potassium_level']
            },
            'climate': {
                'temperature': data['temperature_avg'],
                'rainfall': data['rainfall_avg']
            }
        }
    }), 200

@recommendations_bp.route('/fertilizer', methods=['POST'])
@jwt_required()
def recommend_fertilizer():
    """Recommend fertilizer based on soil test"""
    user_id = int(get_jwt_identity())
    data = request.json
    
    required = ['farm_id', 'crop_type', 'nitrogen_level', 'phosphorus_level', 
                'potassium_level', 'soil_ph']
    
    missing = [f for f in required if f not in data]
    if missing:
        return jsonify({'error': f'Missing: {", ".join(missing)}'}), 400
    
    farm = Farm.query.filter_by(id=data['farm_id'], user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm not found'}), 404
    
    recommendations = get_fertilizer_recommendations(data)
    
    return jsonify({
        'message': 'Fertilizer recommendations generated',
        'crop_type': data['crop_type'],
        'recommendations': recommendations
    }), 200

@recommendations_bp.route('/irrigation', methods=['POST'])
@jwt_required()
def recommend_irrigation():
    """Recommend irrigation schedule"""
    user_id = int(get_jwt_identity())
    data = request.json
    
    required = ['farm_id', 'crop_type', 'soil_moisture', 'temperature_avg', 'rainfall_forecast']
    
    missing = [f for f in required if f not in data]
    if missing:
        return jsonify({'error': f'Missing: {", ".join(missing)}'}), 400
    
    farm = Farm.query.filter_by(id=data['farm_id'], user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm not found'}), 404
    
    recommendations = get_irrigation_recommendations(data)
    
    return jsonify({
        'message': 'Irrigation recommendations generated',
        'recommendations': recommendations
    }), 200

def get_crop_recommendations(data):
    """Generate crop recommendations"""
    crops = []
    
    # Rice
    if 5.5 <= data['soil_ph'] <= 7.0 and data['rainfall_avg'] >= 1000:
        crops.append({
            'crop': 'Rice',
            'suitability': 'high' if data['nitrogen_level'] >= 40 else 'medium',
            'expected_yield': '4000-6000 kg/ha',
            'reasons': ['Optimal pH', 'Adequate rainfall', 'Good for wet conditions']
        })
    
    # Wheat
    if 6.0 <= data['soil_ph'] <= 7.5 and 15 <= data['temperature_avg'] <= 25:
        crops.append({
            'crop': 'Wheat',
            'suitability': 'high' if data['nitrogen_level'] >= 30 else 'medium',
            'expected_yield': '3000-5000 kg/ha',
            'reasons': ['Suitable pH', 'Optimal temperature', 'Good for winter season']
        })
    
    # Corn
    if 6.0 <= data['soil_ph'] <= 7.0 and data['rainfall_avg'] >= 500:
        crops.append({
            'crop': 'Corn',
            'suitability': 'high' if data['nitrogen_level'] >= 35 else 'medium',
            'expected_yield': '5000-8000 kg/ha',
            'reasons': ['Good pH range', 'Adequate moisture', 'High yield potential']
        })
    
    # Tomato
    if 6.0 <= data['soil_ph'] <= 7.0 and 18 <= data['temperature_avg'] <= 29:
        crops.append({
            'crop': 'Tomato',
            'suitability': 'high' if data['phosphorus_level'] >= 20 else 'medium',
            'expected_yield': '30000-50000 kg/ha',
            'reasons': ['Optimal pH', 'Good temperature', 'High value crop']
        })
    
    # Potato
    if 5.0 <= data['soil_ph'] <= 6.5 and data['potassium_level'] >= 200:
        crops.append({
            'crop': 'Potato',
            'suitability': 'high',
            'expected_yield': '20000-30000 kg/ha',
            'reasons': ['Suitable pH', 'Good potassium', 'Cool season crop']
        })
    
    # Soybean
    if 6.0 <= data['soil_ph'] <= 7.0 and data['rainfall_avg'] >= 450:
        crops.append({
            'crop': 'Soybean',
            'suitability': 'medium',
            'expected_yield': '2000-3000 kg/ha',
            'reasons': ['Nitrogen fixing', 'Good rotation crop', 'Moderate input']
        })
    
    if not crops:
        crops.append({
            'crop': 'General vegetables',
            'suitability': 'medium',
            'expected_yield': 'Varies',
            'reasons': ['Soil amendment recommended', 'Improve conditions first']
        })
    
    return sorted(crops, key=lambda x: 0 if x['suitability'] == 'high' else 1)

def get_fertilizer_recommendations(data):
    """Generate fertilizer recommendations"""
    recommendations = []
    
    crop_requirements = {
        'rice': {'N': 120, 'P': 60, 'K': 40},
        'wheat': {'N': 120, 'P': 60, 'K': 40},
        'corn': {'N': 150, 'P': 75, 'K': 50},
        'tomato': {'N': 200, 'P': 100, 'K': 150},
        'potato': {'N': 180, 'P': 80, 'K': 200},
        'soybean': {'N': 30, 'P': 60, 'K': 40}
    }
    
    crop = data['crop_type'].lower()
    req = crop_requirements.get(crop, {'N': 100, 'P': 50, 'K': 50})
    
    # Nitrogen
    n_deficit = max(0, req['N'] - data['nitrogen_level'])
    if n_deficit > 0:
        recommendations.append({
            'nutrient': 'Nitrogen (N)',
            'fertilizer': 'Urea (46% N)',
            'quantity_kg_per_ha': round(n_deficit * 2.17, 1),
            'timing': 'Split: 50% at planting, 50% at growth stage',
            'reason': f'Deficit of {n_deficit} kg/ha detected'
        })
    
    # Phosphorus
    p_deficit = max(0, req['P'] - data['phosphorus_level'])
    if p_deficit > 0:
        recommendations.append({
            'nutrient': 'Phosphorus (P)',
            'fertilizer': 'DAP (46% P2O5)',
            'quantity_kg_per_ha': round(p_deficit * 2.17, 1),
            'timing': 'Apply at planting time',
            'reason': f'Deficit of {p_deficit} kg/ha detected'
        })
    
    # Potassium
    k_deficit = max(0, req['K'] - data['potassium_level'])
    if k_deficit > 0:
        recommendations.append({
            'nutrient': 'Potassium (K)',
            'fertilizer': 'MOP (60% K2O)',
            'quantity_kg_per_ha': round(k_deficit * 1.67, 1),
            'timing': 'Split: 50% at planting, 50% at flowering',
            'reason': f'Deficit of {k_deficit} kg/ha detected'
        })
    
    # pH correction
    if data['soil_ph'] < 5.5:
        recommendations.append({
            'nutrient': 'pH Correction',
            'fertilizer': 'Agricultural Lime',
            'quantity_kg_per_ha': round((6.5 - data['soil_ph']) * 1000, 1),
            'timing': 'Apply 2-3 weeks before planting',
            'reason': f'Soil too acidic (pH {data["soil_ph"]})'
        })
    
    if not recommendations:
        recommendations.append({
            'nutrient': 'Maintenance',
            'fertilizer': 'Balanced NPK (20-20-20)',
            'quantity_kg_per_ha': 100,
            'timing': 'Apply as per crop stage',
            'reason': 'Nutrient levels adequate, maintenance dose recommended'
        })
    
    return recommendations

def get_irrigation_recommendations(data):
    """Generate irrigation recommendations"""
    crop_water_needs = {
        'rice': {'critical_moisture': 80, 'water_mm': 50, 'frequency_days': 3},
        'wheat': {'critical_moisture': 60, 'water_mm': 40, 'frequency_days': 7},
        'corn': {'critical_moisture': 65, 'water_mm': 45, 'frequency_days': 5},
        'tomato': {'critical_moisture': 70, 'water_mm': 35, 'frequency_days': 4},
        'potato': {'critical_moisture': 65, 'water_mm': 40, 'frequency_days': 6}
    }
    
    crop = data['crop_type'].lower()
    needs = crop_water_needs.get(crop, {'critical_moisture': 65, 'water_mm': 40, 'frequency_days': 5})
    
    recommendations = {
        'immediate_action': None,
        'schedule': [],
        'tips': []
    }
    
    # Check current moisture
    if data['soil_moisture'] < needs['critical_moisture']:
        recommendations['immediate_action'] = {
            'action': 'Irrigate immediately',
            'water_amount_mm': needs['water_mm'],
            'reason': f'Soil moisture ({data["soil_moisture"]}%) below critical level ({needs["critical_moisture"]}%)'
        }
    elif data['soil_moisture'] < needs['critical_moisture'] + 10:
        recommendations['immediate_action'] = {
            'action': 'Schedule irrigation within 24 hours',
            'water_amount_mm': needs['water_mm'] * 0.8,
            'reason': 'Soil moisture approaching critical level'
        }
    
    # Consider rainfall forecast
    if data.get('rainfall_forecast', 0) > 20:
        recommendations['immediate_action'] = {
            'action': 'Delay irrigation',
            'water_amount_mm': 0,
            'reason': f'Expected rainfall: {data["rainfall_forecast"]}mm'
        }
    
    # Temperature adjustment
    if data['temperature_avg'] > 35:
        recommendations['tips'].append('High temperature - increase irrigation frequency')
        recommendations['tips'].append('Consider light, frequent irrigations')
    
    # General tips
    recommendations['tips'].extend([
        f'Maintain soil moisture between {needs["critical_moisture"]}% and 85%',
        f'Typical irrigation frequency: every {needs["frequency_days"]} days',
        'Irrigate early morning or late evening to reduce evaporation',
        'Monitor soil moisture regularly'
    ])
    
    return recommendations
