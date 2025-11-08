"""
Gemini AI Service for generating prediction analysis, suggestions, and reports
Integrates with MongoDB to fetch prediction history and generate contextual insights
"""
import os
import re
import google.generativeai as genai
from typing import List, Dict, Optional, Any
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash-lite")  # Default to lite version
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel(GEMINI_MODEL)
    print(f"✅ Gemini API configured with model: {GEMINI_MODEL}")
else:
    model = None
    print("⚠ Warning: GEMINI_API_KEY not found in environment variables")


def clean_gemini_response(text: str) -> str:
    """
    Remove markdown formatting from Gemini responses to make them human-readable
    """
    # Remove markdown headers
    text = re.sub(r'#{1,6}\s+', '', text)
    
    # Remove bold markers
    text = re.sub(r'\*\*(.+?)\*\*', r'\1', text)
    
    # Remove italic/emphasis markers
    text = re.sub(r'__(.+?)__', r'\1', text)
    text = re.sub(r'(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)', r'\1', text)  # Single asterisk (italic)
    text = re.sub(r'_(.+?)_', r'\1', text)
    
    # Remove code blocks
    text = re.sub(r'```[a-z]*\n', '', text)
    text = re.sub(r'```', '', text)
    
    # Remove inline code
    text = re.sub(r'`(.+?)`', r'\1', text)
    
    # Clean up extra whitespace
    text = re.sub(r'\n{3,}', '\n\n', text)
    
    return text.strip()


def generate_crop_notification(current_prediction: Dict, previous_predictions: List[Dict]) -> str:
    """
    Generate a brief notification message for crop recommendation
    """
    if not model:
        return "Crop recommendation completed. Enable Gemini API for intelligent insights."
    
    try:
        # Prepare context
        current_crop = current_prediction['result']['recommended_crop']
        current_conditions = current_prediction['input']
        
        history_summary = ""
        if previous_predictions and len(previous_predictions) > 0:
            prev_crop = previous_predictions[0]['result']['recommended_crop']
            history_summary = f"Previous recommendation: {prev_crop}. "
        
        prompt = f"""You are an expert agricultural consultant providing confident, definitive recommendations.

CRITICAL INSTRUCTIONS:
- Be confident and authoritative
- Do NOT use markdown formatting (no **, __, *, or # symbols)
- Write in plain text only
- Do NOT use phrases like "I'm not sure", "I cannot", or "I'm unable to"
- Provide definitive recommendations based on agricultural science

Current Recommendation: {current_crop}
Soil NPK: N={current_conditions['N']}, P={current_conditions['P']}, K={current_conditions['K']}
pH: {current_conditions['ph']}, Temperature: {current_conditions['temperature']}°C
{history_summary}

Generate a brief, confident notification (max 2 sentences) with actionable insight."""

        response = model.generate_content(prompt)
        return clean_gemini_response(response.text.strip())
    except Exception as e:
        print(f"Error generating crop notification: {e}")
        return f"✓ Crop recommendation: {current_crop}. Detailed analysis available."


def generate_fertilizer_notification(current_prediction: Dict, previous_predictions: List[Dict]) -> str:
    """
    Generate a brief notification message for fertilizer recommendation with temporal analysis
    References the user's last prediction clearly with dates and builds recommendations on top of it
    """
    if not model:
        return "Fertilizer recommendation completed. Enable Gemini API for intelligent insights."
    
    try:
        # Prepare context
        current_fertilizer = current_prediction['result']['recommended_fertilizer']
        current_input = current_prediction['input']
        npk = current_prediction['result']['npk_values']
        current_date = current_prediction.get('prediction_date', 'today')
        timeframe = current_prediction.get('timeframe', 'Not specified')
        
        history_context = ""
        has_previous = False
        
        if previous_predictions and len(previous_predictions) > 0:
            has_previous = True
            prev_pred = previous_predictions[0]
            prev_fertilizer = prev_pred['result']['recommended_fertilizer']
            prev_npk = prev_pred['result']['npk_values']
            prev_date = prev_pred.get('prediction_date', 'previously')
            prev_input = prev_pred['input']
            
            # Calculate NPK changes
            n_change = npk['nitrogen'] - prev_npk['nitrogen']
            p_change = npk['phosphorous'] - prev_npk['phosphorous']
            k_change = npk['potassium'] - prev_npk['potassium']
            
            # Build detailed history context for Gemini to reference
            history_context = f"""
IMPORTANT - USER'S LAST PREDICTION HISTORY:
Last Test Date: {prev_date}
Last Recommended Fertilizer: {prev_fertilizer}
Previous NPK Levels: N={prev_npk['nitrogen']}, P={prev_npk['phosphorous']}, K={prev_npk['potassium']}
Previous Soil Type: {prev_input['soil_type']}, Previous Crop: {prev_input['crop_type']}

SOIL CHANGES SINCE LAST TEST:
- Nitrogen Change: {'+' if n_change >= 0 else ''}{n_change:.2f} ({'improved' if n_change > 0 else 'depleted' if n_change < 0 else 'stable'})
- Phosphorous Change: {'+' if p_change >= 0 else ''}{p_change:.2f} ({'improved' if p_change > 0 else 'depleted' if p_change < 0 else 'stable'})
- Potassium Change: {'+' if k_change >= 0 else ''}{k_change:.2f} ({'improved' if k_change > 0 else 'depleted' if k_change < 0 else 'stable'})
Time Between Tests: {prev_date} to {current_date}
"""
        
        prompt = f"""You are an expert soil scientist providing confident fertilizer recommendations.

CRITICAL INSTRUCTIONS:
- START your message by clearly referencing the user's LAST prediction with the exact date
- Be confident and provide definitive guidance
- Do NOT use markdown formatting (no **, __, *, # symbols)
- Write in plain text only
- Do NOT say "I'm not sure" or similar uncertain phrases
- Build recommendations on top of previous findings
- If this is the first prediction, acknowledge that and provide baseline guidance

{'FIRST TIME USER - No previous predictions found. Provide baseline assessment.' if not has_previous else history_context}

CURRENT TEST DETAILS:
Test Date: {current_date}
Expected Results Timeframe: {timeframe}
Recommended Fertilizer: {current_fertilizer}
Current NPK Levels: N={npk['nitrogen']}, P={npk['phosphorous']}, K={npk['potassium']}
Soil Type: {current_input['soil_type']}, Crop: {current_input['crop_type']}

{'Start with: "Based on your last soil test on [date], you used [fertilizer]..."' if has_previous else 'Start with: "This is your first soil analysis..."'}

Generate a notification (3-4 sentences) that:
1. Clearly references the last prediction with the date (if exists)
2. Explains what has changed in the soil since then
3. Explains why the current fertilizer recommendation makes sense
4. Provides one actionable next step"""

        response = model.generate_content(prompt)
        return clean_gemini_response(response.text.strip())
    except Exception as e:
        print(f"Error generating fertilizer notification: {e}")
        return f"✓ Fertilizer recommendation: {current_fertilizer}. Detailed analysis available."


def generate_yield_notification(current_prediction: Dict, previous_predictions: List[Dict]) -> str:
    """
    Generate a brief notification message for yield prediction with temporal trends
    """
    if not model:
        return "Yield prediction completed. Enable Gemini API for intelligent insights."
    
    try:
        # Prepare context
        predicted_yield = current_prediction['result']['predicted_yield']
        current_input = current_prediction['input']
        current_date = current_prediction.get('prediction_date', 'today')
        timeframe = current_prediction.get('timeframe', 'Not specified')
        
        history_context = ""
        if previous_predictions and len(previous_predictions) > 0:
            prev_pred = previous_predictions[0]
            prev_yield = prev_pred['result']['predicted_yield']
            prev_date = prev_pred.get('prediction_date', 'previously')
            yield_change = predicted_yield - prev_yield
            yield_change_pct = (yield_change / prev_yield * 100) if prev_yield > 0 else 0
            
            history_context = f"""Previous Prediction ({prev_date}): {prev_yield} t/ha
Change: {'+' if yield_change >= 0 else ''}{yield_change:.2f} t/ha ({'+' if yield_change_pct >= 0 else ''}{yield_change_pct:.1f}%). """
        
        prompt = f"""You are an expert agricultural forecaster providing confident yield predictions.

CRITICAL INSTRUCTIONS:
- Be confident and provide definitive analysis
- Do NOT use markdown formatting (no **, __, *, # symbols)
- Write in plain text only
- Do NOT use uncertain phrases like "I'm not sure"
- Provide actionable recommendations based on data

Prediction Date: {current_date}
Expected Harvest Timeframe: {timeframe}
Predicted Yield: {predicted_yield} tonnes/hectare
Crop: {current_input['crop']}, Season: {current_input['season']}, State: {current_input['state']}
{history_context}

Generate a brief, confident notification (2-3 sentences) analyzing the yield trend and providing guidance."""

        response = model.generate_content(prompt)
        return clean_gemini_response(response.text.strip())
    except Exception as e:
        print(f"Error generating yield notification: {e}")
        return f"✓ Predicted yield: {predicted_yield} t/ha. Detailed analysis available."


def generate_crop_detailed_report(current_prediction: Dict, previous_predictions: List[Dict]) -> Dict:
    """
    Generate a comprehensive report for crop recommendation with historical analysis
    """
    if not model:
        return {
            "success": False,
            "message": "Gemini API not configured. Please set GEMINI_API_KEY.",
            "report": None
        }
    
    try:
        current_crop = current_prediction['result']['recommended_crop']
        current_conditions = current_prediction['input']
        confidence = current_prediction['result'].get('confidence', 0)
        
        # Build history context
        history_text = ""
        if previous_predictions and len(previous_predictions) > 0:
            history_text = "\n\nPREVIOUS PREDICTIONS:\n"
            for i, pred in enumerate(previous_predictions[:5], 1):
                timestamp = pred.get('timestamp', 'Unknown')
                prev_crop = pred['result']['recommended_crop']
                prev_input = pred['input']
                history_text += f"\n{i}. Date: {timestamp}\n"
                history_text += f"   Crop: {prev_crop}\n"
                history_text += f"   NPK: N={prev_input['N']}, P={prev_input['P']}, K={prev_input['K']}\n"
                history_text += f"   pH: {prev_input['ph']}, Temp: {prev_input['temperature']}°C\n"
        
        prompt = f"""You are an expert agricultural consultant providing comprehensive crop recommendations.

CRITICAL INSTRUCTIONS:
- Be confident and provide definitive guidance
- Do NOT use markdown formatting (no **, __, *, # symbols)
- Write in plain text only with clear section breaks
- Do NOT use uncertain phrases
- Provide actionable, science-based recommendations

CURRENT RECOMMENDATION:
- Recommended Crop: {current_crop}
- Confidence: {confidence}%
- Soil NPK Values: N={current_conditions['N']}, P={current_conditions['P']}, K={current_conditions['K']}
- pH Level: {current_conditions['ph']}
- Temperature: {current_conditions['temperature']}°C
- Humidity: {current_conditions['humidity']}%
- Rainfall: {current_conditions['rainfall']}mm
{history_text}

Generate a comprehensive report with these sections:

1. EXECUTIVE SUMMARY (2-3 sentences)
2. SOIL HEALTH ANALYSIS
3. CROP RECOMMENDATION RATIONALE
4. COMPARISON WITH PREVIOUS RECOMMENDATIONS
5. ACTIONABLE STEPS (4-5 specific steps)
6. PROFESSIONAL ADVICE (best practices and timeline)

Use clear sections and bullet points. Write in plain text only."""

        response = model.generate_content(prompt)
        report_text = clean_gemini_response(response.text.strip())
        
        return {
            "success": True,
            "report_type": "crop_recommendation",
            "generated_at": datetime.utcnow().isoformat(),
            "prediction_summary": {
                "recommended_crop": current_crop,
                "confidence": confidence,
                "soil_conditions": current_conditions
            },
            "detailed_report": report_text,
            "history_count": len(previous_predictions) if previous_predictions else 0
        }
    
    except Exception as e:
        print(f"Error generating crop detailed report: {e}")
        return {
            "success": False,
            "message": f"Error generating report: {str(e)}",
            "report": None
        }


def generate_fertilizer_detailed_report(current_prediction: Dict, previous_predictions: List[Dict]) -> Dict:
    """
    Generate a comprehensive report for fertilizer recommendation with soil improvement analysis
    Clearly references the user's last prediction and builds comprehensive insights on top of it
    """
    if not model:
        return {
            "success": False,
            "message": "Gemini API not configured. Please set GEMINI_API_KEY.",
            "report": None
        }
    
    try:
        current_fertilizer = current_prediction['result']['recommended_fertilizer']
        current_input = current_prediction['input']
        npk = current_prediction['result']['npk_values']
        confidence = current_prediction['result'].get('confidence', 0)
        current_date = current_prediction.get('prediction_date', 'Current date')
        timeframe = current_prediction.get('timeframe', 'Not specified')
        
        # Build comprehensive history context for soil improvement analysis
        history_text = ""
        soil_changes = ""
        time_between_tests = ""
        last_prediction_summary = ""
        has_history = False
        
        if previous_predictions and len(previous_predictions) > 0:
            has_history = True
            
            # Build detailed last prediction summary
            last_pred = previous_predictions[0]
            last_date = last_pred.get('prediction_date', last_pred.get('timestamp', 'Unknown'))
            last_fert = last_pred['result']['recommended_fertilizer']
            last_npk = last_pred['result']['npk_values']
            last_input = last_pred['input']
            last_timeframe = last_pred.get('timeframe', 'N/A')
            
            last_prediction_summary = f"""
========================================
YOUR LAST PREDICTION (REFERENCE POINT)
========================================
Test Date: {last_date}
Expected Results Timeframe: {last_timeframe}
Recommended Fertilizer: {last_fert}
NPK Levels at That Time: N={last_npk['nitrogen']}, P={last_npk['phosphorous']}, K={last_npk['potassium']}
Soil Type: {last_input['soil_type']}
Crop Type: {last_input['crop_type']}
Temperature: {last_input['temperature']}°C
Humidity: {last_input['humidity']}%
Moisture: {last_input['moisture']}%
"""
            
            # Build full history table
            history_text = "\n\nCOMPLETE FERTILIZER APPLICATION HISTORY:\n"
            for i, pred in enumerate(previous_predictions[:5], 1):
                pred_date = pred.get('prediction_date', pred.get('timestamp', 'Unknown'))
                pred_timeframe = pred.get('timeframe', 'N/A')
                prev_fert = pred['result']['recommended_fertilizer']
                prev_npk = pred['result']['npk_values']
                prev_input = pred['input']
                history_text += f"\n{i}. Test Date: {pred_date} | Timeframe: {pred_timeframe}\n"
                history_text += f"   Fertilizer: {prev_fert}\n"
                history_text += f"   NPK: N={prev_npk['nitrogen']}, P={prev_npk['phosphorous']}, K={prev_npk['potassium']}\n"
                history_text += f"   Crop: {prev_input['crop_type']}, Soil: {prev_input['soil_type']}\n"
            
            # Calculate detailed NPK changes from last prediction
            prev_npk = previous_predictions[0]['result']['npk_values']
            prev_date = previous_predictions[0].get('prediction_date', 'Previous test')
            n_change = npk['nitrogen'] - prev_npk['nitrogen']
            p_change = npk['phosphorous'] - prev_npk['phosphorous']
            k_change = npk['potassium'] - prev_npk['potassium']
            
            # Calculate percentage changes
            n_pct = (n_change / prev_npk['nitrogen'] * 100) if prev_npk['nitrogen'] != 0 else 0
            p_pct = (p_change / prev_npk['phosphorous'] * 100) if prev_npk['phosphorous'] != 0 else 0
            k_pct = (k_change / prev_npk['potassium'] * 100) if prev_npk['potassium'] != 0 else 0
            
            time_between_tests = f"\nTime Period: From {prev_date} to {current_date}"
            soil_changes = f"""
========================================
SOIL CHANGES SINCE LAST PREDICTION
========================================
Reference Date: {prev_date}
Current Date: {current_date}

Nitrogen (N):
- Previous: {prev_npk['nitrogen']} | Current: {npk['nitrogen']}
- Change: {'+' if n_change > 0 else ''}{n_change:.2f} ({'+' if n_pct > 0 else ''}{n_pct:.1f}%)
- Status: {'✓ IMPROVED' if n_change > 0 else '⚠ DEPLETED' if n_change < 0 else '→ STABLE'}

Phosphorous (P):
- Previous: {prev_npk['phosphorous']} | Current: {npk['phosphorous']}
- Change: {'+' if p_change > 0 else ''}{p_change:.2f} ({'+' if p_pct > 0 else ''}{p_pct:.1f}%)
- Status: {'✓ IMPROVED' if p_change > 0 else '⚠ DEPLETED' if p_change < 0 else '→ STABLE'}

Potassium (K):
- Previous: {prev_npk['potassium']} | Current: {npk['potassium']}
- Change: {'+' if k_change > 0 else ''}{k_change:.2f} ({'+' if k_pct > 0 else ''}{k_pct:.1f}%)
- Status: {'✓ IMPROVED' if k_change > 0 else '⚠ DEPLETED' if k_change < 0 else '→ STABLE'}
"""
        
        prompt = f"""You are an expert soil scientist providing comprehensive fertilizer guidance with temporal tracking.

CRITICAL INSTRUCTIONS:
- EXPLICITLY reference the user's last prediction in your analysis
- Start the report by acknowledging "Based on your last soil test on [date]..."
- Compare current findings with previous prediction throughout the report
- Be confident and provide definitive recommendations
- Do NOT use markdown formatting (no **, __, *, # symbols)
- Write in plain text only with clear section breaks
- Do NOT use uncertain language
- Provide science-based soil management advice with clear progression tracking

{'=== FIRST TIME USER - NO PREVIOUS PREDICTIONS ===' if not has_history else last_prediction_summary}

CURRENT RECOMMENDATION:
========================================
Test Date: {current_date}
Expected Results Timeframe: {timeframe}
Recommended Fertilizer: {current_fertilizer}
Confidence: {confidence}%
Current NPK Levels: N={npk['nitrogen']}, P={npk['phosphorous']}, K={npk['potassium']}
Soil Type: {current_input['soil_type']}
Crop Type: {current_input['crop_type']}
Temperature: {current_input['temperature']}°C
Humidity: {current_input['humidity']}%
Moisture: {current_input['moisture']}%
{time_between_tests}
{soil_changes}
{history_text}

Generate a comprehensive report with these sections:

1. EXECUTIVE SUMMARY
   - {'Start with: "This is your first soil analysis with FarmWise..."' if not has_history else f'Start with: "Based on your last soil test on {previous_predictions[0].get("prediction_date", "your previous test")}, when you used {previous_predictions[0]["result"]["recommended_fertilizer"]}, here is your updated soil health report..."'}

2. COMPARISON WITH LAST PREDICTION
   - {'Not applicable - first time user' if not has_history else 'Detailed comparison of soil changes since last test'}

3. CURRENT SOIL HEALTH ASSESSMENT

4. WHY THIS FERTILIZER IS RECOMMENDED
   - {'Based on baseline soil analysis' if not has_history else 'Based on soil changes and crop requirements'}

5. APPLICATION GUIDELINES

6. EXPECTED IMPROVEMENTS

7. ACTIONABLE STEPS (5-6 specific, numbered steps)

8. PROFESSIONAL ADVICE & MONITORING

Write in plain text with clear sections and bullet points. Make it feel personalized and progressive."""

        response = model.generate_content(prompt)
        report_text = clean_gemini_response(response.text.strip())
        
        return {
            "success": True,
            "report_type": "fertilizer_recommendation",
            "generated_at": datetime.utcnow().isoformat(),
            "prediction_summary": {
                "recommended_fertilizer": current_fertilizer,
                "confidence": confidence,
                "npk_values": npk,
                "soil_type": current_input['soil_type'],
                "crop_type": current_input['crop_type'],
                "test_date": current_date,
                "has_previous_data": has_history
            },
            "detailed_report": report_text,
            "history_count": len(previous_predictions) if previous_predictions else 0
        }
    
    except Exception as e:
        print(f"Error generating fertilizer detailed report: {e}")
        return {
            "success": False,
            "message": f"Error generating report: {str(e)}",
            "report": None
        }


def generate_yield_detailed_report(current_prediction: Dict, previous_predictions: List[Dict]) -> Dict:
    """
    Generate a comprehensive report for yield prediction with historical comparison
    """
    if not model:
        return {
            "success": False,
            "message": "Gemini API not configured. Please set GEMINI_API_KEY.",
            "report": None
        }
    
    try:
        predicted_yield = current_prediction['result']['predicted_yield']
        current_input = current_prediction['input']
        current_date = current_prediction.get('prediction_date', 'Current date')
        timeframe = current_prediction.get('timeframe', 'Not specified')
        
        # Build history context
        history_text = ""
        yield_trend = ""
        time_analysis = ""
        if previous_predictions and len(previous_predictions) > 0:
            history_text = "\n\nPREVIOUS YIELD PREDICTIONS:\n"
            for i, pred in enumerate(previous_predictions[:5], 1):
                pred_date = pred.get('prediction_date', pred.get('timestamp', 'Unknown'))
                pred_timeframe = pred.get('timeframe', 'N/A')
                prev_yield = pred['result']['predicted_yield']
                prev_input = pred['input']
                history_text += f"\n{i}. Prediction Date: {pred_date} (Harvest Timeframe: {pred_timeframe})\n"
                history_text += f"   Predicted Yield: {prev_yield} t/ha\n"
                history_text += f"   Crop: {prev_input['crop']}, Season: {prev_input['season']}\n"
                history_text += f"   Fertilizer: {prev_input['fertilizer']} kg/ha, Pesticide: {prev_input['pesticide']} kg/ha\n"
            
            # Calculate yield change
            prev_pred = previous_predictions[0]
            prev_yield = prev_pred['result']['predicted_yield']
            prev_date = prev_pred.get('prediction_date', 'Previous prediction')
            yield_change = predicted_yield - prev_yield
            yield_change_pct = (yield_change / prev_yield * 100) if prev_yield > 0 else 0
            
            time_analysis = f"\nTime Between Predictions: {prev_date} to {current_date}"
            yield_trend = f"\n\nYIELD TREND ANALYSIS:\n"
            yield_trend += f"- Previous Prediction ({prev_date}): {prev_yield} t/ha\n"
            yield_trend += f"- Current Prediction ({current_date}): {predicted_yield} t/ha\n"
            yield_trend += f"- Change: {'+' if yield_change > 0 else ''}{yield_change:.2f} t/ha ({'+' if yield_change_pct > 0 else ''}{yield_change_pct:.1f}%)\n"
            yield_trend += f"- Trend: {'Improving ✓' if yield_change > 0 else 'Declining ⚠' if yield_change < 0 else 'Stable →'}\n"
        
        prompt = f"""You are an expert agricultural economist providing comprehensive yield predictions.

CRITICAL INSTRUCTIONS:
- Be confident and provide definitive predictions
- Do NOT use markdown formatting (no **, __, *, # symbols)
- Write in plain text only with clear section breaks
- Do NOT use uncertain language
- Provide actionable, data-driven recommendations

CURRENT PREDICTION:
- Prediction Date: {current_date}
- Expected Harvest Timeframe: {timeframe}
- Predicted Yield: {predicted_yield} tonnes per hectare
- Crop: {current_input['crop']}
- Season: {current_input['season']}
- State: {current_input['state']}
- Cultivation Area: {current_input['area']} hectares
- Annual Rainfall: {current_input['annual_rainfall']} mm
- Fertilizer Usage: {current_input['fertilizer']} kg/ha
- Pesticide Usage: {current_input['pesticide']} kg/ha
{time_analysis}
{yield_trend}
{history_text}

Generate a comprehensive report with these sections:

1. EXECUTIVE SUMMARY
2. YIELD PREDICTION ANALYSIS
3. COMPARISON WITH PREVIOUS PREDICTIONS
4. FACTORS INFLUENCING YIELD
5. OPTIMIZATION OPPORTUNITIES
6. ACTIONABLE STEPS (4-5 specific steps)
7. PROFESSIONAL ADVICE
8. FINANCIAL PROJECTION

Write in plain text with clear sections and bullet points."""

        response = model.generate_content(prompt)
        report_text = clean_gemini_response(response.text.strip())
        
        return {
            "success": True,
            "report_type": "yield_prediction",
            "generated_at": datetime.utcnow().isoformat(),
            "prediction_summary": {
                "predicted_yield": predicted_yield,
                "crop": current_input['crop'],
                "season": current_input['season'],
                "area": current_input['area']
            },
            "detailed_report": report_text,
            "history_count": len(previous_predictions) if previous_predictions else 0
        }
    
    except Exception as e:
        print(f"Error generating yield detailed report: {e}")
        return {
            "success": False,
            "message": f"Error generating report: {str(e)}",
            "report": None
        }


def generate_disease_notification(current_prediction: Dict, previous_predictions: List[Dict]) -> str:
    """
    Generate a brief notification message for disease detection with progress tracking
    """
    if not model:
        return "Disease detection completed. Enable Gemini API for intelligent insights."
    
    try:
        # Extract current prediction data
        current_result = current_prediction['result']
        plant = current_result['plant']
        disease = current_result['disease']
        confidence = current_result['confidence']
        is_healthy = current_result['is_healthy']
        current_date = current_prediction.get('prediction_date', 'today')
        
        # Build history context with dates
        history_context = ""
        if previous_predictions and len(previous_predictions) > 0:
            prev_pred = previous_predictions[0]
            prev_result = prev_pred['result']
            prev_date = prev_pred.get('prediction_date', 'previously')
            prev_disease = prev_result['disease']
            prev_is_healthy = prev_result['is_healthy']
            
            history_context = f"""
Previous Detection ({prev_date}): {prev_result['plant']} - {prev_disease}
Previous Health Status: {'Healthy' if prev_is_healthy else 'Diseased'}
"""
        
        prompt = f"""You are an expert plant pathologist providing confident disease assessments.

CRITICAL INSTRUCTIONS:
- Be confident and provide definitive assessments
- Do NOT use markdown formatting (no **, __, *, # symbols)
- Write in plain text only
- Do NOT use uncertain language
- Acknowledge progress or deterioration compared to previous detections

Current Detection ({current_date}):
- Plant: {plant}
- Disease: {disease}
- Health Status: {'Healthy' if is_healthy else 'Diseased'}
- Confidence: {confidence}%
{history_context}

Generate a brief, confident notification (2-3 sentences) with actionable advice."""

        response = model.generate_content(prompt)
        return clean_gemini_response(response.text.strip())
    except Exception as e:
        print(f"Error generating disease notification: {e}")
        return f"✓ Detection: {disease}. Confidence: {confidence}%. Detailed analysis available."


def generate_disease_detailed_report(current_prediction: Dict, previous_predictions: List[Dict]) -> Dict:
    """
    Generate a comprehensive report for disease detection with progress tracking over time
    """
    if not model:
        return {
            "success": False,
            "message": "Gemini API not configured. Please set GEMINI_API_KEY.",
            "report": None
        }
    
    try:
        current_result = current_prediction['result']
        plant = current_result['plant']
        disease = current_result['disease']
        confidence = current_result['confidence']
        is_healthy = current_result['is_healthy']
        severity = current_result['severity']
        top_predictions = current_result['top_predictions']
        recommendations = current_result['recommendations']
        current_date = current_prediction.get('prediction_date', 'Current date')
        timeframe = current_prediction.get('timeframe', 'Not specified')
        
        # Build comprehensive history with dates
        history_text = ""
        progress_analysis = ""
        if previous_predictions and len(previous_predictions) > 0:
            history_text = "\n\nPREVIOUS DISEASE DETECTIONS:\n"
            for i, pred in enumerate(previous_predictions[:5], 1):
                pred_result = pred['result']
                pred_date = pred.get('prediction_date', 'Date unknown')
                pred_timeframe = pred.get('timeframe', 'N/A')
                history_text += f"\n{i}. Detection Date: {pred_date} (Timeframe: {pred_timeframe})\n"
                history_text += f"   Plant: {pred_result['plant']}\n"
                history_text += f"   Disease: {pred_result['disease']}\n"
                history_text += f"   Health Status: {'Healthy' if pred_result['is_healthy'] else 'Diseased'}\n"
                history_text += f"   Confidence: {pred_result['confidence']}%\n"
                history_text += f"   Severity: {pred_result['severity']}\n"
            
            # Analyze disease progression
            prev_result = previous_predictions[0]['result']
            prev_date = previous_predictions[0].get('prediction_date', 'Previous date')
            
            if prev_result['is_healthy'] and not is_healthy:
                progress_analysis = f"\n\nDISEASE PROGRESSION:\n⚠ ALERT: Plant was healthy on {prev_date} but now shows {disease}. Early stage disease detected."
            elif not prev_result['is_healthy'] and is_healthy:
                progress_analysis = f"\n\nDISEASE PROGRESSION:\n✓ RECOVERY: Plant was affected by {prev_result['disease']} on {prev_date}. Now showing healthy status - treatment successful!"
            elif not prev_result['is_healthy'] and not is_healthy:
                if prev_result['disease'] == disease:
                    progress_analysis = f"\n\nDISEASE PROGRESSION:\n→ ONGOING: Same disease ({disease}) detected on {prev_date} and {current_date}. Continue treatment."
                else:
                    progress_analysis = f"\n\nDISEASE PROGRESSION:\n⚠ CHANGED: Previous disease was {prev_result['disease']} ({prev_date}). Now showing {disease} ({current_date})."
        
        prompt = f"""You are an expert plant pathologist providing comprehensive disease assessments.

CRITICAL INSTRUCTIONS:
- Be confident and provide definitive assessments
- Do NOT use markdown formatting (no **, __, *, # symbols)
- Write in plain text only with clear section breaks
- Do NOT use uncertain language
- Acknowledge improvements or provide urgent guidance based on progression

CURRENT DETECTION:
- Detection Date: {current_date}
- Expected Timeframe: {timeframe}
- Plant: {plant}
- Disease: {disease}
- Health Status: {'Healthy' if is_healthy else 'Diseased'}
- Confidence: {confidence}%
- Severity: {severity}

TOP PREDICTIONS:
{chr(10).join([f"  {i+1}. {p['plant']} - {p['disease']} ({p['confidence']}%)" for i, p in enumerate(top_predictions)])}

CURRENT RECOMMENDATIONS:
Treatment: {recommendations.get('treatment', 'N/A')}
Prevention: {', '.join(recommendations.get('prevention', []))}
Pesticides: {', '.join(recommendations.get('pesticides', []))}
{progress_analysis}
{history_text}

Generate a comprehensive report with these sections:

1. EXECUTIVE SUMMARY
2. DISEASE PROGRESSION ANALYSIS (compare with previous detections)
3. CURRENT DISEASE ASSESSMENT
4. TREATMENT RECOMMENDATIONS
5. PREVENTION STRATEGIES
6. ACTIONABLE STEPS (4-6 prioritized steps)
7. PROFESSIONAL ADVICE

Write in plain text with clear sections. If recovering, congratulate. If worsening, provide urgent guidance."""

        response = model.generate_content(prompt)
        report_text = clean_gemini_response(response.text.strip())
        
        return {
            "success": True,
            "report_type": "disease_detection",
            "generated_at": datetime.utcnow().isoformat(),
            "prediction_summary": {
                "plant": plant,
                "disease": disease,
                "is_healthy": is_healthy,
                "confidence": confidence,
                "severity": severity,
                "detection_date": current_date
            },
            "detailed_report": report_text,
            "history_count": len(previous_predictions) if previous_predictions else 0
        }
    
    except Exception as e:
        print(f"Error generating disease detailed report: {e}")
        return {
            "success": False,
            "message": f"Error generating report: {str(e)}",
            "report": None
        }


# ==================== EMAIL GENERATION FUNCTIONS ====================

def generate_crop_email_content(current_prediction: Dict, previous_predictions: List[Dict], farmer_name: str = "Farmer") -> str:
    """
    Generate email subject and body for crop recommendation in clean, readable format
    """
    if not model:
        return f'{{"subject": "Crop Recommendation Report", "body": "We have analyzed your soil and prepared your crop recommendation report."}}'
    
    try:
        current_crop = current_prediction['result']['recommended_crop']
        current_conditions = current_prediction['input']
        confidence = current_prediction['result'].get('confidence', 0)
        
        history_summary = ""
        if previous_predictions and len(previous_predictions) > 0:
            prev_crop = previous_predictions[0]['result']['recommended_crop']
            if prev_crop != current_crop:
                history_summary = f"Note: This is different from your previous recommendation of {prev_crop}. "
            else:
                history_summary = f"This matches your previous recommendation of {prev_crop}. "
        
        prompt = f"""You are a friendly agricultural advisor writing a clear, easy-to-read email.

FARMER: {farmer_name}
RECOMMENDED CROP: {current_crop}
CONFIDENCE: {confidence}%
SOIL NUTRIENTS: Nitrogen={current_conditions['N']}, Phosphorus={current_conditions['P']}, Potassium={current_conditions['K']}
SOIL pH: {current_conditions['ph']}
TEMPERATURE: {current_conditions['temperature']}°C
HUMIDITY: {current_conditions['humidity']}%
RAINFALL: {current_conditions['rainfall']}mm
{history_summary}

CRITICAL FORMATTING RULES:
1. Return ONLY valid JSON with "subject" and "body" fields
2. NO markdown (no **, __, *, #, etc.)
3. Use plain text only
4. Separate paragraphs with double line breaks (\\n\\n)
5. Use simple dashes (-) for bullet points
6. Use numbers (1., 2., 3.) for steps
7. Write in a warm, conversational tone
8. Keep it simple and easy to understand

Generate JSON:
{{
  "subject": "Your Crop Recommendation: {current_crop}",
  "body": "Dear {farmer_name},\\n\\nBased on your soil analysis, we recommend growing {current_crop} on your farm. Our AI model is {confidence}% confident in this recommendation.\\n\\n[2-3 paragraphs explaining why this crop suits the soil conditions, in simple language]\\n\\nYour Soil Conditions:\\n- Nitrogen: {current_conditions['N']} (status and meaning)\\n- Phosphorus: {current_conditions['P']} (status and meaning)\\n- Potassium: {current_conditions['K']} (status and meaning)\\n- pH Level: {current_conditions['ph']} (ideal or needs adjustment)\\n\\nNext Steps:\\n1. [First actionable step]\\n2. [Second actionable step]\\n3. [Third actionable step]\\n\\n{history_summary if history_summary else ''}We're here to help you succeed. If you have any questions, please check your FarmWise dashboard for detailed recommendations.\\n\\nBest regards,\\nFarmWise AI Team"
}}

Make it feel personal and helpful. Use short sentences."""

        response = model.generate_content(prompt)
        text = response.text.strip()
        text = re.sub(r'```json\s*', '', text)
        text = re.sub(r'```\s*', '', text)
        text = clean_gemini_response(text)
        return text
    except Exception as e:
        print(f"Error generating crop email content: {e}")
        nitrogen = current_conditions.get('N', 'N/A')
        phosphorus = current_conditions.get('P', 'N/A')
        potassium = current_conditions.get('K', 'N/A')
        ph_value = current_conditions.get('ph', 'N/A')
        return f'{{"subject": "Crop Recommendation: {current_crop}", "body": "Dear {farmer_name},\\n\\nBased on your soil analysis, we recommend {current_crop} for your farm.\\n\\nConfidence level: {confidence}%\\n\\nYour soil has Nitrogen: {nitrogen}, Phosphorus: {phosphorus}, Potassium: {potassium}, and pH: {ph_value}.\\n\\nThese conditions are well-suited for {current_crop} cultivation.\\n\\nCheck your dashboard for detailed recommendations.\\n\\nBest regards,\\nFarmWise AI Team"}}'


def generate_fertilizer_email_content(current_prediction: Dict, previous_predictions: List[Dict], farmer_name: str = "Farmer") -> str:
    """
    Generate email subject and body for fertilizer recommendation in clean, readable format
    """
    if not model:
        return f'{{"subject": "Fertilizer Recommendation Report", "body": "We have analyzed your soil and prepared your fertilizer recommendation."}}'
    
    try:
        current_fertilizer = current_prediction['result']['recommended_fertilizer']
        current_input = current_prediction['input']
        npk = current_prediction['result']['npk_values']
        confidence = current_prediction['result'].get('confidence', 0)
        
        history_context = ""
        if previous_predictions and len(previous_predictions) > 0:
            prev_npk = previous_predictions[0]['result']['npk_values']
            prev_fertilizer = previous_predictions[0]['result']['recommended_fertilizer']
            n_change = npk['nitrogen'] - prev_npk['nitrogen']
            p_change = npk['phosphorous'] - prev_npk['phosphorous']
            k_change = npk['potassium'] - prev_npk['potassium']
            
            changes = []
            if abs(n_change) > 0.5:
                changes.append(f"Nitrogen {'increased' if n_change > 0 else 'decreased'} by {abs(n_change):.1f}")
            if abs(p_change) > 0.5:
                changes.append(f"Phosphorus {'increased' if p_change > 0 else 'decreased'} by {abs(p_change):.1f}")
            if abs(k_change) > 0.5:
                changes.append(f"Potassium {'increased' if k_change > 0 else 'decreased'} by {abs(k_change):.1f}")
            
            if changes:
                history_context = f"Since your last test: {', '.join(changes)}. "
            
            if prev_fertilizer != current_fertilizer:
                history_context += f"Note: We're now recommending {current_fertilizer} instead of {prev_fertilizer}. "
        
        prompt = f"""You are a friendly soil scientist writing a clear email to a farmer.

FARMER: {farmer_name}
RECOMMENDED FERTILIZER: {current_fertilizer}
CONFIDENCE: {confidence}%
CURRENT NUTRIENT LEVELS:
- Nitrogen: {npk['nitrogen']}
- Phosphorus: {npk['phosphorous']}
- Potassium: {npk['potassium']}
SOIL TYPE: {current_input['soil_type']}
CROP: {current_input['crop_type']}
{history_context}

CRITICAL FORMATTING RULES:
1. Return ONLY valid JSON with "subject" and "body"
2. NO markdown (no **, __, *, #, etc.)
3. Use plain text only
4. Separate paragraphs with \\n\\n
5. Use dashes (-) for bullet points
6. Use numbers for steps
7. Write warmly and clearly
8. Explain in simple terms

Generate JSON:
{{
  "subject": "Fertilizer Recommendation: {current_fertilizer} for Your {current_input['crop_type']}",
  "body": "Dear {farmer_name},\\n\\nBased on your soil test results, we recommend using {current_fertilizer} fertilizer for your {current_input['crop_type']} crop. Our analysis shows a {confidence}% confidence in this recommendation.\\n\\n[2 paragraphs explaining the current soil nutrient status and why this fertilizer is perfect for the situation, in simple language]\\n\\n{history_context if history_context else ''}Your Current Soil Nutrients:\\n- Nitrogen (N): {npk['nitrogen']} - [status: low/adequate/high and what it means]\\n- Phosphorus (P): {npk['phosphorous']} - [status and meaning]\\n- Potassium (K): {npk['potassium']} - [status and meaning]\\n\\nApplication Guidelines:\\n1. [How much to apply]\\n2. [When to apply]\\n3. [How to apply for best results]\\n\\n[1-2 sentences about expected improvements and timeline]\\n\\nWe're here to help your crops thrive. Check your dashboard for more detailed guidance.\\n\\nBest regards,\\nFarmWise AI Team"
}}

Use everyday language. Make it helpful and encouraging."""

        response = model.generate_content(prompt)
        text = response.text.strip()
        text = re.sub(r'```json\s*', '', text)
        text = re.sub(r'```\s*', '', text)
        text = clean_gemini_response(text)
        return text
    except Exception as e:
        print(f"Error generating fertilizer email content: {e}")
        crop_type = current_input.get('crop_type', 'your crops')
        nitrogen = npk.get('nitrogen', 'N/A')
        phosphorous = npk.get('phosphorous', 'N/A')
        potassium = npk.get('potassium', 'N/A')
        return f'{{"subject": "Fertilizer Recommendation: {current_fertilizer}", "body": "Dear {farmer_name},\\n\\nBased on your soil test, we recommend {current_fertilizer} fertilizer for your {crop_type}.\\n\\nYour soil nutrient levels:\\n- Nitrogen: {nitrogen}\\n- Phosphorus: {phosphorous}\\n- Potassium: {potassium}\\n\\n{history_context if history_context else ""}This fertilizer will help balance your soil nutrients for optimal crop growth.\\n\\nCheck your dashboard for application guidelines.\\n\\nBest regards,\\nFarmWise AI Team"}}'


def generate_yield_email_content(current_prediction: Dict, previous_predictions: List[Dict], farmer_name: str = "Farmer") -> str:
    """
    Generate email subject and body for yield prediction in clean, readable format
    """
    if not model:
        return f'{{"subject": "Yield Prediction Report", "body": "Dear {farmer_name},\\n\\nYour yield prediction is ready."}}'
    
    try:
        predicted_yield = current_prediction['result']['predicted_yield']
        current_input = current_prediction['input']
        crop = current_input['crop']
        
        yield_trend = ""
        trend_status = ""
        if previous_predictions and len(previous_predictions) > 0:
            prev_yield = previous_predictions[0]['result']['predicted_yield']
            yield_change = predicted_yield - prev_yield
            yield_change_pct = (yield_change / prev_yield * 100) if prev_yield > 0 else 0
            
            if abs(yield_change_pct) > 5:
                trend_status = "increasing" if yield_change > 0 else "decreasing"
                yield_trend = f"This is {abs(yield_change_pct):.1f}% {'higher' if yield_change > 0 else 'lower'} than your previous prediction of {prev_yield} t/ha. "
            else:
                trend_status = "stable"
                yield_trend = f"This is similar to your previous prediction of {prev_yield} t/ha. "
        
        prompt = f"""You are a friendly agricultural economist writing a clear email to a farmer.

FARMER: {farmer_name}
PREDICTED YIELD: {predicted_yield} tonnes per hectare
CROP: {crop}
SEASON: {current_input['season']}
STATE: {current_input['state']}
AREA: {current_input['area']} hectares
RAINFALL: {current_input['annual_rainfall']}mm
FERTILIZER USAGE: {current_input['fertilizer']} kg/ha
PESTICIDE USAGE: {current_input['pesticide']} kg/ha
{yield_trend}

CRITICAL FORMATTING RULES:
1. Return ONLY valid JSON with "subject" and "body"
2. NO markdown (no **, __, *, #, etc.)
3. Use plain text only
4. Separate paragraphs with \\n\\n
5. Use dashes (-) for bullet points
6. Use numbers for steps
7. Write in a warm, encouraging tone
8. Keep language simple and practical

Generate JSON:
{{
  "subject": "Yield Forecast: {predicted_yield} Tonnes/Hectare for Your {crop}",
  "body": "Dear {farmer_name},\\n\\nGreat news! Based on our AI analysis, we predict your {crop} yield will be {predicted_yield} tonnes per hectare this season.\\n\\n{yield_trend if yield_trend else ''}[2 paragraphs explaining what this yield means, factors affecting it, and whether it's good/average/excellent, in simple terms]\\n\\nKey Factors in This Forecast:\\n- Growing area: {current_input['area']} hectares\\n- Expected rainfall: {current_input['annual_rainfall']}mm\\n- Fertilizer application: {current_input['fertilizer']} kg/ha\\n- Pesticide application: {current_input['pesticide']} kg/ha\\n- Season: {current_input['season']}\\n\\nWays to Optimize Your Yield:\\n1. [Practical tip #1]\\n2. [Practical tip #2]\\n3. [Practical tip #3]\\n\\n[1-2 sentences about revenue potential or market outlook, if applicable]\\n\\nWe're committed to helping you achieve the best results. Visit your dashboard for detailed recommendations.\\n\\nBest regards,\\nFarmWise AI Team"
}}

Make it feel optimistic and practical."""

        response = model.generate_content(prompt)
        text = response.text.strip()
        text = re.sub(r'```json\s*', '', text)
        text = re.sub(r'```\s*', '', text)
        text = clean_gemini_response(text)
        return text
    except Exception as e:
        print(f"Error generating yield email content: {e}")
        area = current_input.get('area', 'N/A')
        season = current_input.get('season', 'N/A')
        return f'{{"subject": "Yield Prediction: {predicted_yield} t/ha for {crop}", "body": "Dear {farmer_name},\\n\\nYour {crop} yield prediction is ready.\\n\\nPredicted yield: {predicted_yield} tonnes per hectare\\nGrowing area: {area} hectares\\nSeason: {season}\\n\\n{yield_trend if yield_trend else ""}This prediction is based on your current cultivation practices and expected weather conditions.\\n\\nCheck your dashboard for optimization tips.\\n\\nBest regards,\\nFarmWise AI Team"}}'


def generate_disease_email_content(current_prediction: Dict, previous_predictions: List[Dict], farmer_name: str = "Farmer") -> str:
    """
    Generate email subject and body for disease detection in clean, readable format
    """
    if not model:
        return f'{{"subject": "Disease Detection Report", "body": "Dear {farmer_name},\\n\\nYour disease detection report is ready."}}'
    
    try:
        current_result = current_prediction['result']
        plant = current_result['plant']
        disease = current_result['disease']
        confidence = current_result['confidence']
        is_healthy = current_result['is_healthy']
        severity = current_result['severity']
        recommendations = current_result.get('recommendations', {})
        
        progress_note = ""
        if previous_predictions and len(previous_predictions) > 0:
            prev_result = previous_predictions[0]['result']
            prev_is_healthy = prev_result['is_healthy']
            if prev_is_healthy and not is_healthy:
                progress_note = "Alert: New disease detected since your last check. "
            elif not prev_is_healthy and is_healthy:
                progress_note = "Excellent news: Your plant has recovered from the previous disease! "
            elif not prev_is_healthy and not is_healthy:
                progress_note = "Update on your plant's disease status. "
        
        treatment = recommendations.get('treatment', '')
        pesticides = recommendations.get('pesticides', [])
        prevention = recommendations.get('prevention', [])
        
        prompt = f"""You are a friendly agricultural advisor writing a clear, easy-to-read email to a farmer.

FARMER: {farmer_name}
PLANT: {plant}
DISEASE: {disease}
HEALTH STATUS: {'Healthy' if is_healthy else 'Diseased'}
CONFIDENCE: {confidence}%
SEVERITY: {severity}
{progress_note}

TREATMENT ADVICE: {treatment if treatment else 'See recommendations below'}
PESTICIDES: {', '.join(pesticides[:3]) if pesticides else 'None specified'}
PREVENTION TIPS: {', '.join(prevention[:3]) if prevention else 'None specified'}

CRITICAL FORMATTING RULES:
1. Return ONLY valid JSON with "subject" and "body" fields
2. NO markdown formatting (**, __, *, #, etc.)
3. Use plain text only
4. Use blank lines (\\n\\n) to separate paragraphs
5. Use bullet points with simple dashes (-)
6. Write in a warm, conversational tone
7. Keep language simple and jargon-free
8. Make the email easy to scan

Generate JSON like this:

{{
  "subject": "{plant} Alert: {disease} Detected - Action Needed",
  "body": "Dear {farmer_name},\\n\\nOur analysis indicates that your {plant.lower()} {'is healthy' if is_healthy else f'is affected by {disease}'}. The detection confidence is {confidence}%, with a {severity.lower()} severity level.\\n\\n[2-3 paragraphs explaining what this disease means in simple terms, how it affects the plant, and why it matters]\\n\\n[Treatment section with clear, numbered steps]\\n\\n[Prevention tips in bullet points with dashes]\\n\\n[Closing with encouragement and offer to help]\\n\\nBest regards,\\nFarmWise AI Team"
}}

Make it feel like a helpful friend giving advice, not a technical report. Use short sentences and clear explanations."""

        response = model.generate_content(prompt)
        text = response.text.strip()
        # Remove markdown code blocks
        text = re.sub(r'```json\s*', '', text)
        text = re.sub(r'```\s*', '', text)
        # Clean any remaining markdown
        text = clean_gemini_response(text)
        return text
    except Exception as e:
        print(f"Error generating disease email content: {e}")
        status = "healthy" if is_healthy else f"affected by {disease}"
        return f'{{"subject": "{plant} Health Alert: {disease}", "body": "Dear {farmer_name},\\n\\nYour {plant.lower()} plant has been analyzed. Status: {status}. Detection confidence: {confidence}%.\\n\\nSeverity level: {severity}\\n\\nPlease check your dashboard for detailed recommendations and treatment options.\\n\\nBest regards,\\nFarmWise AI Team"}}'
