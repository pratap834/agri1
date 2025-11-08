# Email Workflow Verification Guide

## Overview
This guide helps you manually test the complete scheme application email workflow.

## Prerequisites
✅ Backend server running on port 8001
✅ MongoDB connected
✅ Email service configured (SMTP: cloudykumar2004@gmail.com)

## Email Workflow to Test

### **1. Application Submission Emails (2 Emails)**

**When:** User clicks "Apply Now" and submits the scheme application form

**Email 1 - To User:**
- **To:** User's email address
- **Subject:** `Scheme Application Submitted - Pending Review`
- **Content Should Include:**
  - Greeting with farmer name
  - Confirmation message
  - Application ID
  - Scheme name
  - Land area, crop type, district/village
  - Status: Pending Review
  - Message about notification when reviewed
  
**Email 2 - To Admin:**
- **To:** pratapsubramani@gmail.com
- **Subject:** `New Scheme Application - [Scheme Name] - [Farmer Name]`
- **Content Should Include:**
  - "New Scheme Application Received" header
  - All application details (farmer name, email, phone, scheme, land, crop, bank, aadhar)
  - Applied date
  - Status: Pending Review
  - Action required message

---

### **2. Admin Review - Under Review (1 Email)**

**When:** Admin changes status to "Under Review" with remarks

**Email to User:**
- **To:** User's email address
- **Subject:** `Scheme Application Under Review - [Scheme Name]`
- **Content Should Include:**
  - 🔍 Icon/emoji indicator
  - "is currently under review" message
  - Application ID
  - All application details
  - Status: Under Review
  - Reviewed by: Admin name
  - Reviewed date/time
  - Admin remarks (detailed message about verification process)

---

### **3. Admin Approval (1 Email)**

**When:** Admin approves application with remarks

**Email to User:**
- **To:** User's email address
- **Subject:** `Scheme Application Approved - [Scheme Name]`
- **Content Should Include:**
  - ✅ Icon/emoji indicator
  - "has been APPROVED ✅" message (with checkmark in text)
  - All application details
  - Status: Approved
  - Reviewed by: Admin name
  - Reviewed date/time
  - Admin remarks (congratulations, payment timeline, next steps)
  - **"Next Steps:"** section with instructions

---

### **4. Admin Rejection (1 Email)**

**When:** Admin rejects application with remarks

**Email to User:**
- **To:** User's email address
- **Subject:** `Scheme Application Rejected - [Scheme Name]`
- **Content Should Include:**
  - ❌ Icon/emoji indicator
  - "has been REJECTED ❌" message (with X in text)
  - All application details
  - Status: Rejected
  - Reviewed by: Admin name
  - Reviewed date/time
  - Admin remarks (reason for rejection, missing documents, reapplication guidance)
  - **NO** "Next Steps" section (only for approved applications)

---

## How to Test

### Step 1: Apply for a Scheme
1. Navigate to http://localhost:3000/schemes
2. Click "Apply Now" on any scheme
3. Fill out the complete application form:
   - Use your real email to receive emails
   - Fill all required fields
   - Add meaningful remarks
4. Click "Submit Application"
5. Check success message

**✓ Verify Emails:**
- Check your inbox for "Scheme Application Submitted - Pending Review"
- Check pratapsubramani@gmail.com for "New Scheme Application - ..."
- Both emails should have all correct details

---

### Step 2: Admin Reviews (Under Review)
1. Navigate to http://localhost:3000/admin/dashboard
2. Click "Review Scheme Applications" button
3. Select "Pending" filter
4. Click "Review Application" on the submitted application
5. Select "Under Review" status
6. Enter remarks: "Your application is being reviewed by our team. We will verify your land records and eligibility. Expected completion: 2-3 business days."
7. Click "Submit Review & Send Email"

**✓ Verify Email:**
- Check user's inbox for "Scheme Application Under Review - ..."
- Email should have 🔍 icon
- Email should show "is currently under review"
- Admin remarks should be clearly visible

---

### Step 3: Admin Approves
1. Still in admin scheme applications page
2. Select "Under Review" filter
3. Click "Review Application" again
4. Select "Approved" status
5. Enter remarks: "Congratulations! Your application has been approved. Your subsidy of ₹6,000 will be credited to your bank account within 7-10 business days. Please ensure your bank account is active."
6. Click "Submit Review & Send Email"

**✓ Verify Email:**
- Check user's inbox for "Scheme Application Approved - ..."
- Email should have ✅ icon
- Email should show "has been APPROVED ✅"
- Admin remarks should be clearly visible
- Should include "Next Steps:" section

---

### Step 4: Test Rejection (Optional)
1. Submit another application (same process as Step 1)
2. Admin reviews it
3. Select "Rejected" status
4. Enter remarks: "Your application has been rejected due to incomplete documentation. Missing: Recent land ownership certificate. You can reapply after submitting required documents."
5. Click "Submit Review & Send Email"

**✓ Verify Email:**
- Check user's inbox for "Scheme Application Rejected - ..."
- Email should have ❌ icon
- Email should show "has been REJECTED ❌"
- Admin remarks should explain rejection reason
- Should NOT include "Next Steps:" section

---

## Email Content Checklist

Use this checklist to verify each email:

### General (All Emails)
- [ ] Professional formatting (clean, readable)
- [ ] Correct recipient email
- [ ] Accurate subject line
- [ ] Farmer name spelled correctly
- [ ] Scheme name correct
- [ ] Application ID matches database

### User Confirmation Email
- [ ] Contains all application details
- [ ] Status shows "Pending Review"
- [ ] Mentions checking profile/applied schemes page

### Admin Notification Email
- [ ] Sent to pratapsubramani@gmail.com
- [ ] Contains ALL fields (name, email, phone, bank, aadhar, etc.)
- [ ] Has "Action Required" message
- [ ] Professional tone

### Status Update Emails
- [ ] Correct status icon (🔍, ✅, or ❌)
- [ ] Status message matches icon
- [ ] Reviewed by name shown
- [ ] Reviewed date/time shown
- [ ] Admin remarks clearly displayed
- [ ] Application details accurate

### Approval Email Specific
- [ ] Has "Next Steps" section
- [ ] Includes follow-up instructions
- [ ] Positive, congratulatory tone

### Rejection Email Specific
- [ ] NO "Next Steps" section
- [ ] Clear reason for rejection
- [ ] Guidance for reapplication if applicable
- [ ] Professional, helpful tone

---

## Troubleshooting

### Email Not Received
1. Check spam/junk folder
2. Wait 1-2 minutes (SMTP can be slow)
3. Verify email address is correct in form
4. Check backend logs for email errors

### Wrong Information in Email
1. Check if form data was entered correctly
2. Verify backend endpoint is fetching correct application
3. Check application ID matches in database

### Email Formatting Issues
1. Most email clients support HTML
2. If plain text shown, check email client settings
3. Icons (emoji) should display in all modern email clients

---

## Quick Test URLs

- **Main App:** http://localhost:3000
- **Schemes Page:** http://localhost:3000/schemes
- **Apply Form:** http://localhost:3000/schemes/apply?scheme=[name]
- **Profile (My Applications):** http://localhost:3000/profile
- **Applied Schemes:** http://localhost:3000/schemes/applied
- **Admin Dashboard:** http://localhost:3000/admin/dashboard
- **Admin Scheme Review:** http://localhost:3000/admin/scheme-applications

---

## Expected Results Summary

**Total Emails for Complete Test:** 4-5 emails
1. User confirmation (application submitted)
2. Admin notification (new application)
3. User update (under review)
4. User update (approved OR rejected)
5. (Optional) Second rejection test

**All emails should:**
- Arrive within 1-2 minutes
- Have correct information
- Be professionally formatted
- Include appropriate icons/indicators
- Match the status/action taken

---

## Success Criteria

✅ All emails received in correct inbox
✅ All subject lines correct
✅ All email content accurate
✅ Status icons/emojis display correctly
✅ Admin remarks clearly visible
✅ No formatting issues
✅ Professional appearance
✅ All links/IDs correct

If all criteria met: **EMAIL WORKFLOW IS WORKING PERFECTLY! 🎉**
