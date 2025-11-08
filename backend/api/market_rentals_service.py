"""
Market Rentals Service - Equipment Rental Management
Handles equipment listings, bookings, and transaction history
"""
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional, List
from datetime import datetime, timedelta
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os
from dotenv import load_dotenv
from contextlib import asynccontextmanager

load_dotenv()

# MongoDB connection
MONGODB_URI = os.getenv("MONGODB_URI")
MONGODB_DB_NAME = os.getenv("MONGODB_DB_NAME", "farmwise_agricultural_ai")

mongo_client = None
db = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    global mongo_client, db
    try:
        mongo_client = AsyncIOMotorClient(MONGODB_URI)
        db = mongo_client[MONGODB_DB_NAME]
        
        # Create indexes for better query performance
        await db.equipment_rentals.create_index("userId")
        await db.equipment_rentals.create_index("status")
        await db.rental_transactions.create_index("renterId")
        await db.rental_transactions.create_index("ownerId")
        await db.rental_transactions.create_index("equipmentId")
        
        print(f"✅ MongoDB connected: {MONGODB_DB_NAME}")
        print("✅ Market Rentals Service ready!")
    except Exception as e:
        print(f"❌ MongoDB connection failed: {e}")
    
    yield
    
    # Shutdown
    if mongo_client:
        mongo_client.close()

app = FastAPI(title="Market Rentals Service", version="1.0.0", lifespan=lifespan)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== PYDANTIC MODELS ====================

class EquipmentRental(BaseModel):
    model_config = ConfigDict(json_schema_extra={
        "example": {
            "equipmentName": "John Deere Tractor 5050D",
            "description": "50 HP tractor with excellent fuel efficiency",
            "category": "Tractor",
            "pricePerDay": 2500.0,
            "location": "Punjab, India",
            "availability": True,
            "userId": "user_123",
            "userName": "Rajesh Kumar",
            "userEmail": "rajesh@example.com",
            "userPhone": "+91 9876543210",
            "specifications": {
                "horsepower": "50 HP",
                "fuelType": "Diesel",
                "condition": "Excellent"
            }
        }
    })
    
    equipmentName: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1, max_length=2000)
    category: str  # Tractor, Harvester, Plough, Sprayer, etc.
    pricePerDay: float = Field(..., gt=0)
    location: str
    availability: bool = True
    userId: str  # Owner's user ID
    userName: str  # Owner's name
    userEmail: EmailStr  # Owner's email
    userPhone: str  # Owner's phone
    imageUrl: Optional[str] = None
    specifications: Optional[dict] = {}

class RentalBooking(BaseModel):
    equipmentId: str
    renterId: str  # Person renting the equipment
    renterName: str
    renterEmail: EmailStr
    renterPhone: str
    startDate: str  # ISO format date
    endDate: str  # ISO format date
    totalDays: int = Field(..., gt=0)
    totalPrice: float = Field(..., gt=0)
    notes: Optional[str] = None

class TransactionUpdate(BaseModel):
    status: str  # pending, confirmed, completed, cancelled
    paymentStatus: Optional[str] = None  # pending, paid, refunded
    notes: Optional[str] = None

# ==================== HELPER FUNCTIONS ====================

def serialize_doc(doc):
    """Convert MongoDB document to JSON-serializable dict"""
    if doc is None:
        return None
    doc['_id'] = str(doc['_id'])
    if 'createdAt' in doc and hasattr(doc['createdAt'], 'isoformat'):
        doc['createdAt'] = doc['createdAt'].isoformat()
    if 'updatedAt' in doc and hasattr(doc['updatedAt'], 'isoformat'):
        doc['updatedAt'] = doc['updatedAt'].isoformat()
    return doc

# ==================== EQUIPMENT RENTAL ENDPOINTS ====================

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "Market Rentals",
        "mongodb": "connected" if db else "disconnected"
    }

@app.post("/api/rentals/post")
async def post_equipment(rental: EquipmentRental):
    """Post new equipment for rent"""
    try:
        rental_doc = rental.dict()
        rental_doc['status'] = 'active'
        rental_doc['createdAt'] = datetime.utcnow()
        rental_doc['updatedAt'] = datetime.utcnow()
        rental_doc['views'] = 0
        rental_doc['bookings'] = 0
        
        result = await db.equipment_rentals.insert_one(rental_doc)
        rental_doc['_id'] = str(result.inserted_id)
        
        print(f"✅ Equipment posted: {rental.equipmentName} by {rental.userName}")
        
        return {
            "success": True,
            "message": "Equipment posted successfully",
            "equipmentId": str(result.inserted_id),
            "equipment": serialize_doc(rental_doc)
        }
    except Exception as e:
        print(f"❌ Error posting equipment: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/rentals/browse")
async def browse_rentals(
    category: Optional[str] = None,
    location: Optional[str] = None,
    minPrice: Optional[float] = None,
    maxPrice: Optional[float] = None,
    available: bool = True
):
    """Browse available equipment rentals with filters"""
    try:
        query = {"status": "active"}
        
        if available:
            query["availability"] = True
        
        if category:
            query["category"] = category
        
        if location:
            query["location"] = {"$regex": location, "$options": "i"}
        
        if minPrice is not None or maxPrice is not None:
            query["pricePerDay"] = {}
            if minPrice is not None:
                query["pricePerDay"]["$gte"] = minPrice
            if maxPrice is not None:
                query["pricePerDay"]["$lte"] = maxPrice
        
        cursor = db.equipment_rentals.find(query).sort("createdAt", -1)
        rentals = []
        
        async for doc in cursor:
            rentals.append(serialize_doc(doc))
        
        return {
            "success": True,
            "count": len(rentals),
            "rentals": rentals
        }
    except Exception as e:
        print(f"❌ Error browsing rentals: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/rentals/{equipment_id}")
async def get_equipment_details(equipment_id: str):
    """Get detailed information about a specific equipment"""
    try:
        equipment = await db.equipment_rentals.find_one({"_id": ObjectId(equipment_id)})
        
        if not equipment:
            raise HTTPException(status_code=404, detail="Equipment not found")
        
        # Increment view count
        await db.equipment_rentals.update_one(
            {"_id": ObjectId(equipment_id)},
            {"$inc": {"views": 1}}
        )
        
        return {
            "success": True,
            "equipment": serialize_doc(equipment)
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error getting equipment details: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/rentals/user/{user_id}")
async def get_user_rentals(user_id: str):
    """Get all equipment posted by a specific user"""
    try:
        cursor = db.equipment_rentals.find({"userId": user_id}).sort("createdAt", -1)
        rentals = []
        
        async for doc in cursor:
            rentals.append(serialize_doc(doc))
        
        return {
            "success": True,
            "count": len(rentals),
            "rentals": rentals
        }
    except Exception as e:
        print(f"❌ Error getting user rentals: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.put("/api/rentals/{equipment_id}")
async def update_equipment(equipment_id: str, updates: dict):
    """Update equipment details"""
    try:
        updates['updatedAt'] = datetime.utcnow()
        
        result = await db.equipment_rentals.update_one(
            {"_id": ObjectId(equipment_id)},
            {"$set": updates}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Equipment not found")
        
        updated_equipment = await db.equipment_rentals.find_one({"_id": ObjectId(equipment_id)})
        
        return {
            "success": True,
            "message": "Equipment updated successfully",
            "equipment": serialize_doc(updated_equipment)
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error updating equipment: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/rentals/{equipment_id}")
async def delete_equipment(equipment_id: str, user_id: str):
    """Delete equipment listing (only owner can delete)"""
    try:
        equipment = await db.equipment_rentals.find_one({"_id": ObjectId(equipment_id)})
        
        if not equipment:
            raise HTTPException(status_code=404, detail="Equipment not found")
        
        if equipment['userId'] != user_id:
            raise HTTPException(status_code=403, detail="Unauthorized - Only owner can delete")
        
        # Soft delete - mark as inactive
        await db.equipment_rentals.update_one(
            {"_id": ObjectId(equipment_id)},
            {"$set": {"status": "deleted", "updatedAt": datetime.utcnow()}}
        )
        
        return {
            "success": True,
            "message": "Equipment listing deleted successfully"
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error deleting equipment: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ==================== BOOKING & TRANSACTION ENDPOINTS ====================

@app.post("/api/rentals/book")
async def book_equipment(booking: RentalBooking):
    """Book equipment for rent"""
    try:
        # Check if equipment exists and is available
        equipment = await db.equipment_rentals.find_one({"_id": ObjectId(booking.equipmentId)})
        
        if not equipment:
            raise HTTPException(status_code=404, detail="Equipment not found")
        
        if not equipment.get('availability', False):
            raise HTTPException(status_code=400, detail="Equipment not available")
        
        # Create transaction record
        transaction = {
            "equipmentId": booking.equipmentId,
            "equipmentName": equipment['equipmentName'],
            "category": equipment['category'],
            "pricePerDay": equipment['pricePerDay'],
            
            "ownerId": equipment['userId'],
            "ownerName": equipment['userName'],
            "ownerEmail": equipment['userEmail'],
            "ownerPhone": equipment['userPhone'],
            
            "renterId": booking.renterId,
            "renterName": booking.renterName,
            "renterEmail": booking.renterEmail,
            "renterPhone": booking.renterPhone,
            
            "startDate": booking.startDate,
            "endDate": booking.endDate,
            "totalDays": booking.totalDays,
            "totalPrice": booking.totalPrice,
            "notes": booking.notes,
            
            "status": "pending",
            "paymentStatus": "pending",
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow()
        }
        
        result = await db.rental_transactions.insert_one(transaction)
        transaction['_id'] = str(result.inserted_id)
        
        # Update equipment booking count
        await db.equipment_rentals.update_one(
            {"_id": ObjectId(booking.equipmentId)},
            {
                "$inc": {"bookings": 1},
                "$set": {"updatedAt": datetime.utcnow()}
            }
        )
        
        print(f"✅ Booking created: {equipment['equipmentName']} by {booking.renterName}")
        
        # TODO: Send email notifications to both owner and renter
        
        return {
            "success": True,
            "message": "Booking request submitted successfully",
            "transactionId": str(result.inserted_id),
            "transaction": serialize_doc(transaction)
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error creating booking: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/transactions/user/{user_id}")
async def get_user_transactions(user_id: str):
    """Get all transactions for a user (as renter or owner)"""
    try:
        # Find transactions where user is either renter or owner
        cursor = db.rental_transactions.find({
            "$or": [
                {"renterId": user_id},
                {"ownerId": user_id}
            ]
        }).sort("createdAt", -1)
        
        transactions = []
        async for doc in cursor:
            doc_serialized = serialize_doc(doc)
            # Add role for the user
            doc_serialized['userRole'] = 'renter' if doc['renterId'] == user_id else 'owner'
            transactions.append(doc_serialized)
        
        return {
            "success": True,
            "count": len(transactions),
            "transactions": transactions
        }
    except Exception as e:
        print(f"❌ Error getting user transactions: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/transactions/admin/all")
async def get_all_transactions(admin_id: str):
    """Get all transactions (admin only)"""
    try:
        # TODO: Add proper admin authentication check
        # For now, we'll return all transactions
        
        cursor = db.rental_transactions.find({}).sort("createdAt", -1)
        transactions = []
        
        async for doc in cursor:
            transactions.append(serialize_doc(doc))
        
        # Get statistics
        total_transactions = len(transactions)
        total_revenue = sum(t['totalPrice'] for t in transactions)
        pending_count = len([t for t in transactions if t['status'] == 'pending'])
        completed_count = len([t for t in transactions if t['status'] == 'completed'])
        
        return {
            "success": True,
            "statistics": {
                "totalTransactions": total_transactions,
                "totalRevenue": total_revenue,
                "pendingTransactions": pending_count,
                "completedTransactions": completed_count
            },
            "transactions": transactions
        }
    except Exception as e:
        print(f"❌ Error getting all transactions: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/transactions/{transaction_id}")
async def get_transaction_details(transaction_id: str, user_id: str):
    """Get detailed information about a transaction"""
    try:
        transaction = await db.rental_transactions.find_one({"_id": ObjectId(transaction_id)})
        
        if not transaction:
            raise HTTPException(status_code=404, detail="Transaction not found")
        
        # Check if user is authorized to view this transaction
        if transaction['renterId'] != user_id and transaction['ownerId'] != user_id:
            raise HTTPException(status_code=403, detail="Unauthorized to view this transaction")
        
        return {
            "success": True,
            "transaction": serialize_doc(transaction)
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error getting transaction details: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.put("/api/transactions/{transaction_id}/status")
async def update_transaction_status(
    transaction_id: str,
    update: TransactionUpdate,
    user_id: str
):
    """Update transaction status (owner can confirm/cancel, renter can cancel)"""
    try:
        transaction = await db.rental_transactions.find_one({"_id": ObjectId(transaction_id)})
        
        if not transaction:
            raise HTTPException(status_code=404, detail="Transaction not found")
        
        # Check authorization
        is_owner = transaction['ownerId'] == user_id
        is_renter = transaction['renterId'] == user_id
        
        if not (is_owner or is_renter):
            raise HTTPException(status_code=403, detail="Unauthorized")
        
        # Validate status update
        if update.status == 'confirmed' and not is_owner:
            raise HTTPException(status_code=403, detail="Only owner can confirm booking")
        
        updates = {
            "status": update.status,
            "updatedAt": datetime.utcnow()
        }
        
        if update.paymentStatus:
            updates["paymentStatus"] = update.paymentStatus
        
        if update.notes:
            updates["statusNotes"] = update.notes
        
        await db.rental_transactions.update_one(
            {"_id": ObjectId(transaction_id)},
            {"$set": updates}
        )
        
        updated_transaction = await db.rental_transactions.find_one({"_id": ObjectId(transaction_id)})
        
        print(f"✅ Transaction updated: {transaction_id} - Status: {update.status}")
        
        return {
            "success": True,
            "message": "Transaction updated successfully",
            "transaction": serialize_doc(updated_transaction)
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error updating transaction: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ==================== STATISTICS ENDPOINTS ====================

@app.get("/api/rentals/stats/overview")
async def get_rental_stats():
    """Get overview statistics for rentals"""
    try:
        total_equipment = await db.equipment_rentals.count_documents({"status": "active"})
        available_equipment = await db.equipment_rentals.count_documents({
            "status": "active",
            "availability": True
        })
        total_transactions = await db.rental_transactions.count_documents({})
        pending_transactions = await db.rental_transactions.count_documents({"status": "pending"})
        
        # Get category breakdown
        pipeline = [
            {"$match": {"status": "active"}},
            {"$group": {
                "_id": "$category",
                "count": {"$sum": 1}
            }}
        ]
        category_stats = []
        async for doc in db.equipment_rentals.aggregate(pipeline):
            category_stats.append({"category": doc['_id'], "count": doc['count']})
        
        return {
            "success": True,
            "stats": {
                "totalEquipment": total_equipment,
                "availableEquipment": available_equipment,
                "totalTransactions": total_transactions,
                "pendingTransactions": pending_transactions,
                "categoryBreakdown": category_stats
            }
        }
    except Exception as e:
        print(f"❌ Error getting stats: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    print("=" * 60)
    print("  MARKET RENTALS SERVICE")
    print("  Equipment Rental Management System")
    print("=" * 60)
    uvicorn.run(app, host="0.0.0.0", port=8004)
