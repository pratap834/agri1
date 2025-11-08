# 🧪 Testing the Fertilizer Gemini Context Enhancement

## Quick Test Guide

### **Prerequisites:**
1. ✅ Gemini API key configured in `.env` file
2. ✅ Python environment activated (disease_env)
3. ✅ Backend dependencies installed

---

## 🚀 Running the Test Suite

### **Option 1: Run Test Script (Recommended)**

```powershell
# Navigate to backend folder
cd backend

# Activate environment
.\disease_env\Scripts\activate

# Run test script
python test_fertilizer_gemini_context.py
```

**Expected Output:**
```
🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾
FERTILIZER GEMINI CONTEXT ENHANCEMENT - TEST SUITE
🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾🌾

============================================================
TEST 1: Notification with Previous Prediction
============================================================

📢 NOTIFICATION OUTPUT:
------------------------------------------------------------
Based on your last soil test on October 22, 2025, when you used 
Urea fertilizer, your soil nutrient levels have changed. Nitrogen 
has depleted from 37 to 32 (a decrease of 5 units), while 
Phosphorous has improved slightly from 43 to 45. For your Sandy 
soil and Maize cultivation, we now recommend DAP fertilizer to 
restore nitrogen balance while maintaining phosphorous levels...
------------------------------------------------------------
✅ PASS: Notification references last prediction

... (more tests)
```

---

### **Option 2: Manual Test via API**

#### **Step 1: Start Backend Server**
```powershell
cd backend
.\disease_env\Scripts\activate
python api/api_server_mongodb.py
```

#### **Step 2: Make First Prediction**
```powershell
# PowerShell command
$body = @{
    temperature = 28
    humidity = 65
    moisture = 40
    soil_type = "Sandy"
    crop_type = "Maize"
    nitrogen = 40
    phosphorous = 45
    potassium = 50
    userId = "test_user_123"
    prediction_date = "2025-10-20"
    timeframe = "30 days"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8001/api/predict-fertilizer" -Method Post -Body $body -ContentType "application/json"
```

**Expected Response:**
```json
{
  "success": true,
  "recommended_fertilizer": "Urea",
  "confidence": 85.5,
  "notification": "This is your first soil analysis with FarmWise..."
}
```

#### **Step 3: Make Second Prediction (Tests Context)**
```powershell
$body = @{
    temperature = 29
    humidity = 68
    moisture = 38
    soil_type = "Sandy"
    crop_type = "Maize"
    nitrogen = 35
    phosphorous = 47
    potassium = 50
    userId = "test_user_123"
    prediction_date = "2025-11-05"
    timeframe = "30 days"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8001/api/predict-fertilizer" -Method Post -Body $body -ContentType "application/json"
```

**Expected Response:**
```json
{
  "success": true,
  "recommended_fertilizer": "DAP",
  "confidence": 87.2,
  "notification": "Based on your last soil test on October 20, 2025, when you used Urea fertilizer, your soil has changed. Nitrogen decreased from 40 to 35..."
}
```

---

### **Option 3: Test via Frontend**

#### **Step 1: Start Both Servers**
```powershell
# Terminal 1 - Backend
cd backend
.\disease_env\Scripts\activate
python api/api_server_mongodb.py

# Terminal 2 - Frontend
cd frontend
npm run dev
```

#### **Step 2: Navigate to Fertilizer Page**
```
http://localhost:3000/fertilizer-recommendation
```

#### **Step 3: Submit First Prediction**
1. Fill form with:
   - Soil Type: Sandy
   - Crop Type: Maize
   - N=40, P=45, K=50
   - Temperature=28, Humidity=65, Moisture=40
   - Test Date: 2 weeks ago
2. Click "Get Recommendation"
3. **Verify:** Blue "AI Insight" box says "This is your first..."

#### **Step 4: Submit Second Prediction**
1. Change NPK values:
   - N=35, P=47, K=50
2. Update Test Date to today
3. Click "Get Recommendation"
4. **Verify:** Blue "AI Insight" box says "Based on your last soil test on [DATE]..."

#### **Step 5: Download Detailed Report**
1. Click "Download Report as PDF"
2. Open PDF
3. **Verify:** Report shows "YOUR LAST PREDICTION (REFERENCE POINT)" section

---

## ✅ Verification Checklist

### **Notification Tests:**
- [ ] First-time user: Says "first soil analysis" or similar
- [ ] Second prediction: References "last soil test on [DATE]"
- [ ] Mentions previous fertilizer used (e.g., "when you used Urea")
- [ ] Shows NPK changes (e.g., "Nitrogen decreased from 40 to 35")
- [ ] Provides actionable recommendation
- [ ] No markdown symbols (**, __, *, #)

### **Detailed Report Tests:**
- [ ] Shows "YOUR LAST PREDICTION (REFERENCE POINT)" section
- [ ] Shows "SOIL CHANGES SINCE LAST PREDICTION" section
- [ ] Shows percentage changes (e.g., "-12.5%")
- [ ] Shows status indicators (✓ IMPROVED / ⚠ DEPLETED / → STABLE)
- [ ] Shows complete history (up to 5 predictions)
- [ ] Timeline tracking correct
- [ ] No markdown symbols in PDF

### **Edge Case Tests:**
- [ ] User with no history: Graceful handling
- [ ] Same NPK values: Shows "stable" status
- [ ] Gemini API down: Shows fallback message
- [ ] Invalid userId: Still saves prediction

---

## 🐛 Troubleshooting

### **Issue: "Gemini API not configured"**
**Solution:**
```powershell
# Check .env file
cd backend
notepad .env

# Should contain:
GEMINI_API_KEY=your_actual_api_key_here
```

### **Issue: Notification doesn't reference last prediction**
**Solution:**
1. Check MongoDB contains previous predictions:
   ```javascript
   // In MongoDB Compass or shell
   db.fertilizer_recommendations.find({userId: "test_user_123"})
   ```
2. Verify userId is consistent across predictions
3. Check console logs for errors

### **Issue: NPK changes incorrect**
**Solution:**
1. Check data types in MongoDB (should be numbers, not strings)
2. Verify field names match exactly (`nitrogen`, not `Nitrogen`)
3. Check calculation logic in `gemini_service.py`

### **Issue: Test script fails to import**
**Solution:**
```powershell
# Ensure environment activated
.\disease_env\Scripts\activate

# Check Python path
python -c "import sys; print(sys.path)"

# Install missing dependencies
pip install google-generativeai python-dotenv
```

---

## 📊 Expected Behavior

### **First Prediction:**
```
AI Insight:
"This is your first soil analysis with FarmWise. Based on your 
current NPK levels (N=40, P=45, K=50) in Sandy soil for Maize 
cultivation, we recommend Urea fertilizer. Your soil shows 
adequate nitrogen but could benefit from phosphorous enhancement..."
```

### **Second Prediction (2 weeks later):**
```
AI Insight:
"Based on your last soil test on October 20, 2025, when you used 
Urea fertilizer, your soil nutrient levels have evolved. Nitrogen 
has decreased from 40 to 35 units (depleted by 5), while Phosphorous 
improved from 45 to 47 units. For your Sandy soil and Maize crop, 
we now recommend DAP fertilizer to restore nitrogen levels while 
maintaining the phosphorous improvement. Apply 50 kg/hectare within 
2 weeks for optimal results."
```

---

## 🔍 Debugging Commands

### **Check MongoDB Data:**
```javascript
// MongoDB Shell or Compass
use farmwise_db

// Find all predictions for a user
db.fertilizer_recommendations.find({userId: "test_user_123"}).sort({timestamp: -1})

// Count predictions
db.fertilizer_recommendations.countDocuments({userId: "test_user_123"})

// Check latest prediction
db.fertilizer_recommendations.findOne(
  {userId: "test_user_123"}, 
  {sort: {timestamp: -1}}
)
```

### **Check Backend Logs:**
```powershell
# Look for these log messages:
# ✓ Fertilizer prediction saved for user: test_user_123
# Fetching 5 previous predictions for context...
# Gemini notification generated successfully
```

### **Check API Response:**
```powershell
# Verbose API call with error details
Invoke-RestMethod -Uri "http://localhost:8001/api/predict-fertilizer" -Method Post -Body $body -ContentType "application/json" -Verbose
```

---

## 📝 Test Data Samples

### **Scenario 1: Nitrogen Depletion**
```json
// First prediction
{"nitrogen": 40, "phosphorous": 45, "potassium": 50}

// Second prediction (nitrogen depleted)
{"nitrogen": 32, "phosphorous": 45, "potassium": 50}

// Expected: Gemini recommends nitrogen-rich fertilizer (Urea/DAP)
```

### **Scenario 2: Phosphorous Improvement**
```json
// First prediction
{"nitrogen": 40, "phosphorous": 38, "potassium": 50}

// Second prediction (phosphorous improved)
{"nitrogen": 40, "phosphorous": 45, "potassium": 50}

// Expected: Gemini acknowledges improvement, maintains strategy
```

### **Scenario 3: All Stable**
```json
// First prediction
{"nitrogen": 40, "phosphorous": 45, "potassium": 50}

// Second prediction (all stable)
{"nitrogen": 40, "phosphorous": 45, "potassium": 50}

// Expected: Gemini notes stability, suggests maintenance fertilizer
```

---

## ✨ Success Criteria

Your implementation is working correctly if:

1. ✅ **First prediction** mentions "first analysis"
2. ✅ **Second prediction** references "last soil test on [DATE]"
3. ✅ **NPK changes** calculated correctly (absolute + percentage)
4. ✅ **Status indicators** accurate (improved/depleted/stable)
5. ✅ **Report sections** clearly separated
6. ✅ **No markdown** in output (plain text only)
7. ✅ **Actionable advice** provided in each message
8. ✅ **Previous fertilizer** mentioned by name

---

## 🎉 You're Done!

If all tests pass, your Gemini context enhancement is working perfectly!

**Next Steps:**
- Deploy to production
- Monitor user feedback
- Track engagement metrics (repeat predictions)
- Consider adding trend graphs in future

**Created:** November 5, 2025  
**Last Updated:** November 5, 2025
