# Quick Test Guide - PDF Invoice & Endpoint Fixes

## ✅ Fixed Issues Summary

1. **Transaction Serialization** - Added `_id` field to selling-history transactions
2. **Disease History 404** - Added query parameter endpoint `/api/disease/history?userId=xxx`
3. **Navigation Cleanup** - Completed earlier (removed dashboard buttons from 3 sub-pages)

---

## 🧪 Testing Steps

### Test 1: Crop Invoice Download (Selling History)
1. Open browser: `http://localhost:3000/market/selling-history`
2. Wait for transactions to load
3. Click the **"Invoice"** button (📄 PDF icon) on any transaction
4. **Expected Result:** PDF downloads with name like `FarmWise_Crop_Invoice_67abcd1234ef.pdf`

**If it fails:**
- Check browser console for errors
- Verify backend is running on port 8001
- Check if transaction has valid `_id` in response

---

### Test 2: Rental Invoice Download (My Transactions)
1. Open browser: `http://localhost:3000/market-rentals/my-transactions`
2. Switch between "As Renter" and "As Owner" tabs
3. Click invoice button (💳 with spinner when loading) on any transaction
4. **Expected Result:** PDF downloads with name like `FarmWise_Rental_Invoice_67xyz9876ab.pdf`

**If it fails:**
- Check browser console for errors
- Verify rental service is running on port 8004
- Ensure transaction ID exists in rental_transactions collection

---

### Test 3: Disease History Endpoint (Query Parameter)
Open PowerShell and run:

```powershell
# Test query parameter version (newly fixed)
curl "http://localhost:8001/api/disease/history?userId=test_user_12345"

# Test path parameter version (existing)
curl "http://localhost:8001/api/disease/history/test_user_12345"
```

**Expected Response (both):**
```json
{
  "success": true,
  "data": [...],  // Array of disease detections
  "count": 0      // Or actual count
}
```

**NOT 404!** ✅

---

### Test 4: Navigation Structure (Already Fixed)
1. Go to: `http://localhost:3000/market-rentals`
2. **Should see:** "Back to Dashboard" button (🏠 Home icon)
3. Click "Post Equipment" or "Browse Equipment" or "My Transactions"
4. **Should NOT see:** "Back to Dashboard" button on these pages
5. **Should see:** "Back to Market Rentals" button only

---

## 🔍 Debugging Tips

### If PDF download shows "Failed to download invoice":

**Check Backend Logs:**
```powershell
# Look for these log messages in backend terminal:
📥 Crop Invoice Download Request:
  Transaction ID: 67abcd1234ef
✓ Transaction found: Rice
🔄 Generating invoice PDF...
✓ PDF generated, size: 45678 bytes
✓ Filename: FarmWise_Crop_Invoice_Farmer123.pdf
✓ Sending PDF response
```

**Common Issues:**
1. **Invalid Transaction ID** - Transaction not found in database
2. **Missing reportlab** - Run: `pip install reportlab`
3. **CORS Error** - Check if backend allows frontend origin
4. **Port mismatch** - Verify services are on correct ports:
   - Main API: 8001
   - Market API: 8002
   - Rentals API: 8004

---

### If Disease History returns 404:

**Check Endpoint URL:**
- ❌ WRONG: `/api/disease/history?user_id=xxx` (wrong parameter name)
- ✅ CORRECT: `/api/disease/history?userId=xxx` (camelCase)

**Test Database Collection:**
```javascript
// In MongoDB Compass or shell
db.disease_detections.findOne({"userId": "test_user_12345"})
```

---

## 🚀 Services That Should Be Running

```powershell
# Check running services
Get-Process python | Select-Object Id, Path
```

**Required Services:**
1. **Port 8001** - Main API (api_server_mongodb.py) ✅ CRITICAL
2. **Port 8002** - Market API (market_api.py) ✅ CRITICAL  
3. **Port 8004** - Rentals API (market_rentals_service.py) ✅ CRITICAL
4. **Port 3000** - Frontend (Next.js) ✅ CRITICAL

**Optional Services:**
- Port 8003 - Disease Detection Service
- Port 8005 - Quantum Disease Service
- Port 8006 - Advanced Disease Service

---

## 📊 Success Criteria

✅ **All tests pass if:**
1. Crop invoice downloads successfully from selling-history
2. Rental invoice downloads successfully from my-transactions
3. Disease history endpoint returns 200 (not 404)
4. Navigation buttons are in correct locations
5. No console errors in browser or backend

---

## 🆘 Need Help?

**If invoice download still fails after fixes:**
1. Check if backend auto-reloaded (look for "Application startup complete" in terminal)
2. Manually restart backend services (kill and restart)
3. Clear browser cache and reload page
4. Check MongoDB collections have actual data:
   - `buyer_history` or `crop_trades` for crop invoices
   - `rental_transactions` for rental invoices

**If disease history still 404:**
1. Verify you're using the correct parameter name: `userId` (not `user_id`)
2. Check backend logs for error messages
3. Ensure database connection is active
4. Test with a valid user ID that exists in `disease_detections` collection

---

**Last Updated:** After serialization and endpoint fixes  
**Status:** Ready for testing ✅
