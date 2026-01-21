# Student AI Companion - Complete Deployment Guide

## 🚀 Overview
This is a production-ready Student AI Companion application built with:
- **Backend**: FastAPI (Python)
- **Frontend**: React + Tailwind CSS
- **AI**: Ollama (llama3) - Local LLM
- **Database**: None (uses localStorage)

---

## 📋 Prerequisites

Before deploying, ensure you have:
1. **Python 3.8+** installed
2. **Node.js 16+** and **yarn** installed
3. **Ollama** installed and running (for AI features)

---

## 🔧 Step 1: Install Ollama

### On macOS:
```bash
brew install ollama
```

### On Linux:
```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

### On Windows:
Download from: https://ollama.ai/download

### Pull the llama3 model:
```bash
ollama pull llama3
```

### Start Ollama server:
```bash
ollama serve
```
*(Keep this terminal running in the background)*

---

## 📥 Step 2: Clone and Setup Backend

### Navigate to backend directory:
```bash
cd /app/backend
```

### Create virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\\Scripts\\activate
```

### Install dependencies:
```bash
pip install -r requirements.txt
```

### Check .env file:
```bash
cat .env
```
Ensure it contains:
```
MONGO_URL="mongodb://localhost:27017"
DB_NAME="test_database"
CORS_ORIGINS="*"
```

### Start the backend:
```bash
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

**Backend will be available at: http://localhost:8001**

---

## 🎨 Step 3: Setup Frontend

### Open a new terminal and navigate to frontend:
```bash
cd /app/frontend
```

### Install dependencies:
```bash
yarn install
```

### Check .env file:
```bash
cat .env
```
For local deployment, update it to:
```
REACT_APP_BACKEND_URL=http://localhost:8001
```

### Start the frontend:
```bash
yarn start
```

**Frontend will be available at: http://localhost:3000**

---

## ✅ Step 4: Verify Installation

1. **Check Ollama**: Open http://localhost:11434 - should show "Ollama is running"

2. **Check Backend**: Open http://localhost:8001/api/health - should show:
   ```json
   {
     "status": "healthy",
     "ollama": "available"
   }
   ```

3. **Check Frontend**: Open http://localhost:3000 - should load the dashboard

---

## 🧪 Step 5: Test the Application

### Test Study Planner:
1. Go to http://localhost:3000/planner
2. Add subjects (e.g., "Mathematics", 5 hours, priority 5, difficulty 4)
3. Set daily study hours (e.g., 4 hours)
4. Click "Generate Plan"
5. You should see a weekly timetable

### Test AI Chatbot:
1. Click the floating chat icon (bottom-right)
2. Ask: "Give me study tips for mathematics"
3. You should get an AI response

### Test Summarizer:
1. Go to http://localhost:3000/summarizer
2. Paste a long text (minimum 50 characters)
3. Click "Summarize"
4. You should get a bullet-point summary

### Test Progress Tracker:
1. Go to http://localhost:3000/progress
2. Click "Generate Summary" for AI insights
3. View your weekly progress chart

---

## 🎯 Step 6: Using the App

### Dashboard Features:
- **Study Planner**: Create personalized weekly timetables
- **Progress Analyzer**: Track streaks and view progress charts
- **Summarizer**: Convert notes into bullet points
- **AI Chatbot**: Get study help anytime (floating button)

### Marking Tasks Complete:
1. Generate a study plan
2. Click the circle icon next to any task to mark complete
3. Streak counter updates automatically
4. Progress is saved in browser localStorage

### Dark Mode:
- Click the moon/sun icon in the navbar to toggle

---

## 🔍 Troubleshooting

### Problem: "Ollama unavailable" message
**Solution**: 
```bash
# Start Ollama in a separate terminal
ollama serve
```

### Problem: Backend API errors
**Solution**:
```bash
# Check backend logs
cd /app/backend
tail -f /var/log/supervisor/backend.err.log
```

### Problem: Frontend not loading
**Solution**:
```bash
# Restart frontend
cd /app/frontend
yarn start
```

### Problem: CORS errors
**Solution**: Ensure backend CORS_ORIGINS includes your frontend URL:
```bash
# In /app/backend/.env
CORS_ORIGINS="*"
```

---

## 📱 Mobile Access

The app is fully responsive. To access from mobile:

1. Find your computer's IP address:
   ```bash
   # On macOS/Linux:
   ifconfig | grep "inet "
   # On Windows:
   ipconfig
   ```

2. Update frontend .env:
   ```
   REACT_APP_BACKEND_URL=http://YOUR_IP:8001
   ```

3. Access from mobile browser:
   ```
   http://YOUR_IP:3000
   ```

---

## 🔄 Updating the App

### Update Backend:
```bash
cd /app/backend
git pull  # if using git
pip install -r requirements.txt
# Restart backend
```

### Update Frontend:
```bash
cd /app/frontend
git pull  # if using git
yarn install
# Restart frontend
```

---

## 💾 Data Persistence

**Important**: All data is stored in browser localStorage:
- Completed tasks
- Study streaks
- Theme preferences

**Backup**: Export localStorage data regularly:
```javascript
// In browser console:
console.log(localStorage);
```

---

## 🚀 Production Deployment (Optional)

### Backend (using Gunicorn):
```bash
cd /app/backend
pip install gunicorn
gunicorn server:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8001
```

### Frontend (build for production):
```bash
cd /app/frontend
yarn build
# Serve the build folder with nginx or any static server
```

---

## 🆘 Need Help?

### Check service status:
```bash
sudo supervisorctl status
```

### View backend logs:
```bash
tail -n 50 /var/log/supervisor/backend.err.log
```

### View frontend logs:
```bash
tail -n 50 /var/log/supervisor/frontend.err.log
```

### Restart services:
```bash
sudo supervisorctl restart backend frontend
```

---

## 🎓 Features Summary

✅ **Study Planner**: AI-powered weekly timetable generation  
✅ **Progress Tracker**: LeetCode-style streak visualization  
✅ **Notes Summarizer**: Convert long notes to bullet points  
✅ **AI Chatbot**: 24/7 study companion  
✅ **Dark Mode**: Eye-friendly theme toggle  
✅ **Offline Mode**: Works without internet (with fallback AI)  
✅ **Mobile Responsive**: Works on all devices  
✅ **Cost-Free**: No API costs, runs locally  

---

## 📊 System Requirements

**Minimum**:
- 2 GB RAM
- 1 GB free disk space
- Any modern browser

**Recommended** (for full AI features):
- 4 GB RAM
- 2 GB free disk space
- Ollama running with llama3 model (~4GB)

---

## 🌟 Tips for Best Experience

1. **Keep Ollama running** for best AI responses
2. **Complete tasks daily** to build your streak
3. **Use dark mode** for comfortable night studying
4. **Review progress weekly** for insights
5. **Backup localStorage** periodically

---

**Built for Bharat 🇮🇳 | Empowering Students with AI**

For issues or questions, check the troubleshooting section above.
