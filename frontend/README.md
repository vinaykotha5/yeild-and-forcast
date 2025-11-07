# AgriAI Frontend - React Dashboard

Beautiful, modern React.js frontend for the AI-Driven Precision Agriculture System.

## 🎨 Features

- ✅ **Login/Authentication** - Secure JWT-based authentication
- ✅ **Dashboard** - Overview with stats, quick actions, and alerts
- ✅ **Yield Predictor** - Interactive form for AI-powered yield predictions
- ✅ **Crop Recommendations** - Get optimal crop suggestions
- ✅ **Disease Detection** - Upload images for AI analysis
- ✅ **Farm Management** - Create and manage multiple farms
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Start Development Server

```bash
npm start
```

The app will open at `http://localhost:3000`

### 3. Make Sure Backend is Running

The backend API must be running at `http://localhost:5000`

```bash
# In the root directory
python app.py
```

## 📱 Pages

### Login Page
- Username/password authentication
- Demo account quick login
- Beautiful gradient design

### Dashboard
- Farm statistics overview
- Quick action cards
- Recent alerts display
- Navigation to all features

### Yield Predictor
- Input form for all parameters
- Real-time AI predictions
- Confidence intervals
- Risk assessment
- Actionable recommendations

### Crop Recommendations
- Soil and climate input
- Ranked crop suggestions
- Expected yield ranges
- Suitability scores

### Disease Detection
- Image upload interface
- AI-powered disease identification
- Treatment recommendations
- Detection history

### Farm Management
- View all farms
- Create new farms
- Edit farm details
- Location tracking

## 🎨 Design System

### Colors
- Primary: `#10b981` (Green)
- Secondary: `#6b7280` (Gray)
- Danger: `#ef4444` (Red)
- Background: `#f9fafb`

### Components
- Cards with rounded corners
- Gradient buttons
- Icon-based navigation
- Responsive grid layouts
- Loading states
- Error handling

## 📦 Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Login.js
│   │   ├── Dashboard.js
│   │   ├── Navigation.js
│   │   ├── YieldPredictor.js
│   │   ├── CropRecommendations.js
│   │   ├── DiseaseDetection.js
│   │   └── FarmManagement.js
│   ├── services/
│   │   └── api.js
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
├── package.json
└── README.md
```

## 🔧 Configuration

### API Base URL

Edit `src/services/api.js` to change the backend URL:

```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

### Demo Credentials

- Username: `demo`
- Password: `demo123`

## 🛠️ Development

### Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests

### Adding New Features

1. Create component in `src/components/`
2. Add route in `App.js`
3. Add navigation item in `Navigation.js`
4. Add API call in `services/api.js`

## 📱 Responsive Breakpoints

- Desktop: > 1024px
- Tablet: 768px - 1024px
- Mobile: < 768px

## 🎯 Next Steps

- [ ] Add charts and visualizations
- [ ] Implement real-time updates
- [ ] Add export/download features
- [ ] Create mobile app version
- [ ] Add dark mode
- [ ] Implement notifications

## 🐛 Troubleshooting

### CORS Errors
Make sure Flask backend has CORS enabled (already configured)

### API Connection Failed
Check that backend is running on port 5000

### Login Not Working
Verify database is initialized: `python scripts/init_db.py`

---

**Built with React 18 + Modern CSS** 🚀