# 🧪 QUICK TEST GUIDE - Scheme Application Email Workflow

## Prerequisites ✅
- Backend server running: `python backend/api/api_server_mongodb.py`
- Frontend running: `npm run dev` in frontend folder
- MongoDB connected
- Email: cloudykumar2004@gmail.com configured

---

## Test Steps (5 Minutes)

### 1️⃣ Submit Application (2 emails expected)
```
URL: http://localhost:3000/schemes
1. Click "Apply Now" on any scheme
2. Fill form with YOUR EMAIL
3. Submit

CHECK EMAILS:
✓ Your inbox: "Scheme Application Submitted - Pending Review"
✓ Admin inbox (pratapsubramani@gmail.com): "New Scheme Application - ..."
```

### 2️⃣ Admin Reviews - Under Review (1 email expected)
```
URL: http://localhost:3000/admin/scheme-applications
1. Login as admin (pratapsubramani@gmail.com)
2. Click "Review Application"
3. Select "Under Review"
4. Add remarks: "Verifying documents. Will update in 2-3 days."
5. Submit

CHECK EMAIL:
✓ Your inbox: "Scheme Application Under Review - ..."
   Should have 🔍 icon and admin remarks
```

### 3️⃣ Admin Approves (1 email expected)
```
Same page
1. Click "Review Application" again
2. Select "Approved"
3. Add remarks: "Approved! Payment of ₹6,000 in 7-10 days."
4. Submit

CHECK EMAIL:
✓ Your inbox: "Scheme Application Approved - ..."
   Should have ✅ icon and "Next Steps" section
```

### 4️⃣ Test Rejection (Optional)
```
Submit new application, then reject it
1. Admin selects "Rejected"
2. Add remarks: "Missing land certificate. Reapply after submission."
3. Submit

CHECK EMAIL:
✓ Your inbox: "Scheme Application Rejected - ..."
   Should have ❌ icon and NO "Next Steps" section
```

---

## Email Checklist ✓

### All Emails Should Have:
- [ ] Correct recipient email
- [ ] Professional formatting
- [ ] Farmer name correct
- [ ] Scheme name correct
- [ ] All details accurate

### Status Emails Should Have:
- [ ] Status icon (🔍/✅/❌)
- [ ] "is currently under review" OR "has been APPROVED ✅" OR "has been REJECTED ❌"
- [ ] Admin remarks visible
- [ ] Reviewed by name
- [ ] Reviewed date

### Approval Email Should Have:
- [ ] "Next Steps:" section

### Rejection Email Should NOT Have:
- [ ] NO "Next Steps:" section

---

## Quick URLs

- **Apply:** http://localhost:3000/schemes
- **My Applications:** http://localhost:3000/schemes/applied
- **Profile:** http://localhost:3000/profile
- **Admin Review:** http://localhost:3000/admin/scheme-applications

---

## Troubleshooting

**Email not received?**
→ Check spam folder
→ Wait 1-2 minutes
→ Check backend terminal for errors

**Wrong info in email?**
→ Verify form data was correct
→ Check application ID in database

**Can't access admin page?**
→ Must login with pratapsubramani@gmail.com

---

## Expected Total Emails

**Complete Test:** 4-5 emails
1. User confirmation (submit)
2. Admin notification (submit)
3. User update (under review)
4. User update (approved/rejected)
5. (Optional) Second test

---

## Success = All emails received with correct info! 🎉
