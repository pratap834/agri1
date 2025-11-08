"""
Test Script for Scheme Application Email Workflow

This script tests the complete email workflow:
1. User applies for a scheme
2. User receives confirmation email
3. Admin receives notification email
4. Admin reviews and approves/rejects
5. User receives status update email

Run this after starting the backend server.
"""

import requests
import json
import time
from datetime import datetime

BASE_URL = "http://localhost:8001"

def print_step(step_num, description):
    print("\n" + "="*80)
    print(f"STEP {step_num}: {description}")
    print("="*80)

def test_email_workflow():
    print("\n" + "*"*80)
    print("SCHEME APPLICATION EMAIL WORKFLOW TEST")
    print("*"*80)
    
    # Test data
    test_user_id = "test_user_12345"
    test_application = {
        "userId": test_user_id,
        "farmerName": "Test Farmer Kumar",
        "userEmail": "pratapsubramani@gmail.com",  # Using admin email for testing
        "userPhone": "+91 9876543210",
        "schemeName": "PM-KISAN Scheme",
        "landArea": "5.5",
        "cropType": "Rice",
        "district": "Coimbatore",
        "village": "Test Village",
        "bankAccountNo": "1234567890123456",
        "aadharNumber": "1234-5678-9012",
        "remarks": "This is a test application for email workflow verification",
        "status": "Pending",
        "appliedDate": datetime.now().strftime("%Y-%m-%d")
    }
    
    # STEP 1: Submit Application
    print_step(1, "Submitting Scheme Application")
    print(f"Farmer: {test_application['farmerName']}")
    print(f"Email: {test_application['userEmail']}")
    print(f"Scheme: {test_application['schemeName']}")
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/schemes/apply",
            json=test_application
        )
        response.raise_for_status()
        result = response.json()
        
        print("✅ Application submitted successfully!")
        print(f"Application ID: {result.get('applicationId')}")
        application_id = result.get('applicationId')
        
        print("\n📧 EMAIL CHECK 1:")
        print("   ✓ User should receive: 'Scheme Application Submitted - Pending Review'")
        print("   ✓ Admin should receive: 'New Scheme Application - PM-KISAN Scheme - Test Farmer Kumar'")
        print("\nPlease check the email inbox for these two emails...")
        
    except Exception as e:
        print(f"❌ Error submitting application: {e}")
        return
    
    # Wait for user to check emails
    input("\n⏸️  Press Enter after verifying the first two emails (user confirmation + admin notification)...")
    
    # STEP 2: Fetch Application (Verify it exists)
    print_step(2, "Verifying Application Exists")
    try:
        response = requests.get(f"{BASE_URL}/api/schemes/applications/{test_user_id}")
        response.raise_for_status()
        result = response.json()
        
        print(f"✅ Found {result.get('count', 0)} application(s) for user")
        if result.get('data'):
            app = result['data'][0]
            print(f"   - Scheme: {app.get('schemeName')}")
            print(f"   - Status: {app.get('status')}")
            print(f"   - Farmer: {app.get('farmerName')}")
    except Exception as e:
        print(f"❌ Error fetching application: {e}")
    
    # STEP 3: Admin Reviews - Under Review
    print_step(3, "Admin Updates Status to 'Under Review'")
    review_data = {
        "status": "Under Review",
        "adminRemarks": "Your application is being reviewed by our team. We will verify your land records and eligibility criteria. Expected completion: 2-3 business days.",
        "reviewedBy": "Admin Test User"
    }
    
    try:
        response = requests.put(
            f"{BASE_URL}/api/admin/scheme-applications/{application_id}",
            json=review_data
        )
        response.raise_for_status()
        
        print("✅ Status updated to 'Under Review'")
        print(f"   Admin Remarks: {review_data['adminRemarks']}")
        
        print("\n📧 EMAIL CHECK 2:")
        print("   ✓ User should receive: 'Scheme Application Under Review - PM-KISAN Scheme'")
        print("   ✓ Email should contain: 🔍 icon and 'is currently under review'")
        print("   ✓ Email should show admin remarks and reviewer name")
        
    except Exception as e:
        print(f"❌ Error updating to Under Review: {e}")
    
    input("\n⏸️  Press Enter after verifying 'Under Review' email...")
    
    # STEP 4: Admin Approves Application
    print_step(4, "Admin Approves Application")
    approval_data = {
        "status": "Approved",
        "adminRemarks": "Congratulations! Your application has been approved. Your subsidy amount of ₹6,000 will be credited to your bank account (****3456) within 7-10 business days. Please ensure your bank account is active. For any queries, contact the district agriculture office.",
        "reviewedBy": "Admin Test User"
    }
    
    try:
        response = requests.put(
            f"{BASE_URL}/api/admin/scheme-applications/{application_id}",
            json=approval_data
        )
        response.raise_for_status()
        
        print("✅ Application APPROVED!")
        print(f"   Admin Remarks: {approval_data['adminRemarks']}")
        
        print("\n📧 EMAIL CHECK 3:")
        print("   ✓ User should receive: 'Scheme Application Approved - PM-KISAN Scheme'")
        print("   ✓ Email should contain: ✅ icon and 'has been APPROVED ✅'")
        print("   ✓ Email should show all application details")
        print("   ✓ Email should include 'Next Steps' section")
        
    except Exception as e:
        print(f"❌ Error approving application: {e}")
    
    input("\n⏸️  Press Enter after verifying 'Approved' email...")
    
    # STEP 5: Test Rejection Flow (on a new application)
    print_step(5, "Testing Rejection Flow")
    print("Submitting another application for rejection testing...")
    
    test_application['remarks'] = "Test application for rejection workflow"
    test_application['userEmail'] = "pratapsubramani@gmail.com"  # Same email for testing
    
    try:
        response = requests.post(f"{BASE_URL}/api/schemes/apply", json=test_application)
        response.raise_for_status()
        result = response.json()
        application_id_2 = result.get('applicationId')
        
        print(f"✅ Second application submitted (ID: {application_id_2})")
        
        # Reject it
        rejection_data = {
            "status": "Rejected",
            "adminRemarks": "Your application has been rejected due to incomplete documentation. Missing: Recent land ownership certificate. You can reapply after submitting the required documents. Please contact the district agriculture office for guidance.",
            "reviewedBy": "Admin Test User"
        }
        
        response = requests.put(
            f"{BASE_URL}/api/admin/scheme-applications/{application_id_2}",
            json=rejection_data
        )
        response.raise_for_status()
        
        print("✅ Application REJECTED")
        print(f"   Admin Remarks: {rejection_data['adminRemarks']}")
        
        print("\n📧 EMAIL CHECK 4:")
        print("   ✓ User should receive: 'Scheme Application Rejected - PM-KISAN Scheme'")
        print("   ✓ Email should contain: ❌ icon and 'has been REJECTED ❌'")
        print("   ✓ Email should show rejection reason")
        print("   ✓ NO 'Next Steps' section (only for approved)")
        
    except Exception as e:
        print(f"❌ Error in rejection flow: {e}")
    
    # Summary
    print("\n" + "*"*80)
    print("TEST SUMMARY")
    print("*"*80)
    print("\nTotal Emails Expected: 6")
    print("1. User Confirmation (Application Submitted)")
    print("2. Admin Notification (New Application)")
    print("3. User Update (Under Review)")
    print("4. User Update (Approved)")
    print("5. User Confirmation (Second Application)")
    print("6. User Update (Rejected)")
    print("\nEmail Content Verification Checklist:")
    print("✓ All emails should have clear subject lines")
    print("✓ Status emails should have emoji indicators (🔍, ✅, ❌)")
    print("✓ All details should be accurate (farmer name, scheme, dates)")
    print("✓ Admin remarks should be clearly displayed")
    print("✓ Formatting should be clean and professional")
    print("\n" + "*"*80)

if __name__ == "__main__":
    print("\n⚠️  PREREQUISITES:")
    print("1. Backend server must be running (python api_server_mongodb.py)")
    print("2. MongoDB must be connected")
    print("3. Email service must be configured (SMTP settings)")
    print("4. Check spam folder if emails don't appear in inbox")
    
    input("\nPress Enter to start the test...")
    
    test_email_workflow()
    
    print("\n✅ Email workflow test completed!")
    print("Please verify all 6 emails were received with correct information.")
