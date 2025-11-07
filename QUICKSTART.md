# 🚀 Quick Start Guide

## AI-Driven Agriculture System (Software-Only, No Hardware Required)

This system uses AI/ML to help farmers make data-driven decisions without requiring any physical sensors or hardware.

---

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 2: Set Up Environment

```bash
cp .env.example .env
```

The default `.env` settings work out of the box - no changes needed for local development!

### Step 3: Initialize Database

```bash
python scripts/init_db.py
```

This creates the database and adds sample data with demo accounts.

### Step 4: Run the Application

```bash
python app.py
```

The API will start at `http://localhost:5000`

---

## 🧪 Test the System

### 1. Check Health

```bash
curl http://localhost:5000/api/health
```

### 2. Login (Get Access Token)

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "demo", "password": "demo123"}'
```

Save the `access_token` from the response!

### 3. Get Dashboard Overview

```bash
curl http://localhost:5000/api/dashboard/overview \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 4. Predict Crop Yield (No Hardware Needed!)

```bash
curl -X POST http://localhost:5000/api/yield/predict \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "farm_id": 3,
    "crop_type": "wheat",
    "temperature_avg": 25.0,
    "rainfall_total": 500.0,
    "humidity_avg": 65.0,
    "soil_ph": 6.5,
    "nitrogen_level": 45.0,
    "phosphorus_level": 25.0,
    "potassium_level": 180.0,
    "organic_matter": 3.0,
    "area_planted": 10.0,
    "days_to_harvest": 120
  }'
```

### 5. Get Crop Recommendations

```bash
curl -X POST http://localhost:5000/api/recommendations/crop \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "farm_id": 3,
    "soil_ph": 6.5,
    "nitrogen_level": 40.0,
    "phosphorus_level": 20.0,
    "potassium_level": 150.0,
    "temperature_avg": 25.0,
    "rainfall_avg": 600.0
  }'
```

### 6. Get Fertilizer Recommendations

```bash
curl -X POST http://localhost:5000/api/recommendations/fertilizer \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "farm_id": 3,
    "crop_type": "tomato",
    "nitrogen_level": 30.0,
    "phosphorus_level": 15.0,
    "potassium_level": 120.0,
    "soil_ph": 6.2
  }'
```

---

## 📱 Demo Accounts

| Username | Password | Type | Farm |
|----------|----------|------|------|
| demo | demo123 | Farmer | Demo Farm (Austin, TX) |
| farmer1 | password123 | Farmer | 2 farms in California |
| officer1 | officer123 | Officer | Regional monitoring |

---

## 🎯 Key Features (All Software-Based)

### ✅ What Works Now

1. **User Authentication** - Register, login, profile management
2. **Farm Management** - Create and manage multiple farms
3. **Yield Prediction** - AI-powered crop yield forecasting
4. **Crop Recommendations** - Optimal crop selection based on conditions
5. **Fertilizer Recommendations** - NPK and soil amendment suggestions
6. **Irrigation Advice** - Smart watering schedules
7. **Dashboard Analytics** - Trends, statistics, and insights
8. **Disease Detection** - Upload leaf images for AI analysis (basic model)

### 🔄 How It Works (No Hardware Required)

Instead of physical sensors, farmers input data from:
- Soil test reports (from labs)
- Weather forecasts (from apps/websites)
- Manual observations (soil moisture, plant health)
- Historical records (past yields, practices)

The AI system then provides:
- Yield predictions
- Crop recommendations
- Fertilizer suggestions
- Irrigation schedules
- Risk assessments

---

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Get access token
- `GET /api/auth/profile` - View profile
- `PUT /api/auth/profile` - Update profile

### Dashboard
- `GET /api/dashboard/overview` - Dashboard summary
- `GET /api/dashboard/analytics/disease-trends` - Disease analytics
- `GET /api/dashboard/analytics/yield-trends` - Yield analytics
- `GET /api/dashboard/alerts` - Get alerts
- `POST /api/dashboard/farms` - Create farm
- `GET /api/dashboard/farms/:id` - Get farm details
- `PUT /api/dashboard/farms/:id` - Update farm

### Disease Detection
- `POST /api/disease/detect` - Upload image for analysis
- `GET /api/disease/history/:farm_id` - Detection history

### Yield Prediction
- `POST /api/yield/predict` - Predict crop yield
- `GET /api/yield/history/:farm_id` - Prediction history

### Recommendations
- `POST /api/recommendations/crop` - Get crop suggestions
- `POST /api/recommendations/fertilizer` - Get fertilizer advice
- `POST /api/recommendations/irrigation` - Get irrigation schedule

---

## 🛠️ Development

### Run in Development Mode

```bash
export FLASK_ENV=development  # On Windows: set FLASK_ENV=development
python app.py
```

### View Database

```bash
python
>>> from app import app, db
>>> from models.database import User, Farm
>>> app.app_context().push()
>>> User.query.all()
>>> Farm.query.all()
```

### Reset Database

```bash
python scripts/init_db.py
# Answer 'yes' when prompted to reset
```

---

## 🎓 Example Workflow

### Scenario: New Farmer Planning Crop Season

1. **Register Account**
   ```bash
   POST /api/auth/register
   ```

2. **Create Farm**
   ```bash
   POST /api/dashboard/farms
   ```

3. **Get Soil Test** (from lab or estimate)
   - pH: 6.5
   - N: 40 kg/ha
   - P: 20 kg/ha
   - K: 150 kg/ha

4. **Get Crop Recommendations**
   ```bash
   POST /api/recommendations/crop
   # Returns: Wheat, Corn, Tomato (ranked by suitability)
   ```

5. **Choose Crop** (e.g., Wheat)

6. **Get Fertilizer Plan**
   ```bash
   POST /api/recommendations/fertilizer
   # Returns: Specific NPK quantities and timing
   ```

7. **Predict Expected Yield**
   ```bash
   POST /api/yield/predict
   # Returns: 3500 kg/ha with risk assessment
   ```

8. **Monitor Throughout Season**
   - Upload leaf images for disease detection
   - Get irrigation recommendations
   - Track predictions vs actual yields

---

## 💡 Tips

- **No Hardware Needed**: All inputs are manual or from existing sources
- **Start Simple**: Use demo account to explore features
- **Real Data**: Input actual soil test results for accurate recommendations
- **Track History**: System learns from your prediction history
- **Mobile Friendly**: API works with any frontend (web, mobile app)

---

## 🆘 Troubleshooting

### Database Error
```bash
# Reset database
python scripts/init_db.py
```

### Port Already in Use
```bash
# Change port in .env
PORT=5001
```

### Import Errors
```bash
# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

---

## 📞 Support

- Check `README.md` for detailed documentation
- Review `IMPLEMENTATION_STATUS.md` for feature status
- API returns helpful error messages

---

**Ready to start farming smarter! 🌾**