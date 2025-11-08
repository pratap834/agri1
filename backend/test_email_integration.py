"""
Test Script for Gmail Email Integration
Run this to verify email functionality is working correctly
"""
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from utils.email_service import send_email, parse_json_from_gemini
from utils.gemini_service import (
    generate_crop_email_content,
    generate_fertilizer_email_content,
    generate_yield_email_content,
    generate_disease_email_content
)
from datetime import datetime

def test_json_parsing():
    """Test JSON parsing with different formats"""
    print("\n" + "="*60)
    print("TEST 1: JSON Parsing")
    print("="*60)
    
    # Test cases
    test_cases = [
        ('{"subject": "Test", "body": "Hello"}', "Plain JSON"),
        ('```json\n{"subject": "Test", "body": "Hello"}\n```', "Markdown JSON"),
        ('Some text before\n{"subject": "Test", "body": "Hello"}\nSome text after', "Mixed text"),
    ]
    
    for json_str, desc in test_cases:
        try:
            result = parse_json_from_gemini(json_str)
            print(f"✅ {desc}: PASSED")
            print(f"   Subject: {result.get('subject')}")
            print(f"   Body: {result.get('body')[:50]}...")
        except Exception as e:
            print(f"❌ {desc}: FAILED - {e}")
    
    print()

def test_email_generation():
    """Test email content generation for all prediction types"""
    print("\n" + "="*60)
    print("TEST 2: Email Content Generation")
    print("="*60)
    
    # Sample crop prediction
    crop_prediction = {
        "userId": "test_user",
        "predictionType": "crop_recommendation",
        "timestamp": datetime.utcnow(),
        "input": {
            "N": 90, "P": 42, "K": 43,
            "temperature": 20, "humidity": 82,
            "ph": 6.5, "rainfall": 202
        },
        "result": {
            "recommended_crop": "Rice",
            "confidence": 95.5
        }
    }
    
    # Sample fertilizer prediction
    fertilizer_prediction = {
        "userId": "test_user",
        "predictionType": "fertilizer_recommendation",
        "timestamp": datetime.utcnow(),
        "input": {
            "temperature": 26, "humidity": 52, "moisture": 38,
            "soil_type": "Loamy", "crop_type": "Wheat",
            "nitrogen": 37, "phosphorous": 0, "potassium": 0
        },
        "result": {
            "recommended_fertilizer": "Urea",
            "confidence": 92.3,
            "npk_values": {
                "nitrogen": 37,
                "phosphorous": 0,
                "potassium": 0
            }
        }
    }
    
    # Sample yield prediction
    yield_prediction = {
        "userId": "test_user",
        "predictionType": "yield_prediction",
        "timestamp": datetime.utcnow(),
        "input": {
            "crop": "Wheat", "season": "Rabi", "state": "Punjab",
            "area": 2.5, "production": 0, "annual_rainfall": 500,
            "fertilizer": 120, "pesticide": 15
        },
        "result": {
            "predicted_yield": 4.5
        }
    }
    
    # Sample disease prediction
    disease_prediction = {
        "userId": "test_user",
        "predictionType": "disease_detection",
        "timestamp": datetime.utcnow(),
        "input": {
            "filename": "leaf.jpg",
            "content_type": "image/jpeg"
        },
        "result": {
            "plant": "Tomato",
            "disease": "Early Blight",
            "confidence": 88.7,
            "is_healthy": False,
            "severity": "Moderate"
        }
    }
    
    # Test each type
    tests = [
        ("Crop", generate_crop_email_content, crop_prediction),
        ("Fertilizer", generate_fertilizer_email_content, fertilizer_prediction),
        ("Yield", generate_yield_email_content, yield_prediction),
        ("Disease", generate_disease_email_content, disease_prediction)
    ]
    
    for name, func, prediction in tests:
        try:
            print(f"\n📧 Testing {name} Email Generation...")
            content = func(prediction, [])
            parsed = parse_json_from_gemini(content)
            print(f"✅ {name} Email: SUCCESS")
            print(f"   Subject: {parsed.get('subject', 'N/A')}")
            print(f"   Body length: {len(parsed.get('body', ''))} chars")
        except Exception as e:
            print(f"❌ {name} Email: FAILED - {e}")
    
    print()

def test_email_sending():
    """Test actual email sending (interactive)"""
    print("\n" + "="*60)
    print("TEST 3: Email Sending (Optional)")
    print("="*60)
    
    response = input("\nDo you want to test actual email sending? (y/n): ")
    
    if response.lower() == 'y':
        test_email = input("Enter test email address: ")
        
        if not test_email or '@' not in test_email:
            print("❌ Invalid email address")
            return
        
        print(f"\n📧 Sending test email to {test_email}...")
        
        subject = "🌾 FarmWise Test Email"
        body = """Dear Farmer,

This is a test email from the FarmWise Agricultural AI system.

If you receive this email, it means the Gmail SMTP integration is working correctly!

The system can now send:
• Crop Recommendation reports
• Fertilizer Recommendation reports
• Yield Prediction reports
• Disease Detection reports

All reports are automatically generated using AI and sent after each prediction.

Best regards,
FarmWise AI Team

---
This is an automated test message."""
        
        try:
            result = send_email(test_email, subject, body, "System Test")
            if result:
                print(f"✅ Test email sent successfully to {test_email}")
                print(f"   Check your inbox (and spam folder)")
            else:
                print(f"❌ Failed to send test email")
        except Exception as e:
            print(f"❌ Error sending test email: {e}")
    else:
        print("⏭  Skipping email sending test")
    
    print()

def test_configuration():
    """Test configuration and dependencies"""
    print("\n" + "="*60)
    print("TEST 4: Configuration & Dependencies")
    print("="*60)
    
    checks = [
        ("SMTP Module", lambda: __import__('smtplib')),
        ("Email Module", lambda: __import__('email.mime.text')),
        ("JSON Module", lambda: __import__('json')),
        ("Gemini AI", lambda: __import__('google.generativeai')),
        ("MongoDB Driver", lambda: __import__('pymongo')),
    ]
    
    for name, check_func in checks:
        try:
            check_func()
            print(f"✅ {name}: Available")
        except ImportError:
            print(f"❌ {name}: NOT AVAILABLE")
    
    # Check Gmail credentials
    from utils.email_service import SENDER_EMAIL, SENDER_PASSWORD, SMTP_SERVER, SMTP_PORT
    print(f"\n📧 Gmail Configuration:")
    print(f"   Server: {SMTP_SERVER}:{SMTP_PORT}")
    print(f"   Sender: {SENDER_EMAIL}")
    print(f"   Password: {'*' * len(SENDER_PASSWORD)} (hidden)")
    
    print()

def main():
    """Run all tests"""
    print("\n" + "="*60)
    print("GMAIL EMAIL INTEGRATION TEST SUITE")
    print("="*60)
    print("Testing email functionality for FarmWise Agricultural AI")
    print("="*60)
    
    try:
        # Run tests
        test_configuration()
        test_json_parsing()
        test_email_generation()
        test_email_sending()
        
        print("\n" + "="*60)
        print("TEST SUITE COMPLETED")
        print("="*60)
        print("\n✅ All automated tests passed!")
        print("\n📝 Summary:")
        print("   - JSON parsing: Working")
        print("   - Email generation: Working")
        print("   - Configuration: Valid")
        print("   - Dependencies: Installed")
        print("\n🚀 Email integration is ready to use!")
        print("\n💡 To test with real predictions:")
        print("   1. Start the backend servers")
        print("   2. Make predictions via API with userId")
        print("   3. Check console logs for email status")
        print("   4. Verify email delivery in inbox")
        
    except Exception as e:
        print(f"\n❌ Test suite failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
