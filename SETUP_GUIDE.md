# Setup Guide - AI Agriculture System

## Quick Start

### 1. Backend Setup

```bash
# Install Python dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your OPENWEATHER_API_KEY

# Initialize database
python scripts/init_db.py

# Start backend server
python app.py
```

Backend will run on: http://127.0.0.1:5000

### 2. Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend will run on: http://localhost:3000

## Environment Variables

Create a `.env` file in the root directory:

```env
# Flask Configuration
FLASK_APP=app.py
FLASK_ENV=development
SECRET_KEY=your-secret-key-here

# Database
DATABASE_URL=sqlite:///agriculture.db

# OpenWeatherMap API
OPENWEATHER_API_KEY=your-api-key-here

# JWT Configuration
JWT_SECRET_KEY=your-jwt-secret-here
JWT_ACCESS_TOKEN_EXPIRES=3600
```

## Getting OpenWeatherMap API Key

1. Go to https://openweathermap.org/
2. Sign up for a free account
3. Navigate to API Keys section
4. Copy your API key
5. Add it to your `.env` file

## Database Initialization

The `init_db.py` script will:
- Create all database tables
- Add demo user account
- Add sample farm data
- Add sample crop data

Demo credentials:
- Email: demo@agri.com
- Password: demo123

## Troubleshooting

### Backend Issues

**Port already in use:**
```bash
# Kill process on port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac:
lsof -ti:5000 | xargs kill -9
```

**Module not found:**
```bash
pip install -r requirements.txt --upgrade
```

### Frontend Issues

**Port 3000 in use:**
```bash
# Set different port
set PORT=3001 && npm start
```

**Dependencies error:**
```bash
rm -rf node_modules package-lock.json
npm install
```

## Production Deployment

### Backend
```bash
# Use production WSGI server
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Frontend
```bash
cd frontend
npm run build
# Serve the build folder with nginx or similar
```

## System Requirements

- Python 3.8 or higher
- Node.js 14 or higher
- 4GB RAM minimum
- 2GB free disk space

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Development Tools

Recommended VS Code extensions:
- Python
- Pylance
- ES7+ React/Redux/React-Native snippets
- Prettier
- ESLint

## Testing

```bash
# Backend tests
python -m pytest

# Frontend tests
cd frontend
npm test
```

## Support

For issues or questions, check:
- README.md for general information
- PROJECT_SUMMARY.md for feature details
- QUICKSTART.md for quick reference
