#!/usr/bin/env python3
"""
Test script to create and verify unified transaction history functionality
"""
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

import requests
import json
from datetime import datetime, timedelta
import time

def test_unified_transaction_history():
    """Test the unified transaction history functionality"""
    
    print("🔄 Testing Unified Transaction History Functionality")
    print("=" * 60)
    
    # Test configuration
    base_url = "http://localhost:8001"
    test_user_id = "test_user_123"
    
    # Test endpoints
    endpoints = {
        "selling_history": f"{base_url}/api/market/selling-history/{test_user_id}"
    }
    
    # Wait for server to be ready
    print("⏳ Waiting for backend server to be ready...")
    for i in range(30):  # Wait up to 30 seconds
        try:
            response = requests.get(f"{base_url}/health", timeout=5)
            if response.status_code == 200:
                print("✅ Backend server is ready!")
                break
        except:
            time.sleep(1)
            if i % 5 == 4:  # Print every 5 seconds
                print(f"   Still waiting... ({i+1}/30)")
    else:
        print("❌ Backend server is not responding. Make sure it's running on port 8001")
        return False
    
    # Test 1: Check initial transaction history
    print("\n📊 Test 1: Checking initial transaction history...")
    try:
        response = requests.get(endpoints["selling_history"])
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"   Success: {data.get('success', False)}")
            print(f"   Transaction Count: {data.get('count', 0)}")
            
            if 'summary' in data:
                summary = data['summary']
                print(f"   Summary:")
                print(f"     - Total Sold: ₹{summary.get('totalSold', 0)}")
                print(f"     - Total Bought: ₹{summary.get('totalBought', 0)}")
                print(f"     - Net Earnings: ₹{summary.get('netEarnings', 0)}")
                print(f"     - Sold Transactions: {summary.get('soldTransactions', 0)}")
                print(f"     - Bought Transactions: {summary.get('boughtTransactions', 0)}")
            
            if 'data' in data and data['data']:
                print(f"   Recent Transactions:")
                for i, transaction in enumerate(data['data'][:3]):  # Show first 3
                    print(f"     {i+1}. {transaction.get('typeLabel', 'Unknown')} - "
                          f"{transaction.get('crop', 'Unknown crop')} - "
                          f"₹{transaction.get('totalPrice', 0)} - "
                          f"{transaction.get('counterparty', 'Unknown')}")
            else:
                print("   No transactions found (this is normal for new user)")
            
        else:
            print(f"   Error: {response.status_code}")
            try:
                error_data = response.json()
                print(f"   Error Details: {error_data}")
            except:
                print(f"   Error Text: {response.text}")
        
    except Exception as e:
        print(f"   Exception: {str(e)}")
        return False
    
    # Test 2: Test with cache-busting headers
    print("\n🔄 Test 2: Testing refresh functionality (cache-busting)...")
    try:
        headers = {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        }
        
        response = requests.get(endpoints["selling_history"], headers=headers)
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"   Fresh data retrieved successfully!")
            print(f"   Transaction Count: {data.get('count', 0)}")
        else:
            print(f"   Error with cache-busting headers: {response.status_code}")
    
    except Exception as e:
        print(f"   Exception: {str(e)}")
        return False
    
    # Test 3: API response structure validation
    print("\n🔍 Test 3: Validating API response structure...")
    try:
        response = requests.get(endpoints["selling_history"])
        
        if response.status_code == 200:
            data = response.json()
            
            # Check required fields
            required_fields = ['success', 'data', 'count', 'summary']
            missing_fields = []
            
            for field in required_fields:
                if field not in data:
                    missing_fields.append(field)
            
            if not missing_fields:
                print("   ✅ All required fields present in response")
                
                # Validate summary structure
                if 'summary' in data:
                    summary = data['summary']
                    summary_fields = ['totalSold', 'totalBought', 'netEarnings', 
                                    'soldTransactions', 'boughtTransactions', 'totalTransactions']
                    
                    missing_summary_fields = []
                    for field in summary_fields:
                        if field not in summary:
                            missing_summary_fields.append(field)
                    
                    if not missing_summary_fields:
                        print("   ✅ Summary structure is correct")
                    else:
                        print(f"   ⚠️  Missing summary fields: {missing_summary_fields}")
                
                # Validate transaction structure
                if 'data' in data and data['data']:
                    transaction = data['data'][0]  # Check first transaction
                    transaction_fields = ['crop', 'quantity', 'totalPrice', 'pricePerKg', 
                                        'counterparty', 'date', 'type', 'typeLabel', 
                                        'amountClass', 'icon']
                    
                    missing_transaction_fields = []
                    for field in transaction_fields:
                        if field not in transaction:
                            missing_transaction_fields.append(field)
                    
                    if not missing_transaction_fields:
                        print("   ✅ Transaction structure is correct")
                    else:
                        print(f"   ⚠️  Missing transaction fields: {missing_transaction_fields}")
                
            else:
                print(f"   ❌ Missing required fields: {missing_fields}")
        
    except Exception as e:
        print(f"   Exception: {str(e)}")
        return False
    
    print("\n" + "=" * 60)
    print("🎉 Transaction History Test Complete!")
    print("\n💡 To test with actual data:")
    print("   1. Go to http://localhost:3000")
    print("   2. Sign in to the application")
    print("   3. Go to Market → Buy some crops")
    print("   4. Go to Market → Trade Crops (sell some crops)")
    print("   5. Go to Market → Transaction History")
    print("   6. Click the Refresh button to see fresh data")
    print("\n🔧 Frontend Updated Features:")
    print("   ✅ Unified transaction view (buying + selling)")
    print("   ✅ Summary cards with net earnings, total sold/bought")
    print("   ✅ Transaction type indicators (icons and colors)")
    print("   ✅ Enhanced refresh functionality with cache-control")
    print("   ✅ Updated interface labels and descriptions")
    
    return True

if __name__ == "__main__":
    test_unified_transaction_history()