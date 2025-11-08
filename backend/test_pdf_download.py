"""
Test script to verify PDF download endpoint
"""
import requests
import json

# Test configuration
BASE_URL = "http://localhost:8001"
TEST_USER_ID = "user_2oEcH3Z5dgtXRzV7b7ioHqGQXqr"  # Replace with actual userId
PREDICTION_TYPE = "crop"  # or "fertilizer", "yield", "disease"

def test_pdf_download():
    """Test PDF download endpoint"""
    print(f"\n🧪 Testing PDF Download Endpoint")
    print(f"URL: {BASE_URL}/api/download-report-pdf")
    print(f"User ID: {TEST_USER_ID}")
    print(f"Prediction Type: {PREDICTION_TYPE}\n")
    
    try:
        # Make request
        url = f"{BASE_URL}/api/download-report-pdf"
        params = {
            "userId": TEST_USER_ID,
            "predictionType": PREDICTION_TYPE
        }
        
        print(f"Making request to: {url}")
        print(f"Parameters: {json.dumps(params, indent=2)}\n")
        
        response = requests.get(url, params=params, timeout=30)
        
        print(f"Response Status Code: {response.status_code}")
        print(f"Response Headers: {dict(response.headers)}\n")
        
        if response.status_code == 200:
            # Save PDF file
            filename = f"test_download_{PREDICTION_TYPE}.pdf"
            with open(filename, "wb") as f:
                f.write(response.content)
            
            print(f"✅ SUCCESS! PDF downloaded and saved as: {filename}")
            print(f"File size: {len(response.content)} bytes")
            return True
        else:
            print(f"❌ FAILED with status {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ ERROR: Cannot connect to server. Is it running on port 8001?")
        return False
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    print("\n" + "="*60)
    print("PDF DOWNLOAD TEST")
    print("="*60)
    
    success = test_pdf_download()
    
    print("\n" + "="*60)
    if success:
        print("✅ Test passed! PDF download is working.")
    else:
        print("❌ Test failed. Check the error messages above.")
    print("="*60 + "\n")
