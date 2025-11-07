"""
Machine Learning models for disease detection and yield prediction
"""

import tensorflow as tf
from tensorflow import keras
import numpy as np
import cv2
import pickle
import os
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler

class DiseaseDetectionModel:
    """CNN model for plant disease detection"""
    
    def __init__(self, model_path=None):
        self.model = None
        self.class_names = [
            'healthy',
            'bacterial_spot',
            'early_blight',
            'late_blight',
            'leaf_mold',
            'septoria_leaf_spot',
            'spider_mites',
            'target_spot',
            'mosaic_virus',
            'yellow_leaf_curl_virus'
        ]
        
        if model_path and os.path.exists(model_path):
            self.load_model(model_path)
        else:
            self.create_model()
    
    def create_model(self):
        """Create a new CNN model using MobileNetV2"""
        base_model = keras.applications.MobileNetV2(
            input_shape=(224, 224, 3),
            include_top=False,
            weights='imagenet'
        )
        base_model.trainable = False
        
        self.model = keras.Sequential([
            base_model,
            keras.layers.GlobalAveragePooling2D(),
            keras.layers.Dropout(0.2),
            keras.layers.Dense(128, activation='relu'),
            keras.layers.Dropout(0.2),
            keras.layers.Dense(len(self.class_names), activation='softmax')
        ])
        
        self.model.compile(
            optimizer='adam',
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
    
    def load_model(self, model_path):
        """Load pre-trained model"""
        try:
            self.model = keras.models.load_model(model_path)
        except:
            print(f"Could not load model from {model_path}, creating new model")
            self.create_model()
    
    def save_model(self, model_path):
        """Save model to disk"""
        os.makedirs(os.path.dirname(model_path), exist_ok=True)
        self.model.save(model_path)
    
    def preprocess_image(self, image_path):
        """Preprocess image for prediction"""
        image = cv2.imread(image_path)
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        image = cv2.resize(image, (224, 224))
        image = image.astype(np.float32) / 255.0
        image = np.expand_dims(image, axis=0)
        return image
    
    def predict(self, image_path):
        """Predict disease from image"""
        if self.model is None:
            raise ValueError("Model not loaded")
        
        processed_image = self.preprocess_image(image_path)
        predictions = self.model.predict(processed_image)
        predicted_class_idx = np.argmax(predictions[0])
        confidence = float(predictions[0][predicted_class_idx])
        
        predicted_class = self.class_names[predicted_class_idx]
        
        if 'healthy' in predicted_class.lower():
            severity = 'healthy'
        elif confidence > 0.8:
            severity = 'severe'
        elif confidence > 0.6:
            severity = 'moderate'
        else:
            severity = 'mild'
        
        return {
            'disease': predicted_class,
            'confidence': confidence,
            'severity': severity,
            'all_predictions': {
                self.class_names[i]: float(predictions[0][i]) 
                for i in range(len(self.class_names))
            }
        }
    
    def get_treatment_recommendation(self, disease, severity):
        """Get treatment recommendations"""
        treatments = {
            'bacterial_spot': {
                'mild': 'Apply copper-based bactericide, improve air circulation',
                'moderate': 'Use copper fungicide, remove infected leaves',
                'severe': 'Intensive copper treatment, consider crop rotation'
            },
            'early_blight': {
                'mild': 'Apply preventive fungicide, ensure proper spacing',
                'moderate': 'Use chlorothalonil fungicide, remove lower leaves',
                'severe': 'Intensive treatment with mancozeb, consider crop rotation'
            },
            'late_blight': {
                'mild': 'Apply copper fungicide, improve drainage',
                'moderate': 'Use metalaxyl fungicide, remove infected plants',
                'severe': 'Emergency treatment, harvest early if needed'
            }
        }
        
        default_treatment = {
            'mild': 'Monitor closely, improve cultural practices',
            'moderate': 'Apply appropriate fungicide, remove infected parts',
            'severe': 'Intensive treatment required, consult expert'
        }
        
        disease_treatments = treatments.get(disease, default_treatment)
        return disease_treatments.get(severity, disease_treatments.get('moderate', 'Consult agricultural expert'))

class YieldPredictionModel:
    """ML model for crop yield prediction"""
    
    def __init__(self, model_path=None):
        self.model = None
        self.scaler = StandardScaler()
        self.feature_names = [
            'temperature_avg', 'rainfall_total', 'humidity_avg',
            'soil_ph', 'nitrogen_level', 'phosphorus_level', 
            'potassium_level', 'organic_matter', 'area_planted', 
            'days_to_harvest'
        ]
        
        if model_path and os.path.exists(model_path):
            self.load_model(model_path)
        else:
            self.create_model()
    
    def create_model(self):
        """Create a new Random Forest model"""
        self.model = RandomForestRegressor(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1
        )
    
    def load_model(self, model_path):
        """Load pre-trained model"""
        try:
            with open(model_path, 'rb') as f:
                model_data = pickle.load(f)
                self.model = model_data['model']
                self.scaler = model_data['scaler']
        except:
            print(f"Could not load model from {model_path}, creating new model")
            self.create_model()
    
    def save_model(self, model_path):
        """Save model to disk"""
        os.makedirs(os.path.dirname(model_path), exist_ok=True)
        model_data = {
            'model': self.model,
            'scaler': self.scaler
        }
        with open(model_path, 'wb') as f:
            pickle.dump(model_data, f)
    
    def prepare_features(self, data):
        """Prepare features for prediction"""
        features = []
        for feature in self.feature_names:
            features.append(data.get(feature, 0))
        return np.array(features).reshape(1, -1)
    
    def predict(self, data):
        """Predict crop yield"""
        if self.model is None:
            raise ValueError("Model not loaded")
        
        features = self.prepare_features(data)
        
        # For new model, use default prediction
        try:
            features_scaled = self.scaler.transform(features)
            prediction = self.model.predict(features_scaled)[0]
        except:
            # Default prediction based on inputs
            prediction = self._default_prediction(data)
        
        confidence_lower = prediction * 0.85
        confidence_upper = prediction * 1.15
        
        risk_level = self.assess_risk(data, prediction)
        
        return {
            'predicted_yield': float(prediction),
            'confidence_lower': float(confidence_lower),
            'confidence_upper': float(confidence_upper),
            'risk_level': risk_level,
            'risk_factors': self.identify_risk_factors(data)
        }
    
    def _default_prediction(self, data):
        """Default prediction when model is not trained"""
        base_yield = 3000  # kg/hectare
        
        # Adjust based on inputs
        temp_factor = 1.0 if 15 <= data.get('temperature_avg', 25) <= 30 else 0.8
        rain_factor = 1.0 if 400 <= data.get('rainfall_total', 500) <= 800 else 0.85
        ph_factor = 1.0 if 6.0 <= data.get('soil_ph', 6.5) <= 7.5 else 0.9
        
        return base_yield * temp_factor * rain_factor * ph_factor
    
    def assess_risk(self, data, predicted_yield):
        """Assess risk level"""
        risk_score = 0
        
        if data.get('rainfall_total', 0) < 300:
            risk_score += 2
        if data.get('temperature_avg', 0) > 35:
            risk_score += 2
        if data.get('soil_ph', 7) < 5.5 or data.get('soil_ph', 7) > 8.5:
            risk_score += 1
        
        if risk_score >= 4:
            return 'high'
        elif risk_score >= 2:
            return 'medium'
        else:
            return 'low'
    
    def identify_risk_factors(self, data):
        """Identify specific risk factors"""
        risk_factors = []
        
        if data.get('rainfall_total', 0) < 300:
            risk_factors.append('Low rainfall - drought risk')
        if data.get('temperature_avg', 0) > 35:
            risk_factors.append('High temperature - heat stress')
        if data.get('soil_ph', 7) < 5.5:
            risk_factors.append('Acidic soil - nutrient issues')
        if data.get('nitrogen_level', 0) < 20:
            risk_factors.append('Low nitrogen - growth limitation')
        
        return risk_factors

# Initialize global model instances
disease_model = DiseaseDetectionModel()
yield_model = YieldPredictionModel()