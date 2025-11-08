"""
Quantum Disease Detection Service
Uses Hybrid Quantum-Classical CNN models from Quantum_leaf folder
Two models: 4-qubit VQC and 8-qubit VQC with ensemble voting
"""

import os
import sys
from pathlib import Path
from typing import List, Dict, Any
from datetime import datetime
import io
import asyncio
import warnings
warnings.filterwarnings('ignore')

# Load environment variables
try:
    from dotenv import load_dotenv
    # Load from project root
    project_root = Path(__file__).parent.parent.parent
    env_file = project_root / '.env'
    if env_file.exists():
        load_dotenv(env_file)
        print(f"✅ Loaded environment variables from {env_file}")
    else:
        print(f"⚠️  .env file not found at {env_file}")
except ImportError:
    print("⚠️  python-dotenv not installed - environment variables may not load")

# Add paths
quantum_leaf_path = Path(__file__).parent.parent / 'models' / 'Quantum_leaf'
sys.path.insert(0, str(quantum_leaf_path))

# Add utils to path for Gemini service and email
utils_path = Path(__file__).parent.parent / 'utils'
sys.path.insert(0, str(utils_path))

# Import email service (independent of Gemini)
try:
    from email_service import send_prediction_email, get_user_info_from_db
    EMAIL_SERVICE_AVAILABLE = True
    print("✅ Email service imported successfully")
except ImportError as e:
    EMAIL_SERVICE_AVAILABLE = False
    print(f"⚠️  Email service not available: {e}")
    import traceback
    traceback.print_exc()

# Import Gemini service (optional for enhanced email content)
GEMINI_AVAILABLE = False
gemini_model = None
generate_disease_email_content = None  # Will be imported if Gemini is available

try:
    import google.generativeai as genai
    from gemini_service import generate_disease_email_content
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash-lite")
    if GEMINI_API_KEY:
        genai.configure(api_key=GEMINI_API_KEY)
        gemini_model = genai.GenerativeModel(GEMINI_MODEL)
        GEMINI_AVAILABLE = True
        print(f"✅ Gemini AI configured: {GEMINI_MODEL}")
    else:
        generate_disease_email_content = None
        print("⚠️  GEMINI_API_KEY not found - using simple email templates")
except ImportError as ie:
    generate_disease_email_content = None
    print(f"⚠️  Gemini service not available: {ie} - using simple email templates")
except Exception as e:
    generate_disease_email_content = None
    print(f"⚠️  Gemini configuration failed: {e} - using simple email templates")

# Fallback email content generator when Gemini is not available
def generate_simple_disease_email_content(prediction_record: dict, farmer_name: str = "Farmer") -> str:
    """Generate simple email content without Gemini AI"""
    result = prediction_record.get('result', {})
    plant = result.get('plant', 'Unknown')
    disease = result.get('disease', 'Unknown')
    confidence = result.get('confidence', 0)
    is_healthy = result.get('is_healthy', False)
    severity = result.get('severity', 'Unknown')
    recommendations = result.get('recommendations', [])
    quantum_enabled = prediction_record.get('quantum_enabled', False)
    
    # Create email content
    email_lines = [
        f"Dear {farmer_name},",
        "",
        "Your quantum disease detection analysis is complete!",
        "",
        "═══════════════════════════════════════",
        "🔬 DETECTION RESULTS",
        "═══════════════════════════════════════",
        f"🌿 Plant: {plant}",
        f"🦠 Disease: {disease}",
        f"📊 Confidence: {confidence:.1f}%",
        f"💚 Health Status: {'Healthy' if is_healthy else 'Disease Detected'}",
        f"⚠️  Severity: {severity}",
        f"🔮 Quantum Analysis: {'Enabled' if quantum_enabled else 'Classical'}",
        "",
    ]
    
    if recommendations:
        email_lines.extend([
            "═══════════════════════════════════════",
            "💡 RECOMMENDATIONS",
            "═══════════════════════════════════════",
        ])
        for i, rec in enumerate(recommendations, 1):
            email_lines.append(f"{i}. {rec}")
        email_lines.append("")
    
    email_lines.extend([
        "═══════════════════════════════════════",
        "📱 NEXT STEPS",
        "═══════════════════════════════════════",
        "• Review the recommendations carefully",
        "• Implement treatments as suggested",
        "• Monitor your crops regularly",
        "• Contact an agricultural expert if needed",
        "",
        "Best regards,",
        "FarmWise Quantum AI Team",
        "",
        "---",
        "This is an automated report from FarmWise Agricultural AI",
        f"Generated on: {datetime.now().strftime('%B %d, %Y at %I:%M %p')}"
    ])
    
    return "\n".join(email_lines)

import numpy as np
def generate_simple_email_content(prediction_record: dict, farmer_name: str = "Farmer") -> str:
    """Generate simple email content without Gemini AI"""
    result = prediction_record.get('result', {})
    plant = result.get('plant', 'Unknown')
    disease = result.get('disease', 'Unknown')
    confidence = result.get('confidence', 0)
    is_healthy = result.get('is_healthy', False)
    severity = result.get('severity', 'Unknown')
    recommendations = result.get('recommendations', [])
    
    email_body = f"""Dear {farmer_name},

Your plant disease detection has been completed using our Quantum-Enhanced AI system.

🌿 DETECTION RESULTS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Plant: {plant}
Disease: {disease}
Confidence: {confidence:.1f}%
Health Status: {"✅ Healthy" if is_healthy else "⚠️ Disease Detected"}
Severity: {severity}

💡 RECOMMENDATIONS:
"""
    
    if recommendations:
        for i, rec in enumerate(recommendations, 1):
            email_body += f"\n{i}. {rec}"
    else:
        email_body += "\nNo specific recommendations available at this time."
    
    email_body += """

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔬 ABOUT QUANTUM DETECTION:
This detection was performed using our hybrid quantum-classical CNN models, 
providing enhanced accuracy through quantum computing technology.

⚠️ IMPORTANT NOTE:
This is an AI-assisted diagnosis. For severe cases or persistent issues, 
please consult with local agricultural experts or extension services.

Best regards,
FarmWise Agricultural AI Team

"""
    return email_body

import numpy as np
from PIL import Image
from collections import Counter

import torch
import torch.nn as nn
import torchvision.transforms as transforms
from torchvision.models import efficientnet_b0, EfficientNet_B0_Weights

from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from typing import Optional

# Try to import quantum components
try:
    import pennylane as qml
    from pennylane import numpy as pnp
    QUANTUM_AVAILABLE = True
    print("✅ PennyLane available - Quantum models enabled")
except ImportError:
    QUANTUM_AVAILABLE = False
    print("⚠️  PennyLane not available - Using classical fallback")

# Import model classes from predict.py
try:
    from predict import (
        ClassicalEncoder, SimpleClassifier, CNNplusVQC,
        build_vqc
    )
    print("✅ Quantum model classes imported")
except ImportError as e:
    print(f"❌ Failed to import quantum model classes: {e}")
    print("   Using fallback model definitions")
    
    # Fallback model definitions
    class ClassicalEncoder(nn.Module):
        def __init__(self, in_dim=1280, hidden=[1024, 512, 256], out_dim=32, quantum_dim=8):
            super().__init__()
            layers = []
            prev = in_dim
            for h in hidden:
                layers.extend([
                    nn.Linear(prev, h),
                    nn.ReLU(),
                    nn.LayerNorm(h),
                    nn.Dropout(0.2)
                ])
                prev = h
            layers.append(nn.Linear(prev, out_dim))
            layers.append(nn.LayerNorm(out_dim))
            layers.append(nn.ReLU())
            self.encoder = nn.Sequential(*layers)
            self.quantum_compressor = nn.Sequential(
                nn.Linear(out_dim, quantum_dim),
                nn.LayerNorm(quantum_dim),
                nn.Tanh()
            )
        
        def forward(self, x, for_quantum=False):
            features = self.encoder(x)
            if for_quantum:
                return self.quantum_compressor(features)
            return features
    
    class SimpleClassifier(nn.Module):
        def __init__(self, in_dim, num_classes):
            super().__init__()
            self.net = nn.Sequential(
                nn.Linear(in_dim, 128),
                nn.ReLU(),
                nn.Dropout(0.3),
                nn.Linear(128, num_classes)
            )
        
        def forward(self, x):
            return self.net(x)
    
    class CNNplusVQC(nn.Module):
        def __init__(self, n_classes, qlayer, encoder_hidden=[1024, 512, 256], 
                     bottleneck_dim=32, quantum_dim=8, ensemble=False):
            super().__init__()
            weights = EfficientNet_B0_Weights.IMAGENET1K_V1
            base = efficientnet_b0(weights=weights)
            base.classifier = nn.Identity()
            self.backbone = base
            self.encoder = ClassicalEncoder(in_dim=1280, hidden=encoder_hidden, 
                                          out_dim=bottleneck_dim, quantum_dim=quantum_dim)
            self.qlayer = qlayer
            self.ensemble = ensemble
            
            if ensemble:
                self.quantum_classifier = SimpleClassifier(quantum_dim, n_classes)
                self.classical_classifier = SimpleClassifier(bottleneck_dim, n_classes)
                self.fusion = nn.Linear(n_classes * 2, n_classes)
            else:
                self.classifier = SimpleClassifier(quantum_dim, n_classes)
        
        def forward(self, x):
            f = self.backbone(x)
            classical_features = self.encoder(f, for_quantum=False)
            quantum_features = self.encoder(f, for_quantum=True)
            
            if self.qlayer is not None:
                q_out = self.qlayer(quantum_features)
            else:
                q_out = quantum_features
            
            if self.ensemble:
                q_logits = self.quantum_classifier(q_out)
                c_logits = self.classical_classifier(classical_features)
                fused = torch.cat([q_logits, c_logits], dim=1)
                return self.fusion(fused)
            else:
                return self.classifier(q_out)
    
    def build_vqc(n_qubits=8, n_layers=1, reupload_blocks=2):
        if not QUANTUM_AVAILABLE:
            return None
        try:
            dev = qml.device('default.qubit', wires=n_qubits)
            
            @qml.qnode(dev, interface='torch', diff_method='backprop')
            def circuit(inputs, weights):
                for block in range(reupload_blocks):
                    vect = (inputs + 1.0) * (torch.pi / 2.0)
                    
                    if block % 3 == 0:
                        qml.templates.AngleEmbedding(vect, wires=range(n_qubits), rotation='Y')
                    elif block % 3 == 1:
                        qml.templates.AngleEmbedding(vect, wires=range(n_qubits), rotation='X')
                    else:
                        qml.templates.AngleEmbedding(vect, wires=range(n_qubits), rotation='Z')
                    
                    if n_layers > 0:
                        layer_weights = weights[block % len(weights)] if len(weights.shape) > 3 else weights
                        qml.templates.StronglyEntanglingLayers(layer_weights, wires=range(n_qubits))
                
                return [qml.expval(qml.PauliZ(i)) for i in range(n_qubits)]
            
            weight_shapes = {"weights": (max(1, reupload_blocks), n_layers, n_qubits, 3)}
            return qml.qnn.TorchLayer(circuit, weight_shapes)
        except Exception as e:
            print(f"Failed to build VQC: {e}")
            return None

# Initialize FastAPI app
app = FastAPI(title="Quantum Disease Detection API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGODB_URI = os.getenv("MONGODB_URI")
MONGODB_DB_NAME = os.getenv("MONGODB_DB_NAME")

mongo_client = None
db = None
quantum_detections_collection = None

if MONGODB_URI:
    try:
        mongo_client = AsyncIOMotorClient(MONGODB_URI)
        db = mongo_client[MONGODB_DB_NAME]
        quantum_detections_collection = db.quantum_disease_detections
        print(f"✅ MongoDB connected: {MONGODB_DB_NAME}")
    except Exception as e:
        print(f"⚠️  MongoDB connection failed: {e}")
else:
    print("⚠️  MONGODB_URI not found - running without database")

# Device setup
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
print(f"🔧 Using device: {device}")

# Image preprocessing
transform = transforms.Compose([
    transforms.Resize((128, 128)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

# Disease classes (from PlantVillage dataset)
DISEASE_CLASSES = [
    'Apple___Apple_scab',
    'Apple___Black_rot',
    'Apple___Cedar_apple_rust',
    'Apple___healthy',
    'Blueberry___healthy',
    'Cherry_(including_sour)___Powdery_mildew',
    'Cherry_(including_sour)___healthy',
    'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot',
    'Corn_(maize)___Common_rust_',
    'Corn_(maize)___Northern_Leaf_Blight',
    'Corn_(maize)___healthy',
    'Grape___Black_rot',
    'Grape___Esca_(Black_Measles)',
    'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)',
    'Grape___healthy',
    'Orange___Haunglongbing_(Citrus_greening)',
    'Peach___Bacterial_spot',
    'Peach___healthy',
    'Pepper,_bell___Bacterial_spot',
    'Pepper,_bell___healthy',
    'Potato___Early_blight',
    'Potato___Late_blight',
    'Potato___healthy',
    'Raspberry___healthy',
    'Soybean___healthy',
    'Squash___Powdery_mildew',
    'Strawberry___Leaf_scorch',
    'Strawberry___healthy',
    'Tomato___Bacterial_spot',
    'Tomato___Early_blight',
    'Tomato___Late_blight',
    'Tomato___Leaf_Mold',
    'Tomato___Septoria_leaf_spot',
    'Tomato___Spider_mites Two-spotted_spider_mite',
    'Tomato___Target_Spot',
    'Tomato___Tomato_Yellow_Leaf_Curl_Virus',
    'Tomato___Tomato_mosaic_virus',
    'Tomato___healthy'
]

NUM_CLASSES = len(DISEASE_CLASSES)
print(f"📊 Loaded {NUM_CLASSES} disease classes")

# Global model storage
models = {}

def parse_disease_name(disease_class: str) -> tuple:
    """Parse disease class into plant and disease name"""
    parts = disease_class.split('___')
    if len(parts) == 2:
        plant = parts[0].replace('_', ' ').replace(',', '').strip()
        disease = parts[1].replace('_', ' ').strip()
        return plant, disease
    return disease_class, "Unknown"

def load_quantum_models():
    """Load both quantum models (4-qubit and 8-qubit)"""
    global models
    
    models_dir = Path(__file__).parent.parent / 'models' / 'Quantum_leaf'
    
    # Model configurations
    model_configs = [
        {
            'name': 'vqc4',
            'path': models_dir / 'cnn_vqc4_s42_f25_final_best.pth',
            'qubits': 4,
            'quantum_dim': 4,
            'reupload_blocks': 1  # 4-qubit uses 1 block
        },
        {
            'name': 'vqc8',
            'path': models_dir / 'cnn_vqc8_s42_f25_final_best.pth',
            'qubits': 8,
            'quantum_dim': 8,
            'reupload_blocks': 2  # 8-qubit uses 2 blocks
        }
    ]
    
    for config in model_configs:
        try:
            print(f"🔄 Loading {config['qubits']}-qubit VQC model...")
            
            # Build quantum layer if available
            qlayer = None
            if QUANTUM_AVAILABLE:
                qlayer = build_vqc(
                    n_qubits=config['qubits'],
                    n_layers=1,
                    reupload_blocks=config['reupload_blocks']
                )
                if qlayer:
                    print(f"   ✅ Built {config['qubits']}-qubit quantum circuit")
                else:
                    print(f"   ⚠️  Failed to build quantum circuit, using classical fallback")
            else:
                print(f"   ⚠️  Quantum not available, using classical fallback")
            
            # Build model
            model = CNNplusVQC(
                NUM_CLASSES,
                qlayer,
                bottleneck_dim=32,
                quantum_dim=config['quantum_dim']
            )
            model = model.to(device)
            
            # Load weights
            if config['path'].exists():
                state_dict = torch.load(config['path'], map_location=device)
                model.load_state_dict(state_dict)
                model.eval()
                
                models[config['name']] = {
                    'model': model,
                    'qubits': config['qubits'],
                    'quantum_dim': config['quantum_dim']
                }
                
                print(f"   ✅ Successfully loaded {config['qubits']}-qubit VQC model")
            else:
                print(f"   ❌ Model file not found: {config['path']}")
        
        except Exception as e:
            print(f"   ❌ Failed to load {config['name']}: {e}")
    
    if not models:
        raise RuntimeError("Failed to load any quantum models!")
    
    print(f"✅ Loaded {len(models)} quantum models: {list(models.keys())}")

def preprocess_image(image_bytes: bytes) -> torch.Tensor:
    """Preprocess uploaded image"""
    image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
    tensor = transform(image).unsqueeze(0)  # Add batch dimension
    return tensor.to(device)

def predict_with_model(model: nn.Module, image_tensor: torch.Tensor) -> Dict[str, Any]:
    """Make prediction with a single model"""
    with torch.no_grad():
        outputs = model(image_tensor)
        probabilities = torch.softmax(outputs, dim=1)
        confidence, predicted_idx = torch.max(probabilities, dim=1)
        
        disease_class = DISEASE_CLASSES[predicted_idx.item()]
        plant, disease = parse_disease_name(disease_class)
        
        return {
            'plant': plant,
            'disease': disease,
            'confidence': float(confidence.item() * 100),
            'disease_class': disease_class
        }

def get_ensemble_prediction(predictions: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Get ensemble prediction using voting"""
    # Create identifier for each prediction (plant_disease)
    prediction_keys = [f"{p['plant']}_{p['disease']}" for p in predictions]
    
    # Count votes
    vote_counter = Counter(prediction_keys)
    most_common_key, votes = vote_counter.most_common(1)[0]
    
    # Get the full prediction dict for the most common result
    for pred in predictions:
        if f"{pred['plant']}_{pred['disease']}" == most_common_key:
            winning_prediction = pred
            break
    
    # Calculate agreement rate
    total_predictions = len(predictions)
    agreement_rate = (votes / total_predictions) * 100
    
    return {
        'plant': winning_prediction['plant'],
        'disease': winning_prediction['disease'],
        'confidence': winning_prediction['confidence'],
        'votes': votes,
        'total_predictions': total_predictions,
        'agreement_rate': round(agreement_rate, 2)
    }

@app.on_event("startup")
async def startup_event():
    """Load models on startup"""
    print("🚀 Starting Quantum Disease Detection API...")
    load_quantum_models()
    print("✅ API ready!")

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "models_loaded": list(models.keys()),
        "quantum_available": QUANTUM_AVAILABLE,
        "device": str(device)
    }

@app.get("/api/model-info")
async def model_info():
    """Get information about loaded models"""
    info = {}
    for name, model_data in models.items():
        info[name] = {
            'qubits': model_data['qubits'],
            'quantum_dim': model_data['quantum_dim'],
            'quantum_enabled': QUANTUM_AVAILABLE
        }
    return {
        'models': info,
        'num_classes': NUM_CLASSES,
        'device': str(device)
    }

@app.post("/api/detect-disease-quantum")
async def detect_disease_quantum(
    files: List[UploadFile] = File(...),
    userId: str = Form(None),
    prediction_date: str = Form(None),
    timeframe: str = Form(None)
):
    """
    Quantum disease detection with dual-model ensemble voting
    Accepts multiple images and returns consensus prediction
    """
    try:
        if not files:
            return JSONResponse(
                status_code=400,
                content={"error": "No images provided"}
            )
        
        print(f"📸 Processing {len(files)} images with {len(models)} quantum models...")
        
        # Collect all predictions from all images and models
        all_predictions = []
        individual_results = []
        
        for idx, file in enumerate(files, 1):
            image_bytes = await file.read()
            image_tensor = preprocess_image(image_bytes)
            
            image_predictions = {}
            
            # Get prediction from each model
            for model_name, model_data in models.items():
                prediction = predict_with_model(model_data['model'], image_tensor)
                image_predictions[model_name] = prediction
                all_predictions.append(prediction)
            
            # Store individual results
            individual_results.append({
                'image_index': idx,
                'filename': file.filename,
                'vqc4_prediction': image_predictions.get('vqc4'),
                'vqc8_prediction': image_predictions.get('vqc8')
            })
            
            print(f"   Image {idx}: VQC4={image_predictions.get('vqc4', {}).get('disease', 'N/A')}, "
                  f"VQC8={image_predictions.get('vqc8', {}).get('disease', 'N/A')}")
        
        # Get ensemble prediction
        ensemble_result = get_ensemble_prediction(all_predictions)
        
        print(f"🗳️ Ensemble Result: {ensemble_result['plant']} - {ensemble_result['disease']}")
        print(f"   Votes: {ensemble_result['votes']}/{ensemble_result['total_predictions']} "
              f"({ensemble_result['agreement_rate']}% agreement)")
        
        # Determine if healthy
        is_healthy = 'healthy' in ensemble_result['disease'].lower()
        
        # Get severity
        severity = 'None' if is_healthy else 'Moderate'
        if not is_healthy:
            disease_lower = ensemble_result['disease'].lower()
            if any(word in disease_lower for word in ['blight', 'rot', 'wilt', 'virus']):
                severity = 'High'
            elif any(word in disease_lower for word in ['spot', 'mildew', 'rust']):
                severity = 'Moderate'
            else:
                severity = 'Low'
        
        # Get Gemini-powered recommendations
        gemini_recommendations = get_gemini_recommendations(
            ensemble_result['disease'], 
            is_healthy, 
            ensemble_result['plant']
        )
        
        # Prepare response
        response = {
            'plant': ensemble_result['plant'],
            'disease': ensemble_result['disease'],
            'confidence': round(ensemble_result['confidence'], 2),
            'is_healthy': is_healthy,
            'severity': severity,
            'votes': ensemble_result['votes'],
            'agreement_rate': ensemble_result['agreement_rate'],
            'image_count': len(files),
            'model_count': len(models),
            'total_predictions': ensemble_result['total_predictions'],
            'individual_results': individual_results,
            'quantum_enabled': QUANTUM_AVAILABLE,
            'gemini_enabled': GEMINI_AVAILABLE,
            'recommendations': gemini_recommendations
        }
        
        # Save to MongoDB and send email
        if quantum_detections_collection is not None:
            try:
                detection_doc = {
                    **response,
                    'userId': userId,
                    'prediction_date': prediction_date,
                    'timeframe': timeframe,
                    'createdAt': datetime.utcnow()
                }
                result = await quantum_detections_collection.insert_one(detection_doc)
                response['prediction_id'] = str(result.inserted_id)
                print(f"💾 Saved to MongoDB: {result.inserted_id}")
                
                # Generate Gemini AI notification
                notification_message = None
                if userId:
                    try:
                        # Get previous predictions for Gemini context
                        previous_preds_for_gemini = []
                        cursor = quantum_detections_collection.find(
                            {'userId': userId},
                            sort=[('createdAt', -1)],
                            limit=6
                        )
                        async for doc in cursor:
                            doc['_id'] = str(doc['_id'])
                            previous_preds_for_gemini.append(doc)
                        
                        # Skip the current prediction
                        if previous_preds_for_gemini:
                            previous_preds_for_gemini = previous_preds_for_gemini[1:]
                        
                        # Format prediction for Gemini
                        prediction_record_for_gemini = {
                            'userId': userId,
                            'predictionType': 'quantum_disease_detection',
                            'timestamp': datetime.utcnow().isoformat(),
                            'prediction_date': prediction_date or datetime.utcnow().isoformat(),
                            'timeframe': timeframe,
                            'result': {
                                'plant': response['plant'],
                                'disease': response['disease'],
                                'confidence': response['confidence'],
                                'is_healthy': response['is_healthy'],
                                'severity': response['severity'],
                                'recommendations': response['recommendations']
                            },
                            'quantum_enabled': response['quantum_enabled']
                        }
                        
                        # Generate Gemini AI notification
                        if GEMINI_AVAILABLE:
                            try:
                                from gemini_service import generate_disease_notification
                                notification_message = generate_disease_notification(
                                    prediction_record_for_gemini,
                                    previous_preds_for_gemini
                                )
                                response["notification"] = notification_message
                                print(f"✅ Generated Gemini notification")
                            except ImportError:
                                print("⚠️  Gemini service not available for notifications")
                            except Exception as gemini_error:
                                print(f"⚠️  Failed to generate Gemini notification: {gemini_error}")
                    except Exception as notification_error:
                        print(f"⚠️  Notification generation failed: {notification_error}")
                
                # Send email notification if enabled
                if EMAIL_SERVICE_AVAILABLE and userId:
                    try:
                        # Get previous predictions for context
                        previous_predictions = []
                        cursor = quantum_detections_collection.find(
                            {'userId': userId},
                            sort=[('createdAt', -1)],
                            limit=6
                        )
                        async for doc in cursor:
                            doc['_id'] = str(doc['_id'])
                            previous_predictions.append(doc)
                        
                        # Skip the current prediction
                        if previous_predictions:
                            previous_predictions = previous_predictions[1:]
                        
                        # Get user info from async MongoDB
                        print(f"🔍 Looking up user info for: {userId}")
                        user_email = None
                        farmer_name = "Farmer"
                        
                        # Try user_profiles collection first
                        user_profile = await db.user_profiles.find_one({"userId": userId})
                        if not user_profile:
                            # Try userprofiles collection
                            user_profile = await db.userprofiles.find_one({"clerkId": userId})
                        
                        if user_profile:
                            user_email = user_profile.get("email")
                            farmer_name = user_profile.get("name", "Farmer")
                            print(f"📧 Found user: {farmer_name} ({user_email})")
                        else:
                            print(f"⚠️  No user profile found for: {userId}")
                        
                        if user_email:
                            # Format prediction for email
                            prediction_record = {
                                'result': {
                                    'plant': response['plant'],
                                    'disease': response['disease'],
                                    'confidence': response['confidence'],
                                    'is_healthy': response['is_healthy'],
                                    'severity': response['severity'],
                                    'recommendations': response['recommendations']
                                },
                                'prediction_date': prediction_date,
                                'timestamp': datetime.utcnow().isoformat(),
                                'quantum_enabled': response['quantum_enabled']
                            }
                            
                            # Generate email content (use Gemini if available, otherwise simple format)
                            if GEMINI_AVAILABLE and generate_disease_email_content is not None:
                                try:
                                    email_content = generate_disease_email_content(
                                        prediction_record,
                                        previous_predictions,
                                        farmer_name or "Farmer"
                                    )
                                except Exception as gemini_error:
                                    print(f"⚠️  Gemini email generation failed: {gemini_error}")
                                    email_content = generate_simple_disease_email_content(
                                        prediction_record,
                                        farmer_name or "Farmer"
                                    )
                            else:
                                email_content = generate_simple_disease_email_content(
                                    prediction_record,
                                    farmer_name or "Farmer"
                                )
                            
                            # Send email asynchronously
                            try:
                                email_task = asyncio.create_task(
                                    send_prediction_email(
                                        user_email,
                                        email_content,
                                        f"🌿 Disease Detection Report - {response['disease']}",
                                        farmer_name or "Farmer"
                                    )
                                )
                                # Wait for email to be sent
                                email_result = await email_task
                                if email_result:
                                    print(f"✅ Email sent successfully to {farmer_name} ({user_email})")
                                    response['email_sent'] = True
                                else:
                                    print(f"❌ Email failed for {farmer_name} ({user_email})")
                                    response['email_sent'] = False
                            except Exception as email_error:
                                print(f"❌ Email task failed: {email_error}")
                                import traceback
                                traceback.print_exc()
                                response['email_sent'] = False
                        else:
                            print(f"⚠️  No email found for user {userId}")
                    except Exception as email_error:
                        print(f"⚠️  Email sending failed: {email_error}")
                        import traceback
                        traceback.print_exc()
                
            except Exception as db_error:
                print(f"⚠️  MongoDB save failed: {db_error}")
        else:
            print("⚠️  MongoDB not available - skipping database save")
        
        return response
    
    except Exception as e:
        print(f"❌ Error in quantum detection: {e}")
        import traceback
        traceback.print_exc()
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )

def get_gemini_recommendations(disease: str, is_healthy: bool, plant: str = "") -> Dict[str, Any]:
    """Get AI-powered treatment recommendations from Gemini"""
    if not GEMINI_AVAILABLE or not gemini_model:
        return get_basic_recommendations(disease, is_healthy)
    
    try:
        if is_healthy:
            prompt = f"""As a plant pathology expert, provide recommendations for maintaining a healthy {plant} plant.
            
Return a JSON object with:
- "summary": Brief 1-2 sentence assessment
- "treatment": Current care recommendations (2-3 sentences)
- "prevention": Array of 4-5 prevention tips
- "remedies": Array of 2-3 organic/natural remedies for general health
- "pesticides": Array of 2-3 recommended preventive treatments
- "timeline": Expected care schedule

Keep it practical and farmer-friendly. Return ONLY valid JSON."""
        else:
            prompt = f"""As a plant pathology expert, provide comprehensive treatment recommendations for {plant} affected by {disease}.

Return a JSON object with:
- "summary": Brief disease description (2-3 sentences)
- "treatment": Detailed treatment plan (3-4 sentences with specific actions)
- "prevention": Array of 5-6 prevention measures
- "remedies": Array of 3-4 organic/chemical remedies with application instructions
- "pesticides": Array of 3-4 recommended pesticides/fungicides with dosage guidance
- "timeline": Expected recovery timeline and treatment duration

Be specific about dosages, application methods, and timing. Keep language simple. Return ONLY valid JSON."""
        
        response = gemini_model.generate_content(prompt)
        result_text = response.text.strip()
        
        # Clean markdown if present
        import re
        result_text = re.sub(r'```json\s*', '', result_text)
        result_text = re.sub(r'```\s*', '', result_text)
        
        # Parse JSON
        import json
        recommendations = json.loads(result_text)
        
        print(f"✅ Gemini recommendations generated for {disease}")
        return recommendations
        
    except Exception as e:
        print(f"⚠️  Gemini recommendation failed: {e}")
        return get_basic_recommendations(disease, is_healthy)


def get_basic_recommendations(disease: str, is_healthy: bool) -> Dict[str, Any]:
    """Get basic treatment recommendations (fallback)"""
    if is_healthy:
        return {
            'summary': 'Your plant appears healthy with no visible signs of disease.',
            'treatment': 'Continue regular care and monitoring. Maintain optimal growing conditions.',
            'prevention': [
                'Maintain proper watering schedule',
                'Ensure adequate spacing between plants',
                'Monitor regularly for early signs of disease',
                'Practice crop rotation',
                'Keep growing area clean'
            ],
            'remedies': [
                'Apply neem oil spray monthly as preventive',
                'Use compost tea for plant immunity'
            ],
            'pesticides': [
                'Copper-based preventive spray (monthly)',
                'Organic fungicide (bi-monthly)'
            ],
            'timeline': 'Ongoing care - Monitor weekly'
        }
    
    disease_lower = disease.lower()
    
    # Basic recommendations
    recommendations = {
        'summary': f'{disease} detected. This requires immediate attention and proper treatment.',
        'treatment': f'Remove infected plant parts immediately. Apply appropriate fungicide or treatment. Isolate affected plants to prevent spread.',
        'prevention': [
            'Remove and destroy infected plant parts',
            'Improve air circulation around plants',
            'Avoid overhead watering',
            'Apply preventive treatments regularly',
            'Practice good sanitation',
            'Monitor surrounding plants'
        ],
        'remedies': [
            'Apply copper-based fungicide as directed',
            'Use neem oil solution (2-3 sprays per week)',
            'Apply sulfur dust for fungal issues'
        ],
        'pesticides': [
            'Copper fungicide (1-2 applications per week)',
            'Chlorothalonil (follow label instructions)',
            'Mancozeb (preventive application)'
        ],
        'timeline': 'Treatment: 2-4 weeks, Monitor for 6-8 weeks'
    }


# ==================== PREDICTION HISTORY ENDPOINT ====================

@app.get("/api/quantum-disease/history/{user_id}")
async def get_quantum_disease_history(user_id: str, limit: Optional[int] = None):
    """Get quantum disease detection history for a user"""
    try:
        if quantum_detections_collection is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        # Query predictions for this user, sorted by createdAt (newest first)
        query = {"userId": user_id}
        cursor = quantum_detections_collection.find(query).sort("createdAt", -1)
        
        # Apply limit if provided
        if limit:
            cursor = cursor.limit(limit)
        
        # Convert to list and prepare response
        predictions = []
        async for pred in cursor:
            # Convert ObjectId to string for JSON serialization
            pred['_id'] = str(pred['_id'])
            
            # Ensure timestamp is in ISO format
            if 'createdAt' in pred:
                if hasattr(pred['createdAt'], 'isoformat'):
                    pred['createdAt'] = pred['createdAt'].isoformat()
                elif not isinstance(pred['createdAt'], str):
                    pred['createdAt'] = str(pred['createdAt'])
            
            predictions.append(pred)
        
        return {
            "success": True,
            "count": len(predictions),
            "predictions": predictions
        }
        
    except Exception as e:
        print(f"Error fetching quantum disease history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ==================== PDF DOWNLOAD ENDPOINT ====================

@app.get("/api/quantum-disease/download-report/{prediction_id}")
async def download_quantum_disease_report(prediction_id: str):
    """Download quantum disease detection report as PDF"""
    try:
        from bson.objectid import ObjectId
        from fastapi.responses import Response
        sys.path.append(os.path.dirname(os.path.dirname(__file__)))
        from utils.pdf_generator import pdf_generator
        
        if quantum_detections_collection is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        # Get prediction from database
        prediction = await quantum_detections_collection.find_one({"_id": ObjectId(prediction_id)})
        
        if not prediction:
            raise HTTPException(status_code=404, detail="Prediction not found")
        
        # Get user name
        user_id = prediction.get('userId', 'guest_user')
        user_name = "Farmer"
        if user_id != "guest_user":
            user_profile = await db.user_profiles.find_one({"userId": user_id})
            if not user_profile:
                user_profile = await db.userprofiles.find_one({"clerkId": user_id})
            if user_profile:
                user_name = user_profile.get('name', 'Farmer')
        
        # Prepare prediction data for PDF (convert to format expected by pdf_generator)
        pdf_prediction = {
            'result': {
                'plant': prediction.get('plant'),
                'disease': prediction.get('disease'),
                'confidence': prediction.get('confidence'),
                'is_healthy': prediction.get('is_healthy'),
                'severity': prediction.get('severity'),
                'top_predictions': prediction.get('top_predictions', []),
                'recommendations': prediction.get('recommendations', {})
            },
            'timestamp': prediction.get('createdAt', datetime.utcnow()).isoformat() if hasattr(prediction.get('createdAt'), 'isoformat') else str(prediction.get('createdAt', datetime.utcnow())),
            'prediction_date': prediction.get('prediction_date'),
            'quantum_enabled': prediction.get('quantum_enabled', True),
            'votes': prediction.get('votes'),
            'agreement_rate': prediction.get('agreement_rate'),
            'model_count': prediction.get('model_count')
        }
        
        # Generate PDF
        pdf_buffer = pdf_generator.generate_disease_report(pdf_prediction, user_name)
        
        # Return PDF
        return Response(
            content=pdf_buffer.getvalue(),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=quantum_disease_detection_{prediction_id}.pdf"
            }
        )
    
    except Exception as e:
        print(f"Error generating quantum disease PDF: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


# ==================== GEMINI NOTIFICATION ENDPOINT ====================

@app.get("/api/quantum-disease/notification/{prediction_id}")
async def get_quantum_disease_notification(prediction_id: str):
    """Generate AI-powered notification for a quantum disease detection"""
    try:
        from bson.objectid import ObjectId
        
        if quantum_detections_collection is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        # Get current prediction
        prediction = await quantum_detections_collection.find_one({"_id": ObjectId(prediction_id)})
        
        if not prediction:
            raise HTTPException(status_code=404, detail="Prediction not found")
        
        # Get previous predictions for context
        user_id = prediction.get('userId')
        previous_predictions = []
        if user_id:
            cursor = quantum_detections_collection.find(
                {'userId': user_id},
                sort=[('createdAt', -1)],
                limit=6
            )
            async for doc in cursor:
                doc['_id'] = str(doc['_id'])
                previous_predictions.append(doc)
            
            # Skip the current prediction
            if previous_predictions:
                previous_predictions = [p for p in previous_predictions if str(p['_id']) != prediction_id][:5]
        
        # Format prediction for Gemini
        prediction_record = {
            'result': {
                'plant': prediction.get('plant'),
                'disease': prediction.get('disease'),
                'confidence': prediction.get('confidence'),
                'is_healthy': prediction.get('is_healthy'),
                'severity': prediction.get('severity'),
                'recommendations': prediction.get('recommendations', {})
            },
            'prediction_date': prediction.get('prediction_date'),
            'timestamp': prediction.get('createdAt', datetime.utcnow()).isoformat() if hasattr(prediction.get('createdAt'), 'isoformat') else str(prediction.get('createdAt')),
            'quantum_enabled': prediction.get('quantum_enabled', True)
        }
        
        # Generate notification
        if GEMINI_AVAILABLE:
            try:
                from gemini_service import generate_disease_notification
                notification_message = generate_disease_notification(
                    prediction_record,
                    previous_predictions
                )
                return {
                    "success": True,
                    "notification": notification_message,
                    "gemini_enabled": True
                }
            except ImportError:
                return {
                    "success": False,
                    "message": "Gemini service not available",
                    "gemini_enabled": False
                }
            except Exception as e:
                print(f"Gemini notification error: {e}")
                return {
                    "success": False,
                    "message": f"Failed to generate notification: {str(e)}",
                    "gemini_enabled": True
                }
        else:
            return {
                "success": False,
                "message": "Gemini AI not configured",
                "gemini_enabled": False
            }
        
    except Exception as e:
        print(f"Error generating notification: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    print("=" * 60)
    print("  QUANTUM DISEASE DETECTION SERVICE")
    print("  Hybrid Quantum-Classical CNN")
    print("=" * 60)
    uvicorn.run(app, host="0.0.0.0", port=8003)
