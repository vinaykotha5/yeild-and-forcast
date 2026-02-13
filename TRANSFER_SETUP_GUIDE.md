# Project Transfer & Setup Guide

## 📋 Prerequisites for New Laptop

### 1. Install Required Software

**Python 3.8 or higher:**
- Download from: https://www.python.org/downloads/
- During installation, check "Add Python to PATH"

**Node.js 14 or higher:**
- Download from: https://nodejs.org/
- Choose LTS version

**Git (Optional but recommended):**
- Download from: https://git-scm.com/

### 2. Verify Installations
Open Command Prompt and run:
```bash
python --version
node --version
npm --version
```

## 📁 Transfer Methods

### Method 1: Copy Project Folder
1. Copy the entire project folder to USB drive or cloud storage
2. Transfer to new laptop
3. Extract to desired location (e.g., `C:\Projects\agriculture-ai`)

### Method 2: Using Git (Recommended)
```bash
# If you have the project on GitHub/GitLab
git clone <your-repository-url>
cd agriculture-ai
```

## 🚀 Setup Steps on New Laptop

### Step 1: Navigate to Project Directory
```bash
cd path\to\your\agriculture-ai-project
```

### Step 2: Backend Setup

**Install Python Dependencies:**
```bash
pip install -r requirements.txt
```

**If pip install fails, try:**
```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

**Create Environment File:**
```bash
copy .env.example .env
```

**Edit the .env file with your API keys:**
- Open `.env` in notepad or any text editor
- Add your OpenWeatherMap API key (if you have one)
- Keep other settings as default for development

**Initialize Database:**
```bash
python scripts/init_db.py
```

### Step 3: Frontend Setup

**Navigate to frontend directory:**
```bash
cd frontend
```

**Install Node.js Dependencies:**
```bash
npm install
```

**If npm install is slow or fails:**
```bash
npm install --legacy-peer-deps
```

### Step 4: Test the Setup

**Start Backend (in project root):**
```bash
python app.py
```
- Should show: "Running on http://127.0.0.1:5000"

**Start Frontend (in new terminal, in frontend folder):**
```bash
cd frontend
npm start
```
- Should open browser at: http://localhost:3000

## 🔧 Common Issues & Solutions

### Issue 1: Python Module Not Found
```bash
# Solution: Install missing modules
pip install flask flask-cors flask-jwt-extended sqlalchemy tensorflow scikit-learn requests python-dotenv
```

### Issue 2: Node Modules Error
```bash
# Solution: Clear cache and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Issue 3: Port Already in Use
```bash
# Kill processes on ports
# For port 5000 (Backend):
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# For port 3000 (Frontend):
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Issue 4: Database Error
```bash
# Reinitialize database
python scripts/init_db.py
```

## 📝 Quick Start Commands

**After initial setup, to run the project:**

**Terminal 1 (Backend):**
```bash
cd path\to\agriculture-ai
python app.py
```

**Terminal 2 (Frontend):**
```bash
cd path\to\agriculture-ai\frontend
npm start
```

## 🔑 Login Credentials

**Demo Account:**
- Email: `demo@agri.com`
- Password: `demo123`

## 📦 Project Structure
```
agriculture-ai/
├── api/                    # Backend API endpoints
├── models/                 # Database & ML models
├── frontend/              # React application
│   ├── src/
│   ├── public/
│   └── package.json
├── scripts/               # Utility scripts
├── app.py                 # Main Flask app
├── requirements.txt       # Python dependencies
├── .env                   # Environment variables
└── README.md
```

## 🌐 API Endpoints

Once running, test these URLs:
- Backend API: http://127.0.0.1:5000
- Frontend App: http://localhost:3000
- API Health: http://127.0.0.1:5000/api/health

## 🔄 Updates & Maintenance

**To update dependencies:**
```bash
# Python packages
pip install --upgrade -r requirements.txt

# Node packages
cd frontend
npm update
```

## 📞 Troubleshooting

If you encounter issues:

1. **Check Python version:** `python --version` (should be 3.8+)
2. **Check Node version:** `node --version` (should be 14+)
3. **Verify file permissions:** Ensure you can read/write in project directory
4. **Check firewall:** Allow Python and Node.js through Windows firewall
5. **Antivirus:** Temporarily disable if blocking installations

## 🎯 Success Indicators

✅ **Backend running:** Console shows "Running on http://127.0.0.1:5000"
✅ **Frontend running:** Browser opens to http://localhost:3000
✅ **Database working:** Can login with demo credentials
✅ **API working:** Dashboard loads with farm data
✅ **Weather working:** Weather page shows data

## 📋 Checklist

- [ ] Python 3.8+ installed
- [ ] Node.js 14+ installed
- [ ] Project files copied
- [ ] Python dependencies installed (`pip install -r requirements.txt`)
- [ ] Node dependencies installed (`npm install`)
- [ ] Environment file created (`.env`)
- [ ] Database initialized (`python scripts/init_db.py`)
- [ ] Backend starts successfully (`python app.py`)
- [ ] Frontend starts successfully (`npm start`)
- [ ] Can login with demo account
- [ ] All features working (Dashboard, Weather, Yield Predictor)

## 🚀 You're Ready!

Once all steps are complete, you'll have a fully functional AI Agriculture System on your new laptop!