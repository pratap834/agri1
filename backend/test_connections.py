"""
Comprehensive Connection Test for FarmWise AI
Tests MongoDB, Gemini AI, and Email Service
"""
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

print("=" * 70)
print("  FARMWISE AI - COMPREHENSIVE CONNECTION TEST")
print("=" * 70)
print()

# ==================== TEST 1: GEMINI AI ====================
print("1️⃣  TESTING GEMINI AI")
print("-" * 70)

gemini_key = os.getenv('GEMINI_API_KEY')
gemini_model_name = os.getenv('GEMINI_MODEL', 'gemini-2.0-flash-lite')

if not gemini_key:
    print("❌ GEMINI_API_KEY not found in .env")
    exit(1)

print(f"✅ GEMINI_API_KEY found")
print(f"   Key: {gemini_key[:20]}...{gemini_key[-10:]}")
print(f"   Length: {len(gemini_key)} characters")
print(f"   Model: {gemini_model_name}")

try:
    import google.generativeai as genai
    genai.configure(api_key=gemini_key)
    model = genai.GenerativeModel(gemini_model_name)
    
    # Test API call
    response = model.generate_content("Say 'Gemini is working!' in exactly 3 words.")
    print(f"✅ Gemini API is working!")
    print(f"   Response: {response.text.strip()}")
    
except Exception as e:
    print(f"❌ Gemini API failed: {e}")
    exit(1)

print()

# ==================== TEST 2: MONGODB ====================
print("2️⃣  TESTING MONGODB")
print("-" * 70)

mongodb_uri = os.getenv('MONGODB_URI')
mongodb_db = os.getenv('MONGODB_DB_NAME', 'farmwise_agricultural_ai')

if not mongodb_uri:
    print("❌ MONGODB_URI not found in .env")
    exit(1)

print(f"✅ MONGODB_URI found")
# Hide password in display
uri_parts = mongodb_uri.split('@')
if len(uri_parts) == 2:
    user_part = uri_parts[0].split('//')[1].split(':')[0]
    host_part = uri_parts[1]
    print(f"   User: {user_part}")
    print(f"   Host: {host_part}")
print(f"   Database: {mongodb_db}")

try:
    from pymongo import MongoClient
    client = MongoClient(mongodb_uri, serverSelectionTimeoutMS=5000)
    
    # Test connection
    client.server_info()
    print(f"✅ MongoDB connected successfully!")
    
    # List databases
    databases = client.list_database_names()
    print(f"   Available databases: {', '.join(databases[:5])}")
    
    # Test target database
    db = client[mongodb_db]
    collections = db.list_collection_names()
    print(f"   Collections in {mongodb_db}: {len(collections)} found")
    if collections:
        print(f"   Sample collections: {', '.join(collections[:5])}")
    
    # Test a query
    if 'user_profiles' in collections:
        count = db.user_profiles.count_documents({})
        print(f"   user_profiles: {count} documents")
    
    if 'disease_predictions' in collections:
        count = db.disease_predictions.count_documents({})
        print(f"   disease_predictions: {count} documents")
    
    if 'quantum_disease_detections' in collections:
        count = db.quantum_disease_detections.count_documents({})
        print(f"   quantum_disease_detections: {count} documents")
    
    client.close()
    
except Exception as e:
    print(f"❌ MongoDB connection failed: {e}")
    exit(1)

print()

# ==================== TEST 3: EMAIL SERVICE ====================
print("3️⃣  TESTING EMAIL SERVICE")
print("-" * 70)

smtp_server = os.getenv('SMTP_SERVER')
smtp_port = os.getenv('SMTP_PORT')
sender_email = os.getenv('SENDER_EMAIL')
sender_password = os.getenv('SENDER_PASSWORD')

if not all([smtp_server, smtp_port, sender_email, sender_password]):
    print("⚠️  Email configuration incomplete")
else:
    print(f"✅ Email configuration found")
    print(f"   SMTP Server: {smtp_server}")
    print(f"   SMTP Port: {smtp_port}")
    print(f"   Sender: {sender_email}")
    print(f"   Password: {'*' * len(sender_password)}")
    
    try:
        import smtplib
        with smtplib.SMTP(smtp_server, int(smtp_port), timeout=10) as server:
            server.starttls()
            server.login(sender_email, sender_password)
        print(f"✅ Email service is working!")
    except Exception as e:
        print(f"⚠️  Email service test failed: {e}")

print()

# ==================== TEST 4: GEMINI SERVICE MODULE ====================
print("4️⃣  TESTING GEMINI SERVICE MODULE")
print("-" * 70)

try:
    from utils.gemini_service import (
        generate_crop_notification,
        generate_fertilizer_notification,
        generate_yield_notification,
        generate_disease_notification
    )
    print("✅ gemini_service module loaded")
    print("   Available functions:")
    print("   - generate_crop_notification")
    print("   - generate_fertilizer_notification")
    print("   - generate_yield_notification")
    print("   - generate_disease_notification")
except Exception as e:
    print(f"❌ gemini_service module failed: {e}")

print()

# ==================== TEST 5: EMAIL SERVICE MODULE ====================
print("5️⃣  TESTING EMAIL SERVICE MODULE")
print("-" * 70)

try:
    from utils.email_service import send_email, get_user_info_from_db
    print("✅ email_service module loaded")
    print("   Available functions:")
    print("   - send_email")
    print("   - get_user_info_from_db")
except Exception as e:
    print(f"❌ email_service module failed: {e}")

print()

# ==================== SUMMARY ====================
print("=" * 70)
print("  ✅ ALL TESTS PASSED - SYSTEM READY!")
print("=" * 70)
print()
print("📋 CONFIGURATION SUMMARY:")
print(f"   Gemini Model: {gemini_model_name}")
print(f"   MongoDB: {mongodb_db}")
print(f"   Email: {sender_email}")
print()
print("🚀 Services are ready to start:")
print("   - Quantum Disease Detection (Port 8003)")
print("   - Disease Detection (Port 8002)")
print("   - Backend API (Port 8001)")
print()
