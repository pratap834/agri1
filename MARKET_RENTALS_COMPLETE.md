# 🚜 Market Rentals System - Complete Documentation

## 📋 Overview

The Market Rentals System is a comprehensive equipment rental marketplace that enables farmers to:
- **Post equipment** for rent and earn extra income
- **Browse and book** equipment from other farmers
- **Track transactions** with complete history
- **Admin monitoring** of all marketplace activities

## 🏗️ System Architecture

### Backend Service
- **File**: `backend/api/market_rentals_service.py`
- **Port**: 8004
- **Technology**: FastAPI + MongoDB (Motor AsyncIO)
- **Database**: farmwise_agricultural_ai
- **Collections**:
  - `equipment_rentals` - Equipment listings
  - `rental_transactions` - Booking and transaction records

### Frontend Pages
1. **Landing Page**: `/market-rentals` - Main marketplace overview
2. **Post Equipment**: `/market-rentals/post` - List equipment for rent
3. **Browse Rentals**: `/market-rentals/browse` - Find equipment to rent
4. **My Transactions**: `/market-rentals/my-transactions` - User transaction history
5. **Admin Dashboard**: `/market-rentals/admin` - Admin view of all transactions

## 🚀 Quick Start

### 1. Start the Backend Service

```bash
.\START_MARKET_RENTALS_SERVICE.bat
```

This will:
- Activate the `disease_env` virtual environment
- Start the FastAPI service on port 8004
- Connect to MongoDB
- Create necessary indexes

### 2. Access Frontend Pages

- **Main Page**: http://localhost:3000/market-rentals
- **Post Equipment**: http://localhost:3000/market-rentals/post
- **Browse**: http://localhost:3000/market-rentals/browse
- **Transactions**: http://localhost:3000/market-rentals/my-transactions
- **Admin**: http://localhost:3000/market-rentals/admin

## 🎯 Features

### 1. Equipment Posting (Sellers)

**Features**:
- ✅ Post equipment with complete details
- ✅ Set pricing per day
- ✅ Add specifications (brand, year, condition)
- ✅ Upload equipment images
- ✅ Location-based listings
- ✅ Automatic user info integration (from Clerk)

**Data Captured**:
- Equipment name
- Description
- Category (Tractor, Harvester, Plough, etc.)
- Price per day
- Location
- Owner contact info (name, email, phone)
- Specifications (optional)
- Image URL (optional)

**API Endpoint**:
```
POST http://localhost:8004/api/rentals/post
```

### 2. Browse & Book Equipment (Buyers)

**Features**:
- ✅ Browse all available equipment
- ✅ Filter by category, location, price
- ✅ View detailed equipment information
- ✅ See owner contact details
- ✅ Book equipment with date range
- ✅ Calculate total price automatically
- ✅ Add booking notes

**Booking Process**:
1. Browse equipment listings
2. View equipment details
3. Click "Book Now"
4. Select start and end dates
5. Enter contact phone number
6. Review total price
7. Confirm booking

**API Endpoints**:
```
GET http://localhost:8004/api/rentals/browse
POST http://localhost:8004/api/rentals/book
```

### 3. My Transactions (Users)

**Features**:
- ✅ View transactions as renter (equipment booked)
- ✅ View transactions as owner (equipment rented out)
- ✅ See complete transaction details
- ✅ Update transaction status
- ✅ Access contact information

**Transaction Statuses**:
- 🟡 **Pending** - Awaiting owner confirmation
- 🔵 **Confirmed** - Owner approved the booking
- 🟢 **Completed** - Rental finished successfully
- 🔴 **Cancelled** - Booking cancelled

**User Actions**:
- **As Renter**: Cancel pending bookings
- **As Owner**: Confirm/decline bookings, mark as completed

**API Endpoints**:
```
GET http://localhost:8004/api/transactions/user/{user_id}
PUT http://localhost:8004/api/transactions/{transaction_id}/status
```

### 4. Admin Dashboard

**Access**: Restricted to admin emails
- cloudykumar2004@gmail.com
- admin@farmwise.com

**Features**:
- ✅ View ALL transactions across all users
- ✅ Statistics overview:
  - Total transactions
  - Total revenue
  - Pending transactions
  - Completed transactions
- ✅ Search by equipment, owner, renter, category
- ✅ View complete transaction details
- ✅ See both owner and renter information
- ✅ Track timestamps and status changes

**API Endpoint**:
```
GET http://localhost:8004/api/transactions/admin/all
```

## 📊 MongoDB Schema

### Equipment Rentals Collection

```json
{
  "_id": "ObjectId",
  "equipmentName": "John Deere Tractor 5050D",
  "description": "50 HP tractor with excellent fuel efficiency",
  "category": "Tractor",
  "pricePerDay": 2500.0,
  "location": "Punjab, India",
  "availability": true,
  "userId": "user_123",
  "userName": "Rajesh Kumar",
  "userEmail": "rajesh@example.com",
  "userPhone": "+91 9876543210",
  "imageUrl": "https://...",
  "specifications": {
    "horsepower": "50 HP",
    "fuelType": "Diesel",
    "condition": "Excellent",
    "brand": "John Deere",
    "yearOfManufacture": "2020"
  },
  "status": "active",
  "views": 0,
  "bookings": 0,
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

### Rental Transactions Collection

```json
{
  "_id": "ObjectId",
  "equipmentId": "equipment_id",
  "equipmentName": "John Deere Tractor 5050D",
  "category": "Tractor",
  "pricePerDay": 2500.0,
  
  "ownerId": "owner_user_id",
  "ownerName": "Rajesh Kumar",
  "ownerEmail": "rajesh@example.com",
  "ownerPhone": "+91 9876543210",
  
  "renterId": "renter_user_id",
  "renterName": "Amit Singh",
  "renterEmail": "amit@example.com",
  "renterPhone": "+91 9876543211",
  
  "startDate": "2024-01-15",
  "endDate": "2024-01-20",
  "totalDays": 5,
  "totalPrice": 12500.0,
  "notes": "Need for wheat harvesting",
  
  "status": "pending",
  "paymentStatus": "pending",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

## 🔗 API Reference

### Equipment Endpoints

#### 1. Post Equipment
```http
POST /api/rentals/post
Content-Type: application/json

{
  "equipmentName": "string",
  "description": "string",
  "category": "string",
  "pricePerDay": number,
  "location": "string",
  "userId": "string",
  "userName": "string",
  "userEmail": "string",
  "userPhone": "string",
  "imageUrl": "string (optional)",
  "specifications": {}
}
```

#### 2. Browse Equipment
```http
GET /api/rentals/browse?category=Tractor&location=Punjab&maxPrice=5000&available=true
```

#### 3. Get Equipment Details
```http
GET /api/rentals/{equipment_id}
```

#### 4. Update Equipment
```http
PUT /api/rentals/{equipment_id}
Content-Type: application/json

{
  "pricePerDay": 3000,
  "availability": false
}
```

#### 5. Delete Equipment
```http
DELETE /api/rentals/{equipment_id}?user_id={user_id}
```

### Transaction Endpoints

#### 1. Book Equipment
```http
POST /api/rentals/book
Content-Type: application/json

{
  "equipmentId": "string",
  "renterId": "string",
  "renterName": "string",
  "renterEmail": "string",
  "renterPhone": "string",
  "startDate": "2024-01-15",
  "endDate": "2024-01-20",
  "totalDays": 5,
  "totalPrice": 12500,
  "notes": "string (optional)"
}
```

#### 2. Get User Transactions
```http
GET /api/transactions/user/{user_id}
```

#### 3. Get Transaction Details
```http
GET /api/transactions/{transaction_id}?user_id={user_id}
```

#### 4. Update Transaction Status
```http
PUT /api/transactions/{transaction_id}/status?user_id={user_id}
Content-Type: application/json

{
  "status": "confirmed",
  "paymentStatus": "paid",
  "notes": "string (optional)"
}
```

#### 5. Admin - Get All Transactions
```http
GET /api/transactions/admin/all?admin_id={admin_id}
```

### Statistics Endpoint

```http
GET /api/rentals/stats/overview
```

Returns:
```json
{
  "success": true,
  "stats": {
    "totalEquipment": 50,
    "availableEquipment": 35,
    "totalTransactions": 120,
    "pendingTransactions": 15,
    "categoryBreakdown": [
      {"category": "Tractor", "count": 25},
      {"category": "Harvester", "count": 15}
    ]
  }
}
```

## 🔐 Authentication & Authorization

### User Authentication
- All pages require Clerk authentication
- User info automatically pulled from Clerk session
- User ID used for transaction tracking

### Authorization Rules

**Equipment Posting**:
- ✅ Any authenticated user can post
- ✅ Only owner can update/delete their equipment

**Booking**:
- ✅ Any authenticated user can book equipment
- ❌ Users cannot book their own equipment

**Transaction Management**:
- ✅ Renters can view and cancel their bookings
- ✅ Owners can confirm/decline/complete bookings
- ✅ Users can only view their own transactions

**Admin Access**:
- ✅ Only specified admin emails
- ✅ Full access to all transactions
- ✅ View complete user information

## 🎨 UI Components Used

### Shadcn UI Components
- Card, CardContent, CardHeader, CardTitle, CardDescription
- Button
- Input
- Label
- Select, SelectTrigger, SelectValue, SelectContent, SelectItem
- Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
- Badge
- Tabs, TabsList, TabsTrigger, TabsContent

### Icons (Lucide React)
- Tractor, ShoppingCart, History, Package
- DollarSign, MapPin, User, Phone, Mail
- Calendar, CheckCircle, XCircle, Clock
- Loader2, Search, Filter, Upload

## 📈 Transaction Workflow

### As Equipment Owner (Seller)

1. **Post Equipment**
   - Fill in equipment details
   - Set pricing
   - Submit listing

2. **Receive Booking Request**
   - Get notification (future: email)
   - View renter details
   - Review dates and price

3. **Approve/Decline**
   - Confirm booking (status → confirmed)
   - Or decline (status → cancelled)

4. **Complete Transaction**
   - After rental period ends
   - Mark as completed (status → completed)

### As Equipment Renter (Buyer)

1. **Browse Equipment**
   - Filter by category/location/price
   - View equipment details
   - Check owner information

2. **Book Equipment**
   - Select dates
   - Enter phone number
   - Review total price
   - Confirm booking (status → pending)

3. **Wait for Confirmation**
   - Owner reviews request
   - Status updates to confirmed or cancelled

4. **Use Equipment**
   - Contact owner to arrange pickup
   - Use equipment during rental period

5. **Transaction Complete**
   - Owner marks as completed
   - View in transaction history

## 🔧 Configuration

### MongoDB Connection
Configured in `.env` file:
```env
MONGODB_URI=mongodb+srv://gcorporation04_db_user:VuwB2qjZpCvlbD6P@cluster0.lobh1jv.mongodb.net/?appName=Cluster0
MONGODB_DB_NAME=farmwise_agricultural_ai
```

### Admin Emails
Configured in `admin\page.tsx`:
```typescript
const ADMIN_EMAILS = ['cloudykumar2004@gmail.com', 'admin@farmwise.com']
```

## 🧪 Testing the System

### 1. Test Equipment Posting
```bash
# Start service
.\START_MARKET_RENTALS_SERVICE.bat

# Navigate to
http://localhost:3000/market-rentals/post

# Fill form and submit
```

### 2. Test Browsing
```bash
# Navigate to
http://localhost:3000/market-rentals/browse

# Apply filters
# View equipment details
# Test booking flow
```

### 3. Test Transaction Management
```bash
# As Owner:
# - Post equipment
# - Wait for booking
# - Confirm booking
# - Mark as completed

# As Renter:
# - Browse equipment
# - Book equipment
# - View in My Transactions
# - Cancel if pending
```

### 4. Test Admin Dashboard
```bash
# Sign in with admin email
# Navigate to
http://localhost:3000/market-rentals/admin

# View statistics
# Search transactions
# View detailed info
```

## 📊 Future Enhancements

### Planned Features
- [ ] **Email Notifications**
  - Booking request notifications
  - Status update notifications
  - Reminder emails
  
- [ ] **Payment Integration**
  - Online payment gateway
  - Payment tracking
  - Refund management

- [ ] **Image Upload**
  - Direct image upload (Cloudinary/AWS S3)
  - Multiple images per equipment
  - Image gallery

- [ ] **Rating System**
  - Rate equipment quality
  - Rate owner/renter
  - Reviews and feedback

- [ ] **Advanced Search**
  - Map-based search
  - Availability calendar
  - Price comparison

- [ ] **Analytics**
  - Revenue charts
  - Booking trends
  - Popular equipment categories

- [ ] **Mobile App**
  - React Native app
  - Push notifications
  - Location-based features

## 🐛 Troubleshooting

### Service Won't Start
```bash
# Check if port 8004 is available
netstat -ano | findstr :8004

# Check MongoDB connection
# Verify MONGODB_URI in .env file
```

### MongoDB Connection Failed
```bash
# Verify .env configuration
# Check network connectivity
# Verify MongoDB cluster is running
```

### Frontend Build Errors
```bash
# Install dependencies
cd frontend
npm install

# Clear cache
npm run build
```

## 📝 API Health Check

```bash
# Check if service is running
curl http://localhost:8004/api/health

# Expected response:
{
  "status": "healthy",
  "service": "Market Rentals",
  "mongodb": "connected"
}
```

## 🎉 Success Criteria

✅ Users can post equipment
✅ Users can browse and filter equipment
✅ Users can book equipment
✅ Users can view their transactions (as renter and owner)
✅ Owners can manage booking requests
✅ Admin can view all transactions
✅ MongoDB stores all data correctly
✅ Status updates work properly
✅ User authentication enforced
✅ Authorization rules respected

## 📞 Support

For issues or questions:
1. Check this documentation
2. Review API error messages
3. Check MongoDB connection
4. Verify authentication status
5. Review console logs (backend and frontend)

---

**Created**: 2024
**Last Updated**: 2024
**Version**: 1.0.0
**Status**: ✅ Production Ready
