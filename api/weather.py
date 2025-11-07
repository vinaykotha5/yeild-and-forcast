"""
Weather API Integration
Fetches real-time weather data from OpenWeather API
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import requests
import os
from datetime import datetime, timedelta
from models.database import db, Farm

weather_bp = Blueprint('weather', __name__)

WEATHER_API_KEY = os.getenv('WEATHER_API_KEY', 'demo')
WEATHER_API_PROVIDER = os.getenv('WEATHER_API_PROVIDER', 'openweather')  # 'openweather' or 'tomorrow'

# API URLs
OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5'
TOMORROW_BASE_URL = 'https://api.tomorrow.io/v4'

@weather_bp.route('/current/<int:farm_id>', methods=['GET'])
@jwt_required()
def get_current_weather(farm_id):
    """Get current weather for a farm location"""
    user_id = int(get_jwt_identity())
    
    # Verify farm ownership
    farm = Farm.query.filter_by(id=farm_id, user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm not found'}), 404
    
    if not farm.latitude or not farm.longitude:
        return jsonify({'error': 'Farm location not set'}), 400
    
    try:
        # Fetch current weather
        weather_data = fetch_current_weather(farm.latitude, farm.longitude)
        
        return jsonify({
            'farm_id': farm_id,
            'farm_name': farm.name,
            'location': {
                'latitude': farm.latitude,
                'longitude': farm.longitude
            },
            'weather': weather_data
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@weather_bp.route('/forecast/<int:farm_id>', methods=['GET'])
@jwt_required()
def get_weather_forecast(farm_id):
    """Get 5-day weather forecast for a farm"""
    user_id = int(get_jwt_identity())
    
    # Verify farm ownership
    farm = Farm.query.filter_by(id=farm_id, user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm not found'}), 404
    
    if not farm.latitude or not farm.longitude:
        return jsonify({'error': 'Farm location not set'}), 400
    
    try:
        # Fetch forecast
        forecast_data = fetch_weather_forecast(farm.latitude, farm.longitude)
        
        return jsonify({
            'farm_id': farm_id,
            'farm_name': farm.name,
            'location': {
                'latitude': farm.latitude,
                'longitude': farm.longitude
            },
            'forecast': forecast_data
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@weather_bp.route('/alerts/<int:farm_id>', methods=['GET'])
@jwt_required()
def get_weather_alerts(farm_id):
    """Get weather-based farming alerts"""
    user_id = int(get_jwt_identity())
    
    # Verify farm ownership
    farm = Farm.query.filter_by(id=farm_id, user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm not found'}), 404
    
    if not farm.latitude or not farm.longitude:
        return jsonify({'error': 'Farm location not set'}), 400
    
    try:
        # Fetch current weather and forecast
        current = fetch_current_weather(farm.latitude, farm.longitude)
        forecast = fetch_weather_forecast(farm.latitude, farm.longitude)
        
        # Generate alerts based on weather conditions
        alerts = generate_weather_alerts(current, forecast)
        
        return jsonify({
            'farm_id': farm_id,
            'alerts': alerts
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def fetch_current_weather(lat, lon):
    """Fetch current weather from API"""
    
    # If no API key, return mock data
    if WEATHER_API_KEY == 'demo':
        return get_mock_current_weather()
    
    # Use Tomorrow.io if configured
    if WEATHER_API_PROVIDER == 'tomorrow':
        return fetch_tomorrow_current_weather(lat, lon)
    
    # Otherwise use OpenWeather
    try:
        url = f"{OPENWEATHER_BASE_URL}/weather"
        params = {
            'lat': lat,
            'lon': lon,
            'appid': WEATHER_API_KEY,
            'units': 'metric'
        }
        
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        return {
            'temperature': data['main']['temp'],
            'feels_like': data['main']['feels_like'],
            'humidity': data['main']['humidity'],
            'pressure': data['main']['pressure'],
            'wind_speed': data['wind']['speed'],
            'wind_direction': data['wind'].get('deg', 0),
            'clouds': data['clouds']['all'],
            'description': data['weather'][0]['description'],
            'icon': data['weather'][0]['icon'],
            'visibility': data.get('visibility', 10000) / 1000,
            'rain_1h': data.get('rain', {}).get('1h', 0),
            'timestamp': datetime.fromtimestamp(data['dt']).isoformat()
        }
        
    except Exception as e:
        print(f"Error fetching weather: {e}")
        return get_mock_current_weather()

def fetch_tomorrow_current_weather(lat, lon):
    """Fetch current weather from Tomorrow.io API"""
    try:
        url = f"{TOMORROW_BASE_URL}/weather/realtime"
        params = {
            'location': f"{lat},{lon}",
            'apikey': WEATHER_API_KEY,
            'units': 'metric'
        }
        
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        values = data['data']['values']
        
        # Map Tomorrow.io weather codes to descriptions
        weather_code = values.get('weatherCode', 1000)
        description = get_weather_description(weather_code)
        
        return {
            'temperature': values.get('temperature', 0),
            'feels_like': values.get('temperatureApparent', values.get('temperature', 0)),
            'humidity': values.get('humidity', 0),
            'pressure': values.get('pressureSurfaceLevel', 1013),
            'wind_speed': values.get('windSpeed', 0),
            'wind_direction': values.get('windDirection', 0),
            'clouds': values.get('cloudCover', 0),
            'description': description,
            'icon': '01d',  # Default icon
            'visibility': values.get('visibility', 10),
            'rain_1h': values.get('precipitationIntensity', 0),
            'timestamp': datetime.now().isoformat()
        }
        
    except Exception as e:
        print(f"Error fetching Tomorrow.io weather: {e}")
        return get_mock_current_weather()

def get_weather_description(code):
    """Convert Tomorrow.io weather code to description"""
    weather_codes = {
        1000: 'clear sky',
        1100: 'mostly clear',
        1101: 'partly cloudy',
        1102: 'mostly cloudy',
        1001: 'cloudy',
        2000: 'fog',
        2100: 'light fog',
        4000: 'drizzle',
        4001: 'rain',
        4200: 'light rain',
        4201: 'heavy rain',
        5000: 'snow',
        5001: 'flurries',
        5100: 'light snow',
        5101: 'heavy snow',
        6000: 'freezing drizzle',
        6001: 'freezing rain',
        6200: 'light freezing rain',
        6201: 'heavy freezing rain',
        7000: 'ice pellets',
        7101: 'heavy ice pellets',
        7102: 'light ice pellets',
        8000: 'thunderstorm'
    }
    return weather_codes.get(code, 'unknown')

def fetch_tomorrow_forecast(lat, lon):
    """Fetch forecast from Tomorrow.io API"""
    try:
        url = f"{TOMORROW_BASE_URL}/weather/forecast"
        params = {
            'location': f"{lat},{lon}",
            'apikey': WEATHER_API_KEY,
            'units': 'metric',
            'timesteps': '1d'
        }
        
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        forecast = []
        timelines = data.get('timelines', {}).get('daily', [])
        
        for day_data in timelines[:5]:  # Get 5 days
            values = day_data['values']
            date_str = day_data['time'][:10]  # Extract date
            
            weather_code = values.get('weatherCodeMax', 1000)
            description = get_weather_description(weather_code)
            
            forecast.append({
                'date': date_str,
                'temp_min': values.get('temperatureMin', 0),
                'temp_max': values.get('temperatureMax', 0),
                'temp_avg': values.get('temperatureAvg', 0),
                'humidity_avg': values.get('humidityAvg', 0),
                'rainfall': values.get('precipitationIntensityAvg', 0) * 24,  # Convert to mm/day
                'description': description
            })
        
        return forecast
        
    except Exception as e:
        print(f"Error fetching Tomorrow.io forecast: {e}")
        return get_mock_forecast()

def fetch_weather_forecast(lat, lon):
    """Fetch 5-day weather forecast"""
    
    # If no API key, return mock data
    if WEATHER_API_KEY == 'demo':
        return get_mock_forecast()
    
    # Use Tomorrow.io if configured
    if WEATHER_API_PROVIDER == 'tomorrow':
        return fetch_tomorrow_forecast(lat, lon)
    
    try:
        url = f"{OPENWEATHER_BASE_URL}/forecast"
        params = {
            'lat': lat,
            'lon': lon,
            'appid': OPENWEATHER_API_KEY,
            'units': 'metric'
        }
        
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        # Process forecast data (3-hour intervals)
        forecast = []
        daily_data = {}
        
        for item in data['list']:
            date = datetime.fromtimestamp(item['dt']).date()
            date_str = date.isoformat()
            
            if date_str not in daily_data:
                daily_data[date_str] = {
                    'temps': [],
                    'humidity': [],
                    'rain': 0,
                    'descriptions': []
                }
            
            daily_data[date_str]['temps'].append(item['main']['temp'])
            daily_data[date_str]['humidity'].append(item['main']['humidity'])
            daily_data[date_str]['rain'] += item.get('rain', {}).get('3h', 0)
            daily_data[date_str]['descriptions'].append(item['weather'][0]['description'])
        
        # Aggregate daily data
        for date_str, data in daily_data.items():
            forecast.append({
                'date': date_str,
                'temp_min': min(data['temps']),
                'temp_max': max(data['temps']),
                'temp_avg': sum(data['temps']) / len(data['temps']),
                'humidity_avg': sum(data['humidity']) / len(data['humidity']),
                'rainfall': data['rain'],
                'description': max(set(data['descriptions']), key=data['descriptions'].count)
            })
        
        return forecast[:5]  # Return 5 days
        
    except Exception as e:
        print(f"Error fetching forecast: {e}")
        return get_mock_forecast()

def generate_weather_alerts(current, forecast):
    """Generate farming alerts based on weather conditions"""
    alerts = []
    
    # Temperature alerts
    if current['temperature'] > 35:
        alerts.append({
            'type': 'heat_warning',
            'severity': 'high',
            'title': 'High Temperature Alert',
            'message': f"Temperature is {current['temperature']:.1f}°C. Crops may experience heat stress.",
            'recommendations': [
                'Increase irrigation frequency',
                'Consider shade nets for sensitive crops',
                'Monitor plants for wilting'
            ]
        })
    elif current['temperature'] < 5:
        alerts.append({
            'type': 'frost_warning',
            'severity': 'high',
            'title': 'Frost Risk Alert',
            'message': f"Temperature is {current['temperature']:.1f}°C. Risk of frost damage.",
            'recommendations': [
                'Cover sensitive plants',
                'Use frost protection methods',
                'Delay planting if possible'
            ]
        })
    
    # Humidity alerts
    if current['humidity'] > 85:
        alerts.append({
            'type': 'disease_risk',
            'severity': 'medium',
            'title': 'High Humidity - Disease Risk',
            'message': f"Humidity is {current['humidity']}%. Favorable conditions for fungal diseases.",
            'recommendations': [
                'Apply preventive fungicides',
                'Improve air circulation',
                'Monitor for disease symptoms'
            ]
        })
    
    # Rain alerts
    total_rain = sum(day['rainfall'] for day in forecast)
    if total_rain > 50:
        alerts.append({
            'type': 'heavy_rain',
            'severity': 'medium',
            'title': 'Heavy Rainfall Expected',
            'message': f"Expected rainfall: {total_rain:.1f}mm in next 5 days.",
            'recommendations': [
                'Ensure proper drainage',
                'Delay irrigation',
                'Protect crops from waterlogging'
            ]
        })
    elif total_rain < 5:
        alerts.append({
            'type': 'drought_risk',
            'severity': 'medium',
            'title': 'Low Rainfall Expected',
            'message': f"Only {total_rain:.1f}mm rain expected in next 5 days.",
            'recommendations': [
                'Plan irrigation schedule',
                'Check soil moisture regularly',
                'Consider water conservation'
            ]
        })
    
    # Wind alerts
    if current['wind_speed'] > 15:
        alerts.append({
            'type': 'high_wind',
            'severity': 'low',
            'title': 'High Wind Alert',
            'message': f"Wind speed: {current['wind_speed']:.1f} m/s. May affect crops.",
            'recommendations': [
                'Secure equipment and structures',
                'Stake tall plants',
                'Delay spraying operations'
            ]
        })
    
    return alerts

def get_mock_current_weather():
    """Return mock weather data when API key not available"""
    return {
        'temperature': 25.5,
        'feels_like': 26.0,
        'humidity': 65,
        'pressure': 1013,
        'wind_speed': 3.5,
        'wind_direction': 180,
        'clouds': 40,
        'description': 'partly cloudy',
        'icon': '02d',
        'visibility': 10,
        'rain_1h': 0,
        'timestamp': datetime.now().isoformat()
    }

def get_mock_forecast():
    """Return mock forecast data"""
    forecast = []
    base_date = datetime.now().date()
    
    for i in range(5):
        date = base_date + timedelta(days=i)
        forecast.append({
            'date': date.isoformat(),
            'temp_min': 18 + i,
            'temp_max': 28 + i,
            'temp_avg': 23 + i,
            'humidity_avg': 60 + (i * 2),
            'rainfall': 2.5 if i % 2 == 0 else 0,
            'description': 'partly cloudy' if i % 2 == 0 else 'clear sky'
        })
    
    return forecast