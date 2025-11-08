# 🔄 Fertilizer Gemini Context Flow - Visual Guide

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                       │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  Fertilizer Recommendation Form                     │  │
│  │  - NPK values (N, P, K)                            │  │
│  │  - Soil type, Crop type                            │  │
│  │  - Temperature, Humidity, Moisture                 │  │
│  │  - Test Date                                       │  │
│  │  - User ID (from Clerk auth)                      │  │
│  └─────────────────┬───────────────────────────────────┘  │
│                    │                                        │
│                    │ POST /api/predict-fertilizer           │
│                    ▼                                        │
└─────────────────────────────────────────────────────────────┘
                     │
                     │
┌────────────────────▼─────────────────────────────────────────┐
│              BACKEND (FastAPI - Port 8001)                   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  api_server_mongodb.py                               │  │
│  │  @app.post("/api/predict-fertilizer")               │  │
│  │                                                       │  │
│  │  1. Load ML Model (Ensemble)                        │  │
│  │     - Random Forest                                  │  │
│  │     - Decision Tree                                  │  │
│  │     - Gradient Boosting                              │  │
│  │     - Meta Classifier                                │  │
│  │                                                       │  │
│  │  2. Make Prediction                                  │  │
│  │     - Recommended Fertilizer                         │  │
│  │     - Confidence Score                               │  │
│  │                                                       │  │
│  │  3. Save to MongoDB                                  │  │
│  │     ├─ Current Prediction                           │  │
│  │     ├─ User ID                                      │  │
│  │     ├─ Timestamp                                    │  │
│  │     └─ Input/Output Data                           │  │
│  │                                                       │  │
│  │  4. Fetch History ⭐ NEW                            │  │
│  │     previous_predictions = db.find()                │  │
│  │       .sort("timestamp", -1)                        │  │
│  │       .skip(1)  // Skip current                     │  │
│  │       .limit(5) // Last 5 predictions               │  │
│  │                                                       │  │
│  └───────────────────┬──────────────────────────────────┘  │
│                      │                                      │
│                      │ Pass to Gemini Service               │
│                      ▼                                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  gemini_service.py                                   │  │
│  │                                                       │  │
│  │  generate_fertilizer_notification() ⭐ ENHANCED     │  │
│  │  ┌────────────────────────────────────────────────┐ │  │
│  │  │ IF has previous_predictions:                   │ │  │
│  │  │   - Extract last prediction date               │ │  │
│  │  │   - Extract last fertilizer used               │ │  │
│  │  │   - Calculate NPK changes                      │ │  │
│  │  │     • n_change = current - previous            │ │  │
│  │  │     • n_pct = (change / previous) * 100        │ │  │
│  │  │     • status = improved/depleted/stable        │ │  │
│  │  │   - Build detailed context for Gemini          │ │  │
│  │  │                                                 │ │  │
│  │  │ ELSE (first-time user):                        │ │  │
│  │  │   - Provide baseline guidance                  │ │  │
│  │  │   - No comparison needed                       │ │  │
│  │  │                                                 │ │  │
│  │  │ Gemini Prompt:                                 │ │  │
│  │  │   "Based on your last soil test on [DATE],    │ │  │
│  │  │    when you used [FERTILIZER], your soil      │ │  │
│  │  │    has changed. [NPK_CHANGES]..."             │ │  │
│  │  └────────────────────────────────────────────────┘ │  │
│  │                                                       │  │
│  │  ┌────────────────────────────────────────────────┐ │  │
│  │  │ Gemini AI Processing                          │ │  │
│  │  │ Model: gemini-2.0-flash-exp                   │ │  │
│  │  │                                                │ │  │
│  │  │ Generates:                                    │ │  │
│  │  │ - 3-4 sentence notification                   │ │  │
│  │  │ - References last prediction explicitly       │ │  │
│  │  │ - Explains soil changes                       │ │  │
│  │  │ - Provides actionable next steps              │ │  │
│  │  │ - No markdown formatting                      │ │  │
│  │  └────────────────────────────────────────────────┘ │  │
│  │                                                       │  │
│  │  clean_gemini_response()                             │  │
│  │  - Removes **, __, *, # symbols                     │  │
│  │  - Cleans extra whitespace                           │  │
│  │  - Returns plain text                                │  │
│  │                                                       │  │
│  └───────────────────┬──────────────────────────────────┘  │
│                      │                                      │
│                      │ Return notification + result         │
│                      ▼                                      │
└──────────────────────────────────────────────────────────────┘
                     │
                     │ JSON Response
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Display)                       │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  Results Section                                    │  │
│  │                                                     │  │
│  │  ┌──────────────────────────────────────────────┐ │  │
│  │  │  🤖 AI Insight (Blue Box)              ⭐    │ │  │
│  │  │  ───────────────────────────────────────     │ │  │
│  │  │  "Based on your last soil test on Oct 20,   │ │  │
│  │  │   2025, when you used Urea fertilizer,       │ │  │
│  │  │   your soil has changed. Nitrogen            │ │  │
│  │  │   decreased from 40 to 35 units (-12.5%),   │ │  │
│  │  │   while Phosphorous improved from 45 to      │ │  │
│  │  │   47 units (+4.4%). For your Sandy soil     │ │  │
│  │  │   and Maize crop, we now recommend DAP      │ │  │
│  │  │   fertilizer to restore nitrogen levels..."  │ │  │
│  │  └──────────────────────────────────────────────┘ │  │
│  │                                                     │  │
│  │  ┌──────────────────────────────────────────────┐ │  │
│  │  │  Recommended Fertilizer                      │ │  │
│  │  │  DAP                                         │ │  │
│  │  │  Confidence: 87%                             │ │  │
│  │  └──────────────────────────────────────────────┘ │  │
│  │                                                     │  │
│  │  ┌──────────────────────────────────────────────┐ │  │
│  │  │  📥 Download Report as PDF                   │ │  │
│  │  └──────────────────────────────────────────────┘ │  │
│  └─────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Data Flow: NPK Change Calculation

```
┌──────────────────────────────────────────────────────┐
│         PREVIOUS PREDICTION (Oct 20, 2025)          │
├──────────────────────────────────────────────────────┤
│  Fertilizer: Urea                                   │
│  NPK: N=40, P=45, K=50                             │
│  Soil: Sandy, Crop: Maize                          │
└────────────────────┬─────────────────────────────────┘
                     │
                     │ 15 days later...
                     ▼
┌──────────────────────────────────────────────────────┐
│         CURRENT PREDICTION (Nov 5, 2025)            │
├──────────────────────────────────────────────────────┤
│  NPK: N=35, P=47, K=50                             │
│  Soil: Sandy, Crop: Maize                          │
└────────────────────┬─────────────────────────────────┘
                     │
                     │ Calculate Changes
                     ▼
┌──────────────────────────────────────────────────────┐
│              GEMINI RECEIVES THIS DATA               │
├──────────────────────────────────────────────────────┤
│                                                      │
│  LAST PREDICTION:                                   │
│    Date: Oct 20, 2025                              │
│    Fertilizer: Urea                                │
│    N=40, P=45, K=50                               │
│                                                      │
│  CURRENT:                                           │
│    Date: Nov 5, 2025                               │
│    N=35, P=47, K=50                               │
│                                                      │
│  CHANGES:                                           │
│    Nitrogen:                                        │
│      - Absolute: 35 - 40 = -5                      │
│      - Percentage: (-5 / 40) * 100 = -12.5%        │
│      - Status: ⚠ DEPLETED                          │
│                                                      │
│    Phosphorous:                                     │
│      - Absolute: 47 - 45 = +2                      │
│      - Percentage: (+2 / 45) * 100 = +4.4%         │
│      - Status: ✓ IMPROVED                          │
│                                                      │
│    Potassium:                                       │
│      - Absolute: 50 - 50 = 0                       │
│      - Percentage: 0%                               │
│      - Status: → STABLE                            │
│                                                      │
│  TIME BETWEEN TESTS: 15 days                       │
└────────────────────┬─────────────────────────────────┘
                     │
                     │ Gemini Generates Output
                     ▼
┌──────────────────────────────────────────────────────┐
│              NOTIFICATION MESSAGE                    │
├──────────────────────────────────────────────────────┤
│ "Based on your last soil test on October 20, 2025, │
│  when you used Urea fertilizer, your soil has       │
│  changed. Nitrogen decreased from 40 to 35 units    │
│  (-12.5%), while Phosphorous improved from 45 to    │
│  47 units (+4.4%). Potassium remained stable at 50. │
│  For your Sandy soil and Maize crop, we now         │
│  recommend DAP fertilizer to restore nitrogen       │
│  levels while maintaining phosphorous improvement.  │
│  Apply 50 kg/hectare within 2 weeks."              │
└──────────────────────────────────────────────────────┘
```

---

## MongoDB Document Structure

### **Collection: fertilizer_recommendations**

```javascript
// First Prediction Document
{
  _id: ObjectId("67234abc..."),
  userId: "user_2abc123xyz",
  predictionType: "fertilizer_recommendation",
  timestamp: "2025-10-20T10:30:00.000Z",
  prediction_date: "2025-10-20",
  timeframe: "30 days",
  input: {
    temperature: 28,
    humidity: 65,
    moisture: 40,
    soil_type: "Sandy",
    crop_type: "Maize",
    nitrogen: 40,
    phosphorous: 45,
    potassium: 50
  },
  result: {
    success: true,
    recommended_fertilizer: "Urea",
    confidence: 85.5,
    npk_values: {
      nitrogen: 40,
      phosphorous: 45,
      potassium: 50
    },
    soil_conditions: { ... },
    crop_type: "Maize"
  },
  notification: "This is your first soil analysis with FarmWise..."
}

// Second Prediction Document (15 days later)
{
  _id: ObjectId("67234def..."),
  userId: "user_2abc123xyz",  // Same user!
  predictionType: "fertilizer_recommendation",
  timestamp: "2025-11-05T14:30:00.000Z",
  prediction_date: "2025-11-05",
  timeframe: "30 days",
  input: {
    temperature: 29,
    humidity: 68,
    moisture: 38,
    soil_type: "Sandy",
    crop_type: "Maize",
    nitrogen: 35,
    phosphorous: 47,
    potassium: 50
  },
  result: {
    success: true,
    recommended_fertilizer: "DAP",
    confidence: 87.2,
    npk_values: {
      nitrogen: 35,
      phosphorous: 47,
      potassium: 50
    },
    soil_conditions: { ... },
    crop_type: "Maize"
  },
  notification: "Based on your last soil test on October 20, 2025..." ⭐
}
```

---

## Gemini Prompt Engineering

### **Prompt Structure:**

```
┌──────────────────────────────────────────────────────┐
│            GEMINI PROMPT COMPONENTS                  │
└──────────────────────────────────────────────────────┘

1. SYSTEM ROLE
   "You are an expert soil scientist providing confident 
    fertilizer recommendations."

2. CRITICAL INSTRUCTIONS
   - Be confident and provide definitive guidance
   - Do NOT use markdown formatting
   - Write in plain text only
   - Build recommendations on top of previous findings

3. HISTORICAL CONTEXT (if exists) ⭐
   IMPORTANT - USER'S LAST PREDICTION HISTORY:
   Last Test Date: [DATE]
   Last Recommended Fertilizer: [NAME]
   Previous NPK Levels: N=X, P=Y, K=Z
   
   SOIL CHANGES SINCE LAST TEST:
   - Nitrogen Change: ±X.XX (status)
   - Phosphorous Change: ±X.XX (status)
   - Potassium Change: ±X.XX (status)
   Time Between Tests: [DATE] to [DATE]

4. CURRENT PREDICTION DATA
   Test Date: [DATE]
   Expected Results Timeframe: [TIMEFRAME]
   Recommended Fertilizer: [NAME]
   Current NPK Levels: N=X, P=Y, K=Z
   Soil Type: [TYPE], Crop: [CROP]

5. OUTPUT INSTRUCTIONS
   Start with: "Based on your last soil test on [date]..."
   (OR "This is your first soil analysis..." for new users)
   
   Generate a notification (3-4 sentences) that:
   1. Clearly references the last prediction with date
   2. Explains what has changed in the soil
   3. Explains why current recommendation makes sense
   4. Provides one actionable next step
```

---

## Status Indicator Logic

```python
def get_nutrient_status(change_value):
    """
    Determine nutrient status based on change
    """
    if change_value > 0:
        return {
            "symbol": "✓",
            "status": "IMPROVED",
            "color": "green",
            "action": "maintain current practices"
        }
    elif change_value < 0:
        return {
            "symbol": "⚠",
            "status": "DEPLETED",
            "color": "red",
            "action": "requires fertilizer application"
        }
    else:
        return {
            "symbol": "→",
            "status": "STABLE",
            "color": "yellow",
            "action": "continue monitoring"
        }

# Example usage:
nitrogen_change = -5
status = get_nutrient_status(nitrogen_change)
# Output: {"symbol": "⚠", "status": "DEPLETED", ...}
```

---

## Timeline Example

```
┌────────────────────────────────────────────────────────┐
│              USER FERTILIZER JOURNEY                   │
└────────────────────────────────────────────────────────┘

Week 1 (Oct 20):
├─ First soil test
├─ NPK: N=40, P=45, K=50
├─ Recommendation: Urea
└─ Notification: "This is your first soil analysis..."

    ↓ (15 days pass, user applies Urea)

Week 3 (Nov 5):
├─ Second soil test
├─ NPK: N=35, P=47, K=50
├─ Recommendation: DAP
└─ Notification: "Based on your last soil test on Oct 20,
                  when you used Urea, Nitrogen depleted
                  by 5 units (-12.5%)..." ⭐

    ↓ (20 days pass, user applies DAP)

Week 6 (Nov 25):
├─ Third soil test
├─ NPK: N=42, P=48, K=50
├─ Recommendation: Balanced NPK
└─ Notification: "Based on your last soil test on Nov 5,
                  when you used DAP, Nitrogen has improved
                  significantly from 35 to 42 units (+20%)!
                  Treatment is working..." ⭐

    ↓ (Continues tracking...)
```

---

## Error Handling Flow

```
┌──────────────────────────────────────────────────────┐
│              ERROR SCENARIOS                         │
└──────────────────────────────────────────────────────┘

Scenario 1: No Previous Predictions
├─ Check: len(previous_predictions) == 0
├─ Action: Set has_history = False
├─ Prompt: "This is your first soil analysis..."
└─ ✅ Graceful handling

Scenario 2: Gemini API Down
├─ Check: Exception during model.generate_content()
├─ Action: Return fallback message
├─ Output: "✓ Fertilizer recommendation: [NAME].
           Detailed analysis available."
└─ ⚠️ Degraded but functional

Scenario 3: Invalid NPK Values
├─ Check: prev_npk['nitrogen'] == 0
├─ Action: Skip percentage calculation
├─ Calculate: Only absolute change
└─ ⚠️ Partial data but continues

Scenario 4: MongoDB Connection Lost
├─ Check: db is None
├─ Action: Skip history fetch
├─ Treat as: First-time user
└─ ⚠️ Works but no context

Scenario 5: Malformed Previous Data
├─ Check: Try-except around data extraction
├─ Action: Log error, skip that prediction
├─ Continue: With remaining valid predictions
└─ ⚠️ Resilient to data issues
```

---

## Performance Metrics

```
┌──────────────────────────────────────────────────────┐
│            SYSTEM PERFORMANCE                        │
└──────────────────────────────────────────────────────┘

MongoDB Query:
├─ Operation: find() + sort() + skip() + limit()
├─ Index: {userId: 1, timestamp: -1}
├─ Time: ~10-20ms
└─ ✅ Efficient

Gemini API Call:
├─ Model: gemini-2.0-flash-exp
├─ Prompt Size: ~800 tokens
├─ Response: ~150-200 tokens
├─ Time: ~2-4 seconds
└─ ⚡ Fast enough for real-time

Total Response Time:
├─ ML Prediction: ~100ms
├─ MongoDB Save: ~20ms
├─ MongoDB History: ~20ms
├─ Gemini Call: ~3s
├─ Total: ~3.2 seconds
└─ ✅ Acceptable for user experience

Memory Usage:
├─ Previous predictions: ~5KB
├─ Gemini prompt: ~3KB
├─ Response: ~1KB
└─ ✅ Minimal overhead
```

---

**Created:** November 5, 2025  
**Purpose:** Visual guide for understanding the enhanced Gemini context feature  
**Audience:** Developers, testers, and technical stakeholders
