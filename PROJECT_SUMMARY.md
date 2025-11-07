# AI-Driven Precision Agriculture System

## Project Overview
A comprehensive smart farming platform that combines AI/ML with real-time weather data to help farmers optimize crop yields and make data-driven decisions.

## Key Features

### 1. **Smart Dashboard**
- Real-time farm statistics and metrics
- Active alerts and notifications
- Quick access to all features
- Modern glassmorphic UI design

### 2. **Weather Integration**
- Real-time weather data from OpenWeatherMap API
- 5-day weather forecasts
- Weather-based farming recommendations
- Automated weather alerts
- Location-based data for Indian cities

### 3. **Yield Prediction**
- AI-powered crop yield predictions
- Confidence intervals and risk assessment
- Multiple crop support (Rice, Wheat, Cotton, Sugarcane, Maize)
- Factors: soil type, rainfall, temperature, fertilizer usage

### 4. **Disease Detection**
- Image-based plant disease identification
- Treatment recommendations
- Prevention strategies

### 5. **Smart Recommendations**
- Personalized farming advice
- Weather-based suggestions
- Crop-specific guidance

## Technology Stack

### Backend
- **Framework:** Flask (Python)
- **Database:** SQLite with SQLAlchemy ORM
- **ML/AI:** TensorFlow, scikit-learn
- **APIs:** OpenWeatherMap API
- **Authentication:** JWT tokens

### Frontend
- **Framework:** React.js
- **Styling:** Custom CSS with modern design
- **Features:** Responsive, Glassmorphism, Smooth animations
- **Icons:** Emoji-based icons

## Project Structure
```
├── api/                    # API endpoints
│   ├── auth.py            # Authentication
│   ├── dashboard.py       # Dashboard data
│   ├── weather.py         # Weather integration
│   ├── yield_prediction.py
│   ├── disease_detection.py
│   └── recommendations.py
├── models/                 # Database & ML models
│   ├── database.py        # SQLAlchemy models
│   └── ml_models.py       # ML prediction models
├── frontend/              # React application
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── services/     # API services
│   │   └── App.js
│   └── public/
├── scripts/               # Utility scripts
├── config/                # Configuration files
├── app.py                 # Main Flask application
├── requirements.txt       # Python dependencies
└── .env                   # Environment variables

```

## Setup & Installation

### Prerequisites
- Python 3.8+
- Node.js 14+
- OpenWeatherMap API key

### Backend Setup
```bash
# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env and add your OPENWEATHER_API_KEY

# Initialize database
python scripts/init_db.py

# Run backend
python app.py
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## Access
- **Frontend:** http://localhost:3000
- **Backend API:** http://127.0.0.1:5000

## Demo Credentials
- **Email:** demo@agri.com
- **Password:** demo123

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration

### Dashboard
- `GET /api/dashboard/overview` - Farm statistics
- `GET /api/dashboard/alerts` - Active alerts

### Weather
- `GET /api/weather/current/:farm_id` - Current weather
- `GET /api/weather/forecast/:farm_id` - 5-day forecast
- `GET /api/weather/alerts/:farm_id` - Weather alerts

### Predictions
- `POST /api/yield/predict` - Yield prediction
- `POST /api/disease/detect` - Disease detection
- `POST /api/recommendations/generate` - Get recommendations

## Features Implemented

✅ User authentication (Login/Signup)
✅ Modern responsive UI with glassmorphism
✅ Real-time weather integration
✅ AI-powered yield prediction
✅ Disease detection system
✅ Smart farming recommendations
✅ Interactive dashboard
✅ Weather-based alerts
✅ Multi-crop support
✅ Indian location support

## Modern UI Features

- **Glassmorphism:** Frosted glass effects with backdrop blur
- **Smooth Animations:** Fade-in, slide-up, scale transforms
- **Gradient Backgrounds:** Modern color schemes
- **Interactive Elements:** Hover effects, icon animations
- **Responsive Design:** Mobile, tablet, desktop optimized
- **Touch-Friendly:** 44px minimum touch targets

## Database Schema

### Users
- id, email, password_hash, full_name, phone, user_type, created_at

### Farms
- id, user_id, name, location, area, soil_type, created_at

### Crops
- id, farm_id, crop_type, planting_date, expected_harvest_date, status

### Weather Data
- id, farm_id, temperature, humidity, rainfall, wind_speed, timestamp

## Future Enhancements

- IoT sensor integration
- Satellite imagery analysis
- Market price predictions
- Crop rotation planning
- Pest management system
- Mobile app development
- Multi-language support
- Advanced analytics dashboard

## License
MIT License

## Contributors
Developed as an AI-driven precision agriculture solution.
