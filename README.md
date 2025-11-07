# AI-Driven Precision Agriculture System

An intelligent agricultural platform that uses AI/ML to help farmers optimize crop yields, detect diseases, and make data-driven farming decisions.

## Features

- 🌱 **Crop Disease Detection**: AI-powered image analysis to identify plant diseases
- 📊 **Yield Prediction**: ML models to forecast crop yields based on environmental factors
- 💧 **Smart Irrigation**: Intelligent water management recommendations
- 🌾 **Crop Recommendations**: Optimal crop selection based on soil and climate
- 📈 **Analytics Dashboard**: Comprehensive insights and visualizations
- 🔔 **Smart Alerts**: Real-time notifications for critical conditions

## Tech Stack

- **Backend**: Python, Flask, SQLAlchemy
- **AI/ML**: TensorFlow, scikit-learn, OpenCV
- **Database**: PostgreSQL (production), SQLite (development)
- **Frontend**: React.js (web), React Native (mobile)
- **Deployment**: Docker, AWS/GCP

## Quick Start

### Prerequisites

- Python 3.9+
- pip
- Virtual environment (recommended)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-agriculture-system
```

2. Create and activate virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

5. Initialize database:
```bash
python scripts/init_db.py
```

6. Run the application:
```bash
python app.py
```

The API will be available at `http://localhost:5000`

## API Documentation

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "farmer1",
  "email": "farmer@example.com",
  "password": "securepass123",
  "full_name": "John Farmer",
  "user_type": "farmer"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "farmer1",
  "password": "securepass123"
}
```

### Disease Detection

#### Detect Disease from Image
```http
POST /api/disease/detect
Authorization: Bearer <token>
Content-Type: multipart/form-data

image: <file>
farm_id: 1
crop_type: "tomato"
```

### Yield Prediction

#### Predict Crop Yield
```http
POST /api/yield/predict
Authorization: Bearer <token>
Content-Type: application/json

{
  "farm_id": 1,
  "crop_type": "wheat",
  "temperature_avg": 25.0,
  "rainfall_total": 500.0,
  "soil_ph": 6.5,
  "nitrogen_level": 45.0,
  ...
}
```

### Recommendations

#### Get Crop Recommendations
```http
POST /api/recommendations/crop
Authorization: Bearer <token>
Content-Type: application/json

{
  "farm_id": 1,
  "soil_ph": 6.5,
  "nitrogen_level": 40.0,
  "temperature_avg": 25.0,
  ...
}
```

## Project Structure

```
ai-agriculture-system/
├── api/                    # API endpoints
│   ├── auth.py            # Authentication
│   ├── disease_detection.py
│   ├── yield_prediction.py
│   ├── recommendations.py
│   └── dashboard.py
├── models/                 # ML models and database
│   ├── database.py        # Database models
│   ├── ml_models.py       # ML model classes
│   └── saved/             # Trained models
├── config/                 # Configuration
│   └── config.py
├── scripts/                # Utility scripts
│   ├── init_db.py         # Database initialization
│   └── train_models.py    # Model training
├── tests/                  # Test suite
├── uploads/                # Uploaded images
├── app.py                  # Main application
├── requirements.txt        # Python dependencies
└── README.md
```

## Development

### Running Tests
```bash
pytest tests/
```

### Training ML Models
```bash
python scripts/train_models.py
```

### Database Migrations
```bash
flask db migrate -m "Description"
flask db upgrade
```

## Deployment

### Using Docker
```bash
docker-compose up -d
```

### Manual Deployment
See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - see [LICENSE](LICENSE) for details

## Support

For issues and questions:
- Create an issue on GitHub
- Email: support@agriculture-ai.com

## Roadmap

- [ ] Mobile app (iOS/Android)
- [ ] IoT sensor integration
- [ ] Weather API integration
- [ ] Multi-language support
- [ ] Drone imagery analysis
- [ ] Market price predictions

---

Built with ❤️ for farmers worldwide