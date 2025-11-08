"""
Script to add test selling history data to MongoDB
Run this to test the selling history page
"""

import os
from pymongo import MongoClient
from datetime import datetime, timedelta
import random

# MongoDB connection
MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb+srv://pratap834:pratap834@cluster0.i1gkses.mongodb.net/')
MONGODB_DB_NAME = os.getenv('MONGODB_DB_NAME', 'farmwise_agricultural_ai')

client = MongoClient(MONGODB_URI)
db = client[MONGODB_DB_NAME]
farmer_history_collection = db.farmer_history

def add_test_selling_history(user_id: str):
    """Add sample selling history for a user"""
    
    # Sample crops and their typical prices
    crops_data = [
        {"crop": "rice", "price_range": (30, 45)},
        {"crop": "wheat", "price_range": (25, 35)},
        {"crop": "corn", "price_range": (20, 30)},
        {"crop": "tomato", "price_range": (40, 60)},
        {"crop": "potato", "price_range": (15, 25)},
        {"crop": "onion", "price_range": (35, 50)},
    ]
    
    buyers = [
        "Raj Kumar", "Suresh Patel", "Vikram Singh", "Anita Sharma", 
        "Deepak Gupta", "Priya Agarwal", "Ravi Kumar", "Sunita Devi"
    ]
    
    # Generate 10-15 random transactions over the last 3 months
    num_transactions = random.randint(8, 15)
    
    transactions = []
    for i in range(num_transactions):
        crop_data = random.choice(crops_data)
        quantity = random.randint(50, 500)  # 50-500 kg
        price_per_kg = random.uniform(crop_data["price_range"][0], crop_data["price_range"][1])
        total_price = quantity * price_per_kg
        
        # Random date in the last 3 months
        days_ago = random.randint(1, 90)
        transaction_date = datetime.utcnow() - timedelta(days=days_ago)
        
        transaction = {
            "farmerId": user_id,
            "farmerName": "Test Farmer",
            "cropName": crop_data["crop"],
            "quantity": quantity,
            "totalPrice": round(total_price, 2),
            "soldTo": random.choice(buyers),
            "date": transaction_date
        }
        
        transactions.append(transaction)
    
    # Insert all transactions
    result = farmer_history_collection.insert_many(transactions)
    
    print(f"✅ Added {len(transactions)} test transactions for user {user_id}")
    print(f"   Total revenue: ₹{sum(t['totalPrice'] for t in transactions):,.2f}")
    print(f"   Crops sold: {', '.join(set(t['cropName'] for t in transactions))}")
    
    return result

def clear_test_data(user_id: str):
    """Clear existing test data for a user"""
    result = farmer_history_collection.delete_many({"farmerId": user_id})
    print(f"🗑️  Cleared {result.deleted_count} existing transactions for user {user_id}")
    return result

def main():
    # Replace with your actual Clerk user ID
    # You can get this from the Clerk dashboard or by checking the frontend network requests
    test_user_id = input("Enter your Clerk User ID (from Clerk dashboard): ").strip()
    
    if not test_user_id:
        print("❌ No user ID provided")
        return
    
    print(f"🔧 Setting up test data for user: {test_user_id}")
    
    # Clear existing data first
    clear_test_data(test_user_id)
    
    # Add new test data
    add_test_selling_history(test_user_id)
    
    print(f"✅ Test data setup complete! Check the selling history page.")
    print(f"   URL: http://localhost:3000/market/selling-history")

if __name__ == "__main__":
    main()