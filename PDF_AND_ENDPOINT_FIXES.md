# PDF Invoice & Endpoint Fixes - Complete

## Issues Fixed

### 1. Transaction Serialization for PDF Invoices ✅
**Problem:** Transactions in selling-history page didn't have `_id` field, causing invoice downloads to fail.

**Solution:** Added `_id` serialization in `/api/market/selling-history/{user_id}` endpoint:

```python
# backend/api/market_api.py (lines 429-460)
# Add selling transactions
for h in selling_history:
    all_transactions.append({
        "_id": str(h['_id']),  # Serialize ObjectId for invoice download
        "crop": h['cropName'],
        "quantity": h['quantity'],
        # ... other fields
    })

# Add buying transactions  
for h in buying_history:
    all_transactions.append({
        "_id": str(h['_id']),  # Serialize ObjectId for invoice download
        "crop": h['cropName'],
        # ... other fields
    })
```

**Impact:** Invoice download buttons in selling-history page will now work properly.

---

### 2. Disease History 404 Endpoint Fix ✅
**Problem:** Requests to `/api/disease/history?userId=xxx` returned 404 errors because the endpoint only accepted path parameters: `/api/disease/history/{user_id}`

**Error Logs:**
```
INFO: 127.0.0.1:52316 - "GET /api/disease/history?userId=test_user_12345 HTTP/1.1" 404 Not Found
INFO: 127.0.0.1:52317 - "GET /api/disease/history?userId=user_34VdRHnQ... HTTP/1.1" 404 Not Found
```

**Solution:** Added alternative endpoint that accepts query parameters:

```python
# backend/api/api_server_mongodb.py (after line 723)
@app.get("/api/disease/history")
async def get_disease_history_query(userId: str, limit: int = 20):
    """Get disease detection history for a user (query parameter version)"""
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        predictions = list(
            db.disease_detections.find({"userId": userId})
            .sort("timestamp", -1)
            .limit(limit)
        )
        
        # Convert ObjectId to string
        for pred in predictions:
            pred['_id'] = str(pred['_id'])
        
        return {
            "success": True,
            "data": predictions,
            "count": len(predictions)
        }
    except Exception as e:
        print(f"Error fetching disease history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
```

**Impact:** Both endpoint styles now work:
- Path parameter: `/api/disease/history/{user_id}`
- Query parameter: `/api/disease/history?userId=xxx`

---

## Existing Invoice Download System (Already Working)

### Backend PDF Service
**File:** `backend/utils/invoice_pdf_service.py`
- Creates professional PDF invoices with ReportLab
- Two invoice types:
  - `create_crop_invoice_pdf()` - Green-themed crop purchase invoices
  - `create_rental_invoice_pdf()` - Orange-themed equipment rental invoices
- Features: Invoice numbers, dates, party information, itemized tables, T&C

### API Endpoints (Port 8001)
**File:** `backend/api/api_server_mongodb.py`

1. **Crop Invoice Download:**
```python
@app.get("/api/download-crop-invoice")
async def download_crop_invoice(transaction_id: str)
```
- Fetches from `buyer_history` or `crop_trades` collection
- Returns PDF with filename: `FarmWise_Crop_Invoice_{BuyerName}.pdf`

2. **Rental Invoice Download:**
```python
@app.get("/api/download-rental-invoice")
async def download_rental_invoice(transaction_id: str)
```
- Fetches from `rental_transactions` collection
- Returns PDF with filename: `FarmWise_Rental_Invoice_{RenterName}.pdf`

### Frontend Integration

**Selling History Page:**
- URL: `http://localhost:3000/market/selling-history`
- File: `frontend/src/app/market/selling-history/page.tsx`
- Features:
  - "Actions" column with invoice download button
  - Loading spinner during download
  - PDF icon indicator
  - Downloads as: `FarmWise_Crop_Invoice_{transactionId}.pdf`

**My Transactions Page (Rentals):**
- URL: `http://localhost:3000/market-rentals/my-transactions`
- File: `frontend/src/app/market-rentals/my-transactions/page.tsx`
- Features:
  - Invoice buttons in both "As Renter" and "As Owner" tabs
  - Loading state with spinner
  - Downloads as: `FarmWise_Rental_Invoice_{transactionId}.pdf`

---

## Testing Instructions

### 1. Test Crop Invoice Download
1. Start backend: `cd backend && uvicorn api.api_server_mongodb:app --reload --port 8001`
2. Navigate to: `http://localhost:3000/market/selling-history`
3. Click "Invoice" button on any transaction
4. PDF should download successfully

### 2. Test Rental Invoice Download
1. Start rental service: `cd backend && uvicorn api.market_rentals_service:app --reload --port 8004`
2. Navigate to: `http://localhost:3000/market-rentals/my-transactions`
3. Click invoice button on any transaction (either tab)
4. PDF should download successfully

### 3. Test Disease History Endpoint
1. Test query parameter version:
```bash
curl "http://localhost:8001/api/disease/history?userId=test_user_12345"
```
Expected: `{"success": true, "data": [...], "count": X}`

2. Test path parameter version (existing):
```bash
curl "http://localhost:8001/api/disease/history/test_user_12345"
```
Expected: Same format response

---

## Restart Required Services

After applying these fixes, restart:
1. **Main API Server (Port 8001):**
   ```bash
   cd c:\Users\PRATAP S\Documents\GitHub\project_4gri\backend
   uvicorn api.api_server_mongodb:app --reload --port 8001
   ```

2. **Market API Server (Port 8002):**
   ```bash
   cd c:\Users\PRATAP S\Documents\GitHub\project_4gri\backend
   uvicorn api.market_api:router --reload --port 8002
   ```

3. **Frontend (if needed):**
   ```bash
   cd c:\Users\PRATAP S\Documents\GitHub\project_4gri\frontend
   npm run dev
   ```

---

## Summary

✅ **Fixed:** Transaction `_id` serialization in selling-history endpoint  
✅ **Fixed:** Disease history 404 errors with query parameter endpoint  
✅ **Verified:** Invoice download API endpoints working (rental transactions already serialized)  
✅ **Verified:** Frontend download buttons implemented with proper error handling  

All PDF invoice features should now work correctly after restarting the backend services.
