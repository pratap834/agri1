"""
Market & Trading API Endpoints
Handles crop trading, marketplace, and selling history
Integrated from agriculture-portal PHP project
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime
from pymongo import MongoClient, DESCENDING
import os

router = APIRouter()

# MongoDB connection
MONGODB_URI = os.getenv('MONGODB_URI')
client = MongoClient(MONGODB_URI)
db = client[os.getenv('MONGODB_DB_NAME', 'farmwise_agricultural_ai')]

# Collections
crop_trades_collection = db.farmer_crops_trade
production_collection = db.production_approx
selling_history_collection = db.farmer_history
buying_history_collection = db.buyer_history
market_prices_collection = db.market_prices


class CropTrade(BaseModel):
    """Model for trading crops"""
    userId: str
    cropName: str
    quantity: float  # in KG
    costPerKg: float  # Cost borne by farmer per KG
    farmerName: Optional[str] = None
    
class BuyCropRequest(BaseModel):
    """Model for buying crops"""
    userId: str
    cropName: str
    quantity: float
    buyerName: Optional[str] = None
    buyerEmail: Optional[str] = None


# ============================================================================
# CROP TRADING ENDPOINTS
# ============================================================================

@router.post("/api/market/trade-crop")
async def trade_crop(trade: CropTrade):
    """
    Add crop to marketplace for trading (Farmer sells crop)
    """
    try:
        print(f"\n📦 Trade Crop Request:")
        print(f"   User: {trade.userId}")
        print(f"   Crop: {trade.cropName}, Quantity: {trade.quantity} KG")
        print(f"   Cost per KG: Rs. {trade.costPerKg}")
        
        # Get user info
        user_profile = db.user_profiles.find_one({"userId": trade.userId})
        if not user_profile:
            user_profile = db.userprofiles.find_one({"clerkId": trade.userId})
        
        farmer_name = user_profile.get('name', 'Unknown') if user_profile else trade.farmerName or 'Unknown'
        
        # Calculate MSP (Minimum Support Price) - average of all trades for this crop
        existing_trades = list(crop_trades_collection.find({"cropName": trade.cropName}))
        if existing_trades:
            avg_cost = sum(t['costPerKg'] for t in existing_trades) / len(existing_trades)
            msp = round((avg_cost + trade.costPerKg) / 2, 2)
        else:
            msp = trade.costPerKg
        
        # Create trade entry
        trade_entry = {
            "farmerId": trade.userId,
            "farmerName": farmer_name,
            "cropName": trade.cropName.lower(),
            "quantity": trade.quantity,
            "costPerKg": trade.costPerKg,
            "msp": msp,
            "status": "available",
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow()
        }
        
        result = crop_trades_collection.insert_one(trade_entry)
        
        # Update production approximation (total available in market)
        production_doc = production_collection.find_one({"crop": trade.cropName.lower()})
        
        if production_doc:
            # Update existing
            production_collection.update_one(
                {"crop": trade.cropName.lower()},
                {
                    "$inc": {"quantity": trade.quantity},
                    "$set": {"updatedAt": datetime.utcnow()}
                }
            )
        else:
            # Create new
            production_collection.insert_one({
                "crop": trade.cropName.lower(),
                "quantity": trade.quantity,
                "unit": "kg",
                "createdAt": datetime.utcnow(),
                "updatedAt": datetime.utcnow()
            })
        
        # Update or create market price entry
        market_prices_collection.update_one(
            {"crop": trade.cropName.lower()},
            {
                "$set": {
                    "avgPrice": msp,
                    "lastUpdated": datetime.utcnow()
                }
            },
            upsert=True
        )
        
        print(f"✓ Trade added successfully. MSP: Rs. {msp}/kg")
        
        return {
            "success": True,
            "message": "Crop added to marketplace successfully",
            "data": {
                "tradeId": str(result.inserted_id),
                "cropName": trade.cropName,
                "quantity": trade.quantity,
                "msp": msp,
                "marketAvgPrice": msp
            }
        }
        
    except Exception as e:
        print(f"❌ Error in trade_crop: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/api/market/check-price/{crop_name}")
async def check_market_price(crop_name: str):
    """
    Get current market average price for a crop
    """
    try:
        crop_name = crop_name.lower()
        
        # Get all trades for this crop
        trades = list(crop_trades_collection.find(
            {"cropName": crop_name, "status": "available"}
        ))
        
        if not trades:
            return {
                "success": False,
                "message": f"No market data available for {crop_name}",
                "avgPrice": 0
            }
        
        # Calculate average market price
        avg_price = sum(t['costPerKg'] for t in trades) / len(trades)
        
        # Get MSP from market prices collection
        market_price = market_prices_collection.find_one({"crop": crop_name})
        msp = market_price['avgPrice'] if market_price else avg_price
        
        return {
            "success": True,
            "crop": crop_name,
            "avgPrice": round(avg_price, 2),
            "msp": round(msp, 2),
            "unit": "Rs/kg",
            "availableQuantity": sum(t['quantity'] for t in trades)
        }
        
    except Exception as e:
        print(f"❌ Error checking price: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/api/market/available-crops")
async def get_available_crops():
    """
    Get all crops available in the market with quantities > 0
    """
    try:
        crops = list(production_collection.find(
            {"quantity": {"$gt": 0}},
            {"_id": 0, "crop": 1, "quantity": 1}
        ).sort("crop", 1))
        
        return {
            "success": True,
            "data": crops,
            "count": len(crops)
        }
        
    except Exception as e:
        print(f"❌ Error getting available crops: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/api/market/crop-details/{crop_name}")
async def get_crop_market_details(crop_name: str):
    """
    Get detailed market information for a specific crop
    """
    try:
        crop_name = crop_name.lower()
        
        # Get all available trades for this crop
        trades = list(crop_trades_collection.find(
            {"cropName": crop_name, "status": "available"}
        ).sort("costPerKg", 1))  # Sort by price ascending
        
        if not trades:
            return {
                "success": False,
                "message": f"No market listings for {crop_name}"
            }
        
        # Get production/stock data
        production = production_collection.find_one({"crop": crop_name})
        
        # Calculate statistics
        prices = [t['costPerKg'] for t in trades]
        quantities = [t['quantity'] for t in trades]
        
        return {
            "success": True,
            "crop": crop_name,
            "totalQuantity": sum(quantities),
            "availableListings": len(trades),
            "priceRange": {
                "min": round(min(prices), 2),
                "max": round(max(prices), 2),
                "avg": round(sum(prices) / len(prices), 2)
            },
            "listings": [
                {
                    "tradeId": str(t['_id']),
                    "farmerId": t.get('farmerId', 'unknown'),
                    "farmerName": t.get('farmerName', 'Anonymous'),
                    "quantity": t['quantity'],
                    "pricePerKg": t['costPerKg'],
                    "msp": t.get('msp', t['costPerKg']),
                    "listedOn": t['createdAt'].strftime('%Y-%m-%d')
                }
                for t in trades
            ]
        }
        
    except Exception as e:
        print(f"❌ Error getting crop details: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# BUYING/SELLING HISTORY ENDPOINTS
# ============================================================================

@router.post("/api/market/buy-crop")
async def buy_crop(request: BuyCropRequest):
    """
    Process crop purchase (Customer buys from marketplace)
    """
    try:
        print(f"\n🛒 Buy Crop Request:")
        print(f"   Buyer: {request.userId}")
        print(f"   Crop: {request.cropName}, Quantity: {request.quantity} KG")
        
        crop_name = request.cropName.lower()
        
        # Find available trades for this crop (sorted by price)
        available_trades = list(crop_trades_collection.find(
            {"cropName": crop_name, "status": "available"}
        ).sort("costPerKg", 1))
        
        if not available_trades:
            raise HTTPException(
                status_code=404, 
                detail=f"No available listings for {request.cropName}"
            )
        
        # Check total available quantity
        total_available = sum(t['quantity'] for t in available_trades)
        if request.quantity > total_available:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient quantity. Available: {total_available} kg"
            )
        
        # Process purchase (FIFO - First In First Out, lowest price first)
        remaining_qty = request.quantity
        total_cost = 0
        transactions = []
        
        for trade in available_trades:
            if remaining_qty <= 0:
                break
                
            qty_to_buy = min(remaining_qty, trade['quantity'])
            cost = qty_to_buy * trade['costPerKg']
            
            # Record transaction
            transaction = {
                "buyerId": request.userId,
                "buyerName": request.buyerName or 'Unknown',
                "buyerEmail": request.buyerEmail,
                "farmerId": trade['farmerId'],
                "farmerName": trade['farmerName'],
                "cropName": crop_name,
                "quantity": qty_to_buy,
                "pricePerKg": trade['costPerKg'],
                "totalCost": cost,
                "transactionDate": datetime.utcnow(),
                "status": "completed"
            }
            
            # Add to selling history for farmer
            selling_history_collection.insert_one({
                "farmerId": trade['farmerId'],
                "farmerName": trade['farmerName'],
                "cropName": crop_name,
                "quantity": qty_to_buy,
                "totalPrice": cost,
                "soldTo": request.buyerName or 'Unknown',
                "date": datetime.utcnow(),
                "type": "sold"
            })
            
            # Add to buying history for buyer
            buying_history_collection.insert_one({
                "buyerId": request.userId,
                "buyerName": request.buyerName or 'Unknown',
                "cropName": crop_name,
                "quantity": qty_to_buy,
                "totalPrice": cost,
                "boughtFrom": trade['farmerName'],
                "pricePerKg": trade['costPerKg'],
                "date": datetime.utcnow(),
                "type": "bought"
            })
            
            transactions.append(transaction)
            total_cost += cost
            remaining_qty -= qty_to_buy
            
            # Update or remove trade listing
            if qty_to_buy >= trade['quantity']:
                # Sold out - remove listing
                crop_trades_collection.delete_one({"_id": trade['_id']})
            else:
                # Partial sale - update quantity
                crop_trades_collection.update_one(
                    {"_id": trade['_id']},
                    {
                        "$inc": {"quantity": -qty_to_buy},
                        "$set": {"updatedAt": datetime.utcnow()}
                    }
                )
        
        # Update production stock
        production_collection.update_one(
            {"crop": crop_name},
            {
                "$inc": {"quantity": -request.quantity},
                "$set": {"updatedAt": datetime.utcnow()}
            }
        )
        
        # Save purchase history for buyer
        db.purchase_history.insert_one({
            "buyerId": request.userId,
            "buyerName": request.buyerName or 'Unknown',
            "cropName": crop_name,
            "quantity": request.quantity,
            "totalCost": total_cost,
            "avgPricePerKg": round(total_cost / request.quantity, 2),
            "transactions": transactions,
            "purchaseDate": datetime.utcnow()
        })
        
        print(f"✓ Purchase completed. Total cost: Rs. {total_cost}")
        
        return {
            "success": True,
            "message": "Purchase completed successfully",
            "data": {
                "crop": request.cropName,
                "quantity": request.quantity,
                "totalCost": round(total_cost, 2),
                "avgPricePerKg": round(total_cost / request.quantity, 2),
                "transactions": len(transactions)
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error in buy_crop: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/api/market/selling-history/{user_id}")
async def get_selling_history(user_id: str):
    """
    Get user's buying transaction history with complete buyer and seller information
    """
    try:
        # Get only buying history (when user bought crops)
        buying_history = list(buying_history_collection.find(
            {"buyerId": user_id}
        ).sort("date", DESCENDING).limit(50))
        
        # Format transactions with buyer and seller info
        all_transactions = []
        
        # Add buying transactions with complete information
        for h in buying_history:
            all_transactions.append({
                "_id": str(h['_id']),  # Serialize ObjectId for invoice download
                "crop": h['cropName'],
                "quantity": h['quantity'],
                "totalPrice": h['totalPrice'],
                "pricePerKg": h.get('pricePerKg', round(h['totalPrice'] / h['quantity'], 2)),
                "buyerName": h.get('buyerName', 'Unknown'),
                "sellerName": h.get('boughtFrom', 'Unknown'),
                "date": h['date'].strftime('%Y-%m-%d %H:%M'),
                "type": "bought",
                "typeLabel": "Bought from",
                "amountClass": "text-red-600",
                "icon": "fa-arrow-down"
            })
        
        # Calculate summary
        total_bought = sum(h['totalPrice'] for h in buying_history)
        
        return {
            "success": True,
            "data": all_transactions,
            "count": len(all_transactions),
            "summary": {
                "totalBought": round(total_bought, 2),
                "totalTransactions": len(buying_history)
            }
        }
        
    except Exception as e:
        print(f"❌ Error getting selling history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/api/market/selling-history/{user_id}")
async def get_purchase_history(user_id: str):
    """
    Get buyer's purchase history
    """
    try:
        history = list(db.purchase_history.find(
            {"buyerId": user_id}
        ).sort("purchaseDate", DESCENDING).limit(50))
        
        if not history:
            return {
                "success": True,
                "message": "No purchase history found",
                "data": []
            }
        
        # Format response
        formatted_history = [
            {
                "crop": h['cropName'],
                "quantity": h['quantity'],
                "totalCost": h['totalCost'],
                "avgPricePerKg": h['avgPricePerKg'],
                "date": h['purchaseDate'].strftime('%Y-%m-%d %H:%M'),
                "transactions": h.get('transactions', [])
            }
            for h in history
        ]
        
        return {
            "success": True,
            "data": formatted_history,
            "count": len(formatted_history),
            "totalSpent": sum(h['totalCost'] for h in formatted_history)
        }
        
    except Exception as e:
        print(f"❌ Error getting purchase history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/api/market/my-listings/{user_id}")
async def get_my_listings(user_id: str):
    """
    Get farmer's active market listings
    """
    try:
        listings = list(crop_trades_collection.find(
            {"farmerId": user_id, "status": "available"}
        ).sort("createdAt", DESCENDING))
        
        if not listings:
            return {
                "success": True,
                "message": "No active listings",
                "data": []
            }
        
        formatted_listings = [
            {
                "tradeId": str(l['_id']),
                "crop": l['cropName'],
                "quantity": l['quantity'],
                "costPerKg": l['costPerKg'],
                "msp": l.get('msp', l['costPerKg']),
                "totalValue": round(l['quantity'] * l['costPerKg'], 2),
                "listedOn": l['createdAt'].strftime('%Y-%m-%d %H:%M')
            }
            for l in listings
        ]
        
        return {
            "success": True,
            "data": formatted_listings,
            "count": len(formatted_listings),
            "totalValue": sum(l['totalValue'] for l in formatted_listings)
        }
        
    except Exception as e:
        print(f"❌ Error getting my listings: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/api/market/listing/{trade_id}")
async def remove_listing(trade_id: str, userId: str):
    """
    Remove a crop listing from marketplace
    """
    try:
        from bson.objectid import ObjectId
        
        # Find the listing
        listing = crop_trades_collection.find_one({"_id": ObjectId(trade_id)})
        
        if not listing:
            raise HTTPException(status_code=404, detail="Listing not found")
        
        # Verify ownership
        if listing['farmerId'] != userId:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        # Remove from trades
        crop_trades_collection.delete_one({"_id": ObjectId(trade_id)})
        
        # Update production quantity
        production_collection.update_one(
            {"crop": listing['cropName']},
            {
                "$inc": {"quantity": -listing['quantity']},
                "$set": {"updatedAt": datetime.utcnow()}
            }
        )
        
        return {
            "success": True,
            "message": "Listing removed successfully"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error removing listing: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# Export router
def get_router():
    return router
