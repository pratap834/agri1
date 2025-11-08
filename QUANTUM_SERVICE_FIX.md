# 🔧 QUANTUM SERVICE CONFIGURATION GUIDE

## 🚨 Issues Detected:
1. ⚠️ `google-generativeai` not installed
2. ⚠️ `MONGODB_URI` not found - running without database  
3. ⚠️ Email service not available

## 🚀 QUICK FIX (Recommended):

```bash
# Run the quick fix script
.\QUICK_FIX_QUANTUM.bat
```

This will:
- ✅ Activate virtual environment
- ✅ Install missing packages  
- ✅ Start quantum service with proper config

---

## 🔧 MANUAL SETUP (Alternative):

### Step 1: Activate Virtual Environment
```bash
cd backend
.\disease_env\Scripts\activate
```

### Step 2: Install Missing Packages
```bash
pip install google-generativeai==0.8.5
pip install python-dotenv==1.0.1
pip install motor==3.7.1
```

### Step 3: Configure Environment Variables
The `.env` file has been created with default values. Update it with your actual API keys:

```bash
# Edit .env file
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

Get your Gemini API key from: https://makersuite.google.com/app/apikey

### Step 4: Start Quantum Service
```bash
cd backend\api
python quantum_disease_detection_service.py
```

---

## ✅ Expected Output After Fix:

```
✅ Loaded environment variables from .env
✅ Gemini AI configured  
✅ Email service available
✅ PennyLane available - Quantum models enabled
✅ MongoDB connected: farmwise_agricultural_ai
🔧 Using device: cpu
📊 Loaded 38 disease classes
✅ Loaded 2 quantum models: ['vqc4', 'vqc8']
✅ API ready!
```

---

## 🧪 Test After Setup:

1. **Visit:** http://localhost:3000/disease-detection-quantum
2. **Upload:** Plant leaf images (1-5 images)
3. **Check:** You should receive:
   - ✅ Disease detection results with quantum analysis
   - ✅ Email notification with detailed report
   - ✅ Database save confirmation

---

## 🔍 Troubleshooting:

### If `google-generativeai` still missing:
```bash
# Force reinstall
pip uninstall google-generativeai
pip install google-generativeai==0.8.5
```

### If MongoDB connection fails:
- Check internet connection
- Verify MongoDB URI in .env file
- Database will work without connection (email won't work)

### If Email not working:
```bash
# Test email service
cd backend
python test_email_service.py
```

### If Quantum models fail to load:
- Check if model files exist in `backend/models/Quantum_leaf/`
- Ensure PyTorch and PennyLane are installed
- Models will fallback to classical if quantum fails

---

## 📁 Files Created/Updated:

- ✅ `.env` - Environment configuration
- ✅ `QUICK_FIX_QUANTUM.bat` - Automated setup script  
- ✅ `setup_quantum_service.py` - Python setup script
- ✅ Updated quantum service to load environment variables

---

## 🎯 Next Steps After Fix:

1. Run `.\QUICK_FIX_QUANTUM.bat`
2. Test quantum disease detection
3. Check email notifications  
4. Verify selling history (run market test data script if needed)

Both the quantum service and selling history should work after these fixes! 🎉