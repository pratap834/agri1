"""
Debug Script - Check User Profiles in MongoDB
Helps debug email notification issues by showing user profile data
"""

import os
from pymongo import MongoClient

# MongoDB connection
MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb+srv://pratap834:pratap834@cluster0.i1gkses.mongodb.net/')
MONGODB_DB_NAME = os.getenv('MONGODB_DB_NAME', 'farmwise_agricultural_ai')

client = MongoClient(MONGODB_URI)
db = client[MONGODB_DB_NAME]

def check_collections():
    """Check what collections exist in the database"""
    print("📋 Available Collections:")
    collections = db.list_collection_names()
    for i, col in enumerate(collections, 1):
        count = db[col].count_documents({})
        print(f"   {i}. {col} ({count} documents)")
    return collections

def check_user_profiles():
    """Check user profile collections"""
    print("\n👤 Checking User Profile Collections:")
    
    # Check user_profiles collection
    user_profiles = list(db.user_profiles.find({}).limit(5))
    print(f"\n📁 user_profiles collection ({len(user_profiles)} samples):")
    for profile in user_profiles:
        user_id = profile.get('userId', 'N/A')
        email = profile.get('email', 'N/A')
        name = profile.get('name', 'N/A')
        print(f"   • {name} ({email}) - ID: {user_id}")
    
    # Check userprofiles collection (alternative naming)
    userprofiles = list(db.userprofiles.find({}).limit(5))
    print(f"\n📁 userprofiles collection ({len(userprofiles)} samples):")
    for profile in userprofiles:
        user_id = profile.get('clerkId', profile.get('userId', 'N/A'))
        email = profile.get('email', 'N/A')
        name = profile.get('name', 'N/A')
        print(f"   • {name} ({email}) - ID: {user_id}")
    
    return user_profiles + userprofiles

def create_test_user_profile(user_id: str, email: str, name: str):
    """Create a test user profile for email testing"""
    print(f"\n➕ Creating test user profile...")
    
    # Create in user_profiles collection
    user_profile = {
        "userId": user_id,
        "clerkId": user_id,  # Also add as clerkId for compatibility
        "email": email,
        "name": name,
        "createdAt": "2024-01-01T00:00:00Z",
        "updatedAt": "2024-01-01T00:00:00Z"
    }
    
    # Remove existing profile with same userId
    db.user_profiles.delete_many({"userId": user_id})
    db.userprofiles.delete_many({"clerkId": user_id})
    
    # Insert new profile
    result1 = db.user_profiles.insert_one(user_profile.copy())
    result2 = db.userprofiles.insert_one(user_profile.copy())
    
    print(f"✅ Created user profile in both collections:")
    print(f"   • user_profiles: {result1.inserted_id}")
    print(f"   • userprofiles: {result2.inserted_id}")
    print(f"   • User ID: {user_id}")
    print(f"   • Email: {email}")
    print(f"   • Name: {name}")
    
    return user_profile

def test_user_lookup(user_id: str):
    """Test user lookup function"""
    print(f"\n🔍 Testing user lookup for ID: {user_id}")
    
    # Test user_profiles collection
    profile1 = db.user_profiles.find_one({"userId": user_id})
    if profile1:
        print(f"✅ Found in user_profiles: {profile1.get('name')} ({profile1.get('email')})")
    else:
        print(f"❌ Not found in user_profiles")
    
    # Test userprofiles collection
    profile2 = db.userprofiles.find_one({"clerkId": user_id})
    if profile2:
        print(f"✅ Found in userprofiles: {profile2.get('name')} ({profile2.get('email')})")
    else:
        print(f"❌ Not found in userprofiles")
    
    return profile1 or profile2

def main():
    print("=" * 60)
    print("  FARMWISE USER PROFILE DEBUGGER")
    print("  Debug email notification issues")
    print("=" * 60)
    
    try:
        # Check what collections exist
        collections = check_collections()
        
        # Check user profiles
        profiles = check_user_profiles()
        
        if not profiles:
            print("\n⚠️  No user profiles found!")
            
            # Offer to create test profile
            create_test = input("\n❓ Create a test user profile? (y/n): ").lower().strip()
            
            if create_test == 'y':
                user_id = input("Enter Clerk User ID: ").strip()
                email = input("Enter email address: ").strip()
                name = input("Enter name: ").strip()
                
                if user_id and email and name:
                    create_test_user_profile(user_id, email, name)
                    
                    # Test lookup
                    test_user_lookup(user_id)
                    
                    print(f"\n✅ Test profile created!")
                    print(f"🧪 Now try the quantum disease detection - emails should work!")
                else:
                    print("❌ Missing required information")
        else:
            print(f"\n✅ Found {len(profiles)} user profiles")
            
            # Test lookup for a specific user
            test_user = input("\n❓ Test lookup for specific user ID (or press Enter to skip): ").strip()
            if test_user:
                test_user_lookup(test_user)
        
        # Show quantum detections collection info
        print(f"\n🔬 Quantum Detections Collection:")
        quantum_count = db.quantum_disease_detections.count_documents({})
        print(f"   Total predictions: {quantum_count}")
        
        if quantum_count > 0:
            recent = db.quantum_disease_detections.find().sort("createdAt", -1).limit(3)
            print(f"   Recent predictions:")
            for pred in recent:
                user_id = pred.get('userId', 'N/A')
                disease = pred.get('disease', 'N/A')
                date = pred.get('createdAt', 'N/A')
                print(f"     • {user_id}: {disease} ({date})")
    
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()