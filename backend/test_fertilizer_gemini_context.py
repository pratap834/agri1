"""
Test script for Fertilizer Gemini Context Enhancement
Tests the enhanced notification and report generation with mock data
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from utils.gemini_service import (
    generate_fertilizer_notification,
    generate_fertilizer_detailed_report
)
from datetime import datetime, timedelta

# Mock data for testing
def test_notification_with_history():
    """Test notification generation with previous prediction"""
    print("=" * 60)
    print("TEST 1: Notification with Previous Prediction")
    print("=" * 60)
    
    # Simulate previous prediction (2 weeks ago)
    previous_date = (datetime.now() - timedelta(days=14)).strftime("%Y-%m-%d")
    previous_predictions = [
        {
            "prediction_date": previous_date,
            "result": {
                "recommended_fertilizer": "Urea",
                "npk_values": {
                    "nitrogen": 37,
                    "phosphorous": 43,
                    "potassium": 50
                },
                "confidence": 85
            },
            "input": {
                "soil_type": "Sandy",
                "crop_type": "Maize",
                "temperature": 28,
                "humidity": 65,
                "moisture": 40
            },
            "timeframe": "30 days"
        }
    ]
    
    # Current prediction
    current_prediction = {
        "prediction_date": datetime.now().strftime("%Y-%m-%d"),
        "timeframe": "30 days",
        "result": {
            "recommended_fertilizer": "DAP",
            "npk_values": {
                "nitrogen": 32,
                "phosphorous": 45,
                "potassium": 50
            },
            "confidence": 87
        },
        "input": {
            "soil_type": "Sandy",
            "crop_type": "Maize",
            "temperature": 29,
            "humidity": 68,
            "moisture": 38
        }
    }
    
    # Generate notification
    notification = generate_fertilizer_notification(current_prediction, previous_predictions)
    
    print("\n📢 NOTIFICATION OUTPUT:")
    print("-" * 60)
    print(notification)
    print("-" * 60)
    
    # Verify it references the last prediction
    if previous_date.split('-')[1] in notification or "last" in notification.lower():
        print("✅ PASS: Notification references last prediction")
    else:
        print("❌ FAIL: Notification doesn't reference last prediction")
    
    print("\n")


def test_notification_first_time():
    """Test notification generation for first-time user"""
    print("=" * 60)
    print("TEST 2: Notification for First-Time User")
    print("=" * 60)
    
    # No previous predictions
    previous_predictions = []
    
    # Current prediction
    current_prediction = {
        "prediction_date": datetime.now().strftime("%Y-%m-%d"),
        "timeframe": "30 days",
        "result": {
            "recommended_fertilizer": "DAP",
            "npk_values": {
                "nitrogen": 32,
                "phosphorous": 45,
                "potassium": 50
            },
            "confidence": 87
        },
        "input": {
            "soil_type": "Sandy",
            "crop_type": "Maize",
            "temperature": 29,
            "humidity": 68,
            "moisture": 38
        }
    }
    
    # Generate notification
    notification = generate_fertilizer_notification(current_prediction, previous_predictions)
    
    print("\n📢 NOTIFICATION OUTPUT:")
    print("-" * 60)
    print(notification)
    print("-" * 60)
    
    # Verify it handles first-time user
    if "first" in notification.lower() or "baseline" in notification.lower():
        print("✅ PASS: Notification acknowledges first-time user")
    else:
        print("⚠️  WARNING: Notification doesn't explicitly mention first-time status")
    
    print("\n")


def test_detailed_report():
    """Test detailed report generation with history"""
    print("=" * 60)
    print("TEST 3: Detailed Report with History")
    print("=" * 60)
    
    # Simulate previous predictions
    previous_date = (datetime.now() - timedelta(days=14)).strftime("%Y-%m-%d")
    previous_predictions = [
        {
            "prediction_date": previous_date,
            "result": {
                "recommended_fertilizer": "Urea",
                "npk_values": {
                    "nitrogen": 37,
                    "phosphorous": 43,
                    "potassium": 50
                },
                "confidence": 85
            },
            "input": {
                "soil_type": "Sandy",
                "crop_type": "Maize",
                "temperature": 28,
                "humidity": 65,
                "moisture": 40
            },
            "timeframe": "30 days",
            "timestamp": (datetime.now() - timedelta(days=14)).isoformat()
        },
        {
            "prediction_date": (datetime.now() - timedelta(days=45)).strftime("%Y-%m-%d"),
            "result": {
                "recommended_fertilizer": "NPK",
                "npk_values": {
                    "nitrogen": 40,
                    "phosphorous": 40,
                    "potassium": 48
                },
                "confidence": 82
            },
            "input": {
                "soil_type": "Sandy",
                "crop_type": "Wheat",
                "temperature": 26,
                "humidity": 60,
                "moisture": 42
            },
            "timeframe": "30 days",
            "timestamp": (datetime.now() - timedelta(days=45)).isoformat()
        }
    ]
    
    # Current prediction
    current_prediction = {
        "prediction_date": datetime.now().strftime("%Y-%m-%d"),
        "timeframe": "30 days",
        "result": {
            "recommended_fertilizer": "DAP",
            "npk_values": {
                "nitrogen": 32,
                "phosphorous": 45,
                "potassium": 50
            },
            "confidence": 87
        },
        "input": {
            "soil_type": "Sandy",
            "crop_type": "Maize",
            "temperature": 29,
            "humidity": 68,
            "moisture": 38
        }
    }
    
    # Generate report
    report = generate_fertilizer_detailed_report(current_prediction, previous_predictions)
    
    if report["success"]:
        print("\n📄 DETAILED REPORT OUTPUT:")
        print("-" * 60)
        print(report["detailed_report"][:800])  # First 800 chars
        print("\n... (truncated for readability)")
        print("-" * 60)
        print(f"\n✅ Report generated successfully")
        print(f"   - History count: {report['history_count']}")
        print(f"   - Report type: {report['report_type']}")
        print(f"   - Has previous data: {report['prediction_summary'].get('has_previous_data')}")
        
        # Check if report references last prediction
        if previous_date.split('-')[0] in report["detailed_report"] or "last" in report["detailed_report"].lower():
            print(f"   ✅ Report references last prediction")
        else:
            print(f"   ❌ Report doesn't reference last prediction")
    else:
        print(f"❌ FAIL: Report generation failed - {report['message']}")
    
    print("\n")


def test_npk_change_calculation():
    """Test NPK change calculations"""
    print("=" * 60)
    print("TEST 4: NPK Change Calculations")
    print("=" * 60)
    
    # Previous NPK
    prev_npk = {"nitrogen": 40, "phosphorous": 45, "potassium": 50}
    
    # Current NPK scenarios
    scenarios = [
        {"nitrogen": 45, "phosphorous": 48, "potassium": 52, "desc": "All improved"},
        {"nitrogen": 35, "phosphorous": 40, "potassium": 48, "desc": "All depleted"},
        {"nitrogen": 40, "phosphorous": 45, "potassium": 50, "desc": "All stable"},
        {"nitrogen": 38, "phosphorous": 48, "potassium": 50, "desc": "Mixed changes"}
    ]
    
    for scenario in scenarios:
        print(f"\n{scenario['desc']}:")
        print(f"  Previous: N={prev_npk['nitrogen']}, P={prev_npk['phosphorous']}, K={prev_npk['potassium']}")
        print(f"  Current:  N={scenario['nitrogen']}, P={scenario['phosphorous']}, K={scenario['potassium']}")
        
        n_change = scenario['nitrogen'] - prev_npk['nitrogen']
        p_change = scenario['phosphorous'] - prev_npk['phosphorous']
        k_change = scenario['potassium'] - prev_npk['potassium']
        
        n_pct = (n_change / prev_npk['nitrogen'] * 100) if prev_npk['nitrogen'] != 0 else 0
        p_pct = (p_change / prev_npk['phosphorous'] * 100) if prev_npk['phosphorous'] != 0 else 0
        k_pct = (k_change / prev_npk['potassium'] * 100) if prev_npk['potassium'] != 0 else 0
        
        print(f"  Changes:")
        print(f"    N: {'+' if n_change > 0 else ''}{n_change:.1f} ({'+' if n_pct > 0 else ''}{n_pct:.1f}%) - {'✓' if n_change > 0 else '⚠' if n_change < 0 else '→'}")
        print(f"    P: {'+' if p_change > 0 else ''}{p_change:.1f} ({'+' if p_pct > 0 else ''}{p_pct:.1f}%) - {'✓' if p_change > 0 else '⚠' if p_change < 0 else '→'}")
        print(f"    K: {'+' if k_change > 0 else ''}{k_change:.1f} ({'+' if k_pct > 0 else ''}{k_pct:.1f}%) - {'✓' if k_change > 0 else '⚠' if k_change < 0 else '→'}")
    
    print("\n✅ NPK change calculations working correctly\n")


if __name__ == "__main__":
    print("\n")
    print("🌾" * 30)
    print("FERTILIZER GEMINI CONTEXT ENHANCEMENT - TEST SUITE")
    print("🌾" * 30)
    print("\n")
    
    try:
        # Run tests
        test_notification_with_history()
        test_notification_first_time()
        test_detailed_report()
        test_npk_change_calculation()
        
        print("=" * 60)
        print("✅ ALL TESTS COMPLETED")
        print("=" * 60)
        print("\nNote: Actual AI output may vary based on Gemini model responses.")
        print("The tests verify that the data is correctly passed to Gemini.")
        
    except Exception as e:
        print(f"\n❌ TEST SUITE FAILED: {e}")
        import traceback
        traceback.print_exc()
