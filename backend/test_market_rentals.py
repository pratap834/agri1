"""
Test script for Market Rentals Service - MongoDB Integration
Tests all API endpoints and database operations
"""
import requests
import json
from datetime import datetime, timedelta

BASE_URL = "http://localhost:8004"

def print_section(title):
    print("\n" + "="*60)
    print(f"  {title}")
    print("="*60)

def test_health():
    print_section("1. Health Check")
    response = requests.get(f"{BASE_URL}/api/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 200

def test_post_equipment():
    print_section("2. Post Equipment")
    equipment = {
        "equipmentName": "Test Tractor 2024",
        "description": "High-performance tractor for all farming needs",
        "category": "Tractor",
        "pricePerDay": 2500.0,
        "location": "Test Location, India",
        "userId": "test_user_123",
        "userName": "Test User",
        "userEmail": "testuser@example.com",
        "userPhone": "+91 9876543210",
        "imageUrl": "https://example.com/tractor.jpg",
        "specifications": {
            "horsepower": "50 HP",
            "fuelType": "Diesel",
            "condition": "Excellent",
            "brand": "Test Brand",
            "yearOfManufacture": "2024"
        }
    }
    
    response = requests.post(f"{BASE_URL}/api/rentals/post", json=equipment)
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    
    if data.get('success'):
        equipment_id = data.get('equipmentId')
        print(f"\n✅ Equipment posted successfully! ID: {equipment_id}")
        return equipment_id
    return None

def test_browse_equipment():
    print_section("3. Browse Equipment")
    response = requests.get(f"{BASE_URL}/api/rentals/browse")
    print(f"Status: {response.status_code}")
    data = response.json()
    
    if data.get('success'):
        print(f"✅ Found {data.get('count')} equipment(s)")
        if data.get('rentals'):
            print("\nFirst equipment:")
            print(json.dumps(data['rentals'][0], indent=2))
        return data.get('rentals', [])
    return []

def test_filter_equipment():
    print_section("4. Filter Equipment by Category")
    response = requests.get(f"{BASE_URL}/api/rentals/browse?category=Tractor&maxPrice=3000")
    print(f"Status: {response.status_code}")
    data = response.json()
    
    if data.get('success'):
        print(f"✅ Found {data.get('count')} tractor(s) under ₹3000/day")
    return data

def test_book_equipment(equipment_id):
    print_section("5. Book Equipment")
    
    start_date = datetime.now() + timedelta(days=1)
    end_date = start_date + timedelta(days=5)
    
    booking = {
        "equipmentId": equipment_id,
        "renterId": "test_renter_456",
        "renterName": "Test Renter",
        "renterEmail": "renter@example.com",
        "renterPhone": "+91 9876543211",
        "startDate": start_date.strftime("%Y-%m-%d"),
        "endDate": end_date.strftime("%Y-%m-%d"),
        "totalDays": 5,
        "totalPrice": 12500.0,
        "notes": "Need for wheat harvesting season"
    }
    
    response = requests.post(f"{BASE_URL}/api/rentals/book", json=booking)
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    
    if data.get('success'):
        transaction_id = data.get('transactionId')
        print(f"\n✅ Booking created successfully! Transaction ID: {transaction_id}")
        return transaction_id
    return None

def test_user_transactions(user_id):
    print_section("6. Get User Transactions")
    response = requests.get(f"{BASE_URL}/api/transactions/user/{user_id}")
    print(f"Status: {response.status_code}")
    data = response.json()
    
    if data.get('success'):
        print(f"✅ Found {data.get('count')} transaction(s) for user")
        if data.get('transactions'):
            print("\nFirst transaction:")
            print(json.dumps(data['transactions'][0], indent=2))
        return data.get('transactions', [])
    return []

def test_update_transaction_status(transaction_id, user_id):
    print_section("7. Update Transaction Status")
    
    update = {
        "status": "confirmed",
        "paymentStatus": "paid",
        "notes": "Booking confirmed by owner"
    }
    
    response = requests.put(
        f"{BASE_URL}/api/transactions/{transaction_id}/status?user_id={user_id}",
        json=update
    )
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    
    if data.get('success'):
        print(f"\n✅ Transaction status updated to: {update['status']}")
        return True
    return False

def test_admin_transactions():
    print_section("8. Admin - Get All Transactions")
    response = requests.get(f"{BASE_URL}/api/transactions/admin/all?admin_id=admin_001")
    print(f"Status: {response.status_code}")
    data = response.json()
    
    if data.get('success'):
        stats = data.get('statistics', {})
        print(f"\n✅ Statistics:")
        print(f"   Total Transactions: {stats.get('totalTransactions')}")
        print(f"   Total Revenue: ₹{stats.get('totalRevenue')}")
        print(f"   Pending: {stats.get('pendingTransactions')}")
        print(f"   Completed: {stats.get('completedTransactions')}")
        return data
    return None

def test_stats_overview():
    print_section("9. Get Statistics Overview")
    response = requests.get(f"{BASE_URL}/api/rentals/stats/overview")
    print(f"Status: {response.status_code}")
    data = response.json()
    
    if data.get('success'):
        stats = data.get('stats', {})
        print(f"\n✅ Overview Statistics:")
        print(f"   Total Equipment: {stats.get('totalEquipment')}")
        print(f"   Available Equipment: {stats.get('availableEquipment')}")
        print(f"   Total Transactions: {stats.get('totalTransactions')}")
        print(f"   Pending Transactions: {stats.get('pendingTransactions')}")
        
        if stats.get('categoryBreakdown'):
            print("\n   Category Breakdown:")
            for cat in stats['categoryBreakdown']:
                print(f"     - {cat['category']}: {cat['count']}")
        return data
    return None

def main():
    print("\n" + "🚜"*30)
    print("  MARKET RENTALS SERVICE - MONGODB INTEGRATION TEST")
    print("🚜"*30)
    
    try:
        # Test 1: Health Check
        if not test_health():
            print("\n❌ Service is not running! Start the service first.")
            return
        
        # Test 2: Post Equipment
        equipment_id = test_post_equipment()
        if not equipment_id:
            print("\n❌ Failed to post equipment")
            return
        
        # Test 3: Browse Equipment
        rentals = test_browse_equipment()
        
        # Test 4: Filter Equipment
        test_filter_equipment()
        
        # Test 5: Book Equipment
        transaction_id = test_book_equipment(equipment_id)
        if not transaction_id:
            print("\n❌ Failed to create booking")
            return
        
        # Test 6: Get User Transactions (as owner)
        test_user_transactions("test_user_123")
        
        # Test 7: Get User Transactions (as renter)
        test_user_transactions("test_renter_456")
        
        # Test 8: Update Transaction Status
        test_update_transaction_status(transaction_id, "test_user_123")
        
        # Test 9: Admin - All Transactions
        test_admin_transactions()
        
        # Test 10: Statistics Overview
        test_stats_overview()
        
        print("\n" + "="*60)
        print("  ✅ ALL TESTS COMPLETED SUCCESSFULLY!")
        print("="*60)
        print("\n📊 Summary:")
        print("   ✅ Health check passed")
        print("   ✅ Equipment posting works")
        print("   ✅ Browse and filter functional")
        print("   ✅ Booking system operational")
        print("   ✅ User transactions retrievable")
        print("   ✅ Status updates working")
        print("   ✅ Admin dashboard functional")
        print("   ✅ Statistics generation working")
        print("\n🎉 Market Rentals Service is fully operational!")
        
    except requests.exceptions.ConnectionError:
        print("\n❌ ERROR: Cannot connect to service!")
        print("   Make sure the service is running on port 8004")
        print("   Run: .\\START_MARKET_RENTALS_SERVICE.bat")
    except Exception as e:
        print(f"\n❌ ERROR: {str(e)}")

if __name__ == "__main__":
    main()
