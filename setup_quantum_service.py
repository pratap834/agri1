"""
FarmWise Setup Script
Installs missing dependencies and configures the quantum disease detection service
"""
import subprocess
import sys
import os
from pathlib import Path

def run_command(command, description):
    """Run a command and handle errors"""
    print(f"🔄 {description}...")
    try:
        result = subprocess.run(command, shell=True, capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✅ {description} completed successfully")
            if result.stdout.strip():
                print(f"   Output: {result.stdout.strip()}")
            return True
        else:
            print(f"❌ {description} failed")
            print(f"   Error: {result.stderr.strip()}")
            return False
    except Exception as e:
        print(f"❌ {description} failed: {e}")
        return False

def check_virtual_env():
    """Check if we're in a virtual environment"""
    if hasattr(sys, 'real_prefix') or (hasattr(sys, 'base_prefix') and sys.base_prefix != sys.prefix):
        print("✅ Virtual environment detected")
        return True
    else:
        print("⚠️  Not in virtual environment")
        print("   Recommended: Activate disease_env virtual environment first")
        return False

def install_missing_packages():
    """Install missing packages"""
    
    # Check for google-generativeai
    try:
        import google.generativeai
        print("✅ google-generativeai already installed")
    except ImportError:
        print("📦 Installing google-generativeai...")
        run_command("pip install google-generativeai==0.8.5", "Installing google-generativeai")
    
    # Check for python-dotenv
    try:
        import dotenv
        print("✅ python-dotenv already installed")
    except ImportError:
        print("📦 Installing python-dotenv...")
        run_command("pip install python-dotenv==1.0.1", "Installing python-dotenv")
    
    # Check for pymongo
    try:
        import pymongo
        print("✅ pymongo already installed")
    except ImportError:
        print("📦 Installing pymongo...")
        run_command("pip install pymongo==4.15.3", "Installing pymongo")

def check_environment_variables():
    """Check if environment variables are configured"""
    
    env_file = Path(".env")
    if env_file.exists():
        print("✅ .env file found")
        
        # Load environment variables
        from dotenv import load_dotenv
        load_dotenv()
        
        # Check critical variables
        mongodb_uri = os.getenv('MONGODB_URI')
        gemini_key = os.getenv('GEMINI_API_KEY')
        
        if mongodb_uri:
            print("✅ MONGODB_URI configured")
        else:
            print("⚠️  MONGODB_URI not found in .env")
        
        if gemini_key and gemini_key != 'your_gemini_api_key_here':
            print("✅ GEMINI_API_KEY configured")
        else:
            print("⚠️  GEMINI_API_KEY not configured properly")
            print("   Please update .env file with your actual Gemini API key")
        
        return mongodb_uri and gemini_key
    else:
        print("❌ .env file not found")
        print("   The .env file has been created with default values")
        print("   Please update it with your actual API keys")
        return False

def test_imports():
    """Test if all required modules can be imported"""
    
    modules_to_test = [
        ('google.generativeai', 'Google Gemini AI'),
        ('pymongo', 'MongoDB Driver'),
        ('pennylane', 'PennyLane Quantum Computing'),
        ('torch', 'PyTorch'),
        ('PIL', 'Pillow Image Processing'),
        ('fastapi', 'FastAPI Framework'),
        ('dotenv', 'Environment Variables')
    ]
    
    print("\n🧪 Testing module imports...")
    all_good = True
    
    for module, name in modules_to_test:
        try:
            __import__(module)
            print(f"✅ {name}")
        except ImportError as e:
            print(f"❌ {name}: {e}")
            all_good = False
    
    return all_good

def main():
    print("=" * 60)
    print("  FARMWISE QUANTUM DISEASE DETECTION SETUP")
    print("  Configuring dependencies and environment")
    print("=" * 60)
    
    # Check virtual environment
    check_virtual_env()
    
    # Install missing packages
    install_missing_packages()
    
    # Test imports
    imports_ok = test_imports()
    
    # Check environment variables
    env_ok = check_environment_variables()
    
    print("\n" + "=" * 60)
    print("  SETUP SUMMARY")
    print("=" * 60)
    
    if imports_ok:
        print("✅ All required modules available")
    else:
        print("❌ Some modules missing - check errors above")
    
    if env_ok:
        print("✅ Environment variables configured")
    else:
        print("⚠️  Environment variables need configuration")
        print("   Please update .env file with your API keys")
    
    if imports_ok and env_ok:
        print("\n🎉 Setup complete! Quantum disease detection should work now.")
        print("\n🚀 Next steps:")
        print("   1. Start quantum service: python backend/api/quantum_disease_detection_service.py")
        print("   2. Test at: http://localhost:3000/disease-detection-quantum")
        print("   3. Upload images and check for email notifications")
    else:
        print("\n⚠️  Setup incomplete - please fix the issues above")
        
        if not imports_ok:
            print("\n🔧 To fix missing modules:")
            print("   1. Activate virtual environment: .\\backend\\disease_env\\Scripts\\activate")
            print("   2. Install requirements: pip install -r backend/requirements.txt")
        
        if not env_ok:
            print("\n🔧 To fix environment variables:")
            print("   1. Edit .env file with your actual API keys")
            print("   2. Get Gemini API key from: https://makersuite.google.com/app/apikey")

if __name__ == "__main__":
    main()