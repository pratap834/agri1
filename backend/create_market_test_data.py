"""
Enhanced Market Test Data Script
Creates realistic crop trades and buying transactions to populate selling history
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

# Collections
crop_trades_collection = db.farmer_crops_trade
farmer_history_collection = db.farmer_history
production_collection = db.production_approx

def create_realistic_market_data(farmer_user_id: str, buyer_user_id: str = None):
    """
    Create realistic market data including:
    1. Crop trades (listings)
    2. Purchase transactions
    3. Selling history
    """
    
    print(f"🌾 Creating realistic market data for farmer: {farmer_user_id}")
    
    if not buyer_user_id:
        buyer_user_id = "test_buyer_" + farmer_user_id[:8]
    
    # Clear existing data
    crop_trades_collection.delete_many({"farmerId": farmer_user_id})
    farmer_history_collection.delete_many({"farmerId": farmer_user_id})
    
    # Sample crops with realistic data
    crops_data = [
        {"crop": "rice", "price_range": (30, 45), "season": "monsoon"},
        {"crop": "wheat", "price_range": (25, 35), "season": "winter"},
        {"crop": "corn", "price_range": (20, 30), "season": "summer"},
        {"crop": "tomato", "price_range": (40, 60), "season": "year-round"},
        {"crop": "potato", "price_range": (15, 25), "season": "winter"},
        {"crop": "onion", "price_range": (35, 50), "season": "year-round"},
        {"crop": "sugarcane", "price_range": (28, 35), "season": "winter"},
        {"crop": "cotton", "price_range": (50, 70), "season": "monsoon"},
    ]
    
    buyer_names = [
        "Raj Kumar Traders", "Suresh Patel & Co", "Vikram Singh Exports", 
        "Anita Sharma Markets", "Deepak Gupta Trading", "Priya Agarwal Wholesale",
        "Ravi Kumar & Sons", "Sunita Devi Trading Co", "Modern Agro Traders",
        "Green Valley Exports"
    ]
    
    total_transactions = 0
    total_revenue = 0
    
    # Create 5-8 different crop listings
    num_crop_types = random.randint(3, 5)
    selected_crops = random.sample(crops_data, num_crop_types)
    
    for crop_data in selected_crops:
        # Create multiple transactions for each crop (simulating sales over time)
        num_sales = random.randint(2, 4)
        
        for sale_num in range(num_sales):
            quantity = random.randint(100, 800)  # 100-800 kg per transaction
            price_per_kg = round(random.uniform(crop_data["price_range"][0], crop_data["price_range"][1]), 2)
            total_price = round(quantity * price_per_kg, 2)
            
            # Random date in the last 60 days
            days_ago = random.randint(1, 60)
            sale_date = datetime.utcnow() - timedelta(days=days_ago)
            
            # Create selling history record (as if someone bought from this farmer)
            selling_record = {
                "farmerId": farmer_user_id,
                "farmerName": f"Farmer {farmer_user_id[:8]}",
                "cropName": crop_data["crop"],
                "quantity": quantity,
                "totalPrice": total_price,
                "soldTo": random.choice(buyer_names),
                "date": sale_date
            }
            
            result = farmer_history_collection.insert_one(selling_record)
            total_transactions += 1
            total_revenue += total_price
            
            print(f"   ✅ Sale {total_transactions}: {quantity}kg {crop_data['crop']} @ ₹{price_per_kg}/kg = ₹{total_price:,.2f}")
    
    # Also create some active listings (crops still available for sale)
    num_active_listings = random.randint(2, 4)
    active_crops = random.sample(crops_data, num_active_listings)
    
    for crop_data in active_crops:
        quantity = random.randint(200, 1000)  # Available stock
        price_per_kg = round(random.uniform(crop_data["price_range"][0], crop_data["price_range"][1]), 2)
        
        listing = {
            "farmerId": farmer_user_id,
            "farmerName": f"Farmer {farmer_user_id[:8]}",
            "cropName": crop_data["crop"],
            "variety": f"Premium {crop_data['crop'].title()}",
            "quantity": quantity,
            "costPerKg": price_per_kg,
            "totalCost": round(quantity * price_per_kg, 2),
            "location": random.choice(["Punjab", "Haryana", "Uttar Pradesh", "Maharashtra", "Karnataka"]),
            "harvestDate": (datetime.utcnow() - timedelta(days=random.randint(5, 30))).strftime("%Y-%m-%d"),
            "status": "available",
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow()
        }
        
        crop_trades_collection.insert_one(listing)
        print(f"   📦 Listed: {quantity}kg {crop_data['crop']} @ ₹{price_per_kg}/kg")
    
    print(f"\n🎯 Market Data Summary:")
    print(f"   Total Completed Sales: {total_transactions}")
    print(f"   Total Revenue Generated: ₹{total_revenue:,.2f}")
    print(f"   Active Listings Created: {num_active_listings}")
    print(f"   Average Sale Value: ₹{total_revenue/max(1, total_transactions):,.2f}")
    
    return {
        "total_sales": total_transactions,
        "total_revenue": total_revenue,
        "active_listings": num_active_listings
    }

def verify_selling_history(user_id: str):
    """Verify that selling history was created correctly"""
    
    print(f"\n🔍 Verifying selling history for user: {user_id}")
    
    # Check selling history
    history = list(farmer_history_collection.find({"farmerId": user_id}).sort("date", -1))
    
    if history:
        print(f"✅ Found {len(history)} selling transactions:")
        total_earnings = sum(h['totalPrice'] for h in history)
        
        crop_summary = {}
        for h in history:
            crop = h['cropName']
            if crop in crop_summary:
                crop_summary[crop]['quantity'] += h['quantity']
                crop_summary[crop]['revenue'] += h['totalPrice']
                crop_summary[crop]['transactions'] += 1
            else:
                crop_summary[crop] = {
                    'quantity': h['quantity'],
                    'revenue': h['totalPrice'],
                    'transactions': 1
                }
        
        print(f"   Total Earnings: ₹{total_earnings:,.2f}")
        print(f"   Crops Sold:")
        for crop, data in crop_summary.items():
            avg_price = data['revenue'] / data['quantity']
            print(f"     • {crop.title()}: {data['quantity']}kg (₹{avg_price:.2f}/kg) - {data['transactions']} sales")
        
        # Show recent transactions
        print(f"\n   Recent Transactions:")
        for h in history[:3]:
            date_str = h['date'].strftime("%Y-%m-%d")
            print(f"     • {date_str}: {h['quantity']}kg {h['cropName']} → {h['soldTo']} (₹{h['totalPrice']:,.2f})")
    
    else:
        print(f"❌ No selling history found for user: {user_id}")
    
    # Check active listings
    listings = list(crop_trades_collection.find({"farmerId": user_id}))
    if listings:
        print(f"\n📦 Active Listings ({len(listings)}):")
        for listing in listings:
            print(f"     • {listing['quantity']}kg {listing['cropName']} @ ₹{listing['costPerKg']}/kg")
    
    return len(history)

def main():
    print("=" * 60)
    print("  FARMWISE MARKET TEST DATA GENERATOR")
    print("  Creates realistic selling history and market data")
    print("=" * 60)
    
    # Get user ID
    user_id = input("\nEnter your Clerk User ID: ").strip()
    
    if not user_id:
        print("❌ No user ID provided")
        return
    
    print(f"\n🚀 Creating market test data...")
    
    try:
        # Create realistic market data
        result = create_realistic_market_data(user_id)
        
        # Verify the data was created
        history_count = verify_selling_history(user_id)
        
        if history_count > 0:
            print(f"\n✅ SUCCESS! Created {history_count} selling transactions")
            print(f"🌐 Visit: http://localhost:3000/market/selling-history")
            print(f"📱 Your selling history should now display data!")
        else:
            print(f"\n❌ FAILED: No selling history was created")
        
    except Exception as e:
        print(f"\n❌ ERROR: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()