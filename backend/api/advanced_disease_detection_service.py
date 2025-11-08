"""
Advanced Disease Detection Microservice - Dual Model with Multi-Image Support
Runs separately on port 8003
Features:
- Multiple image upload support
- Dual model ensemble prediction
- Voting mechanism for most common prediction
- Enhanced accuracy through model agreement
"""
from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
import tensorflow as tf
from tensorflow import keras
import numpy as np
from PIL import Image
import io
import json
import os
from datetime import datetime
from pymongo import MongoClient
from dotenv import load_dotenv
from typing import List, Optional
from collections import Counter
import sys

sys.path.append(os.path.dirname(os.path.dirname(__file__)))
load_dotenv()

from utils.email_service import send_prediction_email, get_user_email_from_db
from utils.gemini_service import generate_disease_email_content

app = FastAPI(title="Advanced Dual-Model Disease Detection Service")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://localhost:8001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables
model1 = None
model2 = None
disease_classes = None
mongo_client = None
db = None

def get_default_disease_classes():
    """Return default disease classes"""
    return [
        'Apple___Apple_scab', 'Apple___Black_rot', 'Apple___Cedar_apple_rust', 'Apple___healthy',
        'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot', 'Corn_(maize)___Common_rust_',
        'Corn_(maize)___Northern_Leaf_Blight', 'Corn_(maize)___healthy',
        'Grape___Black_rot', 'Grape___Esca_(Black_Measles)', 
        'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)', 'Grape___healthy',
        'Potato___Early_blight', 'Potato___Late_blight', 'Potato___healthy',
        'Rice___Brown_Spot', 'Rice___Leaf_Blast', 'Rice___Neck_Blast', 'Rice___healthy',
        'Tomato___Bacterial_spot', 'Tomato___Early_blight', 'Tomato___Late_blight',
        'Tomato___Leaf_Mold', 'Tomato___Septoria_leaf_spot',
        'Tomato___Spider_mites Two-spotted_spider_mite', 'Tomato___Target_Spot',
        'Tomato___Tomato_Yellow_Leaf_Curl_Virus', 'Tomato___Tomato_mosaic_virus',
        'Tomato___healthy', 'Wheat___Brown_rust', 'Wheat___Yellow_rust', 'Wheat___healthy'
    ]

@app.on_event("startup")
async def load_models():
    global model1, model2, disease_classes, mongo_client, db
    
    # Connect to MongoDB
    try:
        mongodb_uri = os.getenv("MONGODB_URI")
        mongodb_db_name = os.getenv("MONGODB_DB_NAME", "farmwise_agricultural_ai")
        
        if mongodb_uri:
            mongo_client = MongoClient(mongodb_uri)
            db = mongo_client[mongodb_db_name]
            mongo_client.server_info()
            print("✓ MongoDB connected successfully")
            
            if "advanced_disease_detections" not in db.list_collection_names():
                db.create_collection("advanced_disease_detections")
                print("✓ advanced_disease_detections collection created")
    except Exception as e:
        print(f"⚠ MongoDB connection failed: {e}")
    
    # Load Model 1 - Primary CNN Model
    new_model_dir = os.path.join(os.path.dirname(__file__), "..", "models", "new_leaf_detection")
    model1_paths = [
        os.path.join(new_model_dir, "new_cnn.keras"),
        os.path.join(new_model_dir, "balanced_cnn_lowmem.keras"),
        os.path.join(os.path.dirname(__file__), "..", "models", "new1plant_disease_model.keras"),
    ]
    
    for path in model1_paths:
        if os.path.exists(path):
            try:
                model1 = keras.models.load_model(path, compile=False)
                print(f"✓ Model 1 loaded: {path}")
                print(f"  Input shape: {model1.input_shape}")
                break
            except Exception as e:
                print(f"✗ Failed to load Model 1 from {path}: {e}")
    
    # Load Model 2 - Secondary CNN Model
    model2_paths = [
        os.path.join(os.path.dirname(__file__), "..", "models", "efficient_cnn_model (1).keras"),
        os.path.join(os.path.dirname(__file__), "..", "models", "trained in another", "disease_detection_universal.keras"),
    ]
    
    for path in model2_paths:
        if os.path.exists(path):
            try:
                model2 = keras.models.load_model(path, compile=False)
                print(f"✓ Model 2 loaded: {path}")
                print(f"  Input shape: {model2.input_shape}")
                break
            except Exception as e:
                print(f"✗ Failed to load Model 2 from {path}: {e}")
    
    # Load class names
    class_names_path = os.path.join(new_model_dir, "class_names.json")
    if os.path.exists(class_names_path):
        with open(class_names_path, 'r') as f:
            disease_classes = json.load(f)
        print(f"✓ Loaded {len(disease_classes)} disease classes")
    else:
        disease_classes = get_default_disease_classes()
        print(f"✓ Using default {len(disease_classes)} disease classes")
    
    if not model1 and not model2:
        raise RuntimeError("⚠ CRITICAL: No models could be loaded!")
    
    print(f"\n{'='*60}")
    print(f"🚀 Advanced Dual-Model Disease Detection Service Started")
    print(f"{'='*60}")
    print(f"  Model 1: {'✓ Loaded' if model1 else '✗ Not loaded'}")
    print(f"  Model 2: {'✓ Loaded' if model2 else '✗ Not loaded'}")
    print(f"  Classes: {len(disease_classes)} disease types")
    print(f"  Port: 8003")
    print(f"{'='*60}\n")

def preprocess_image(image: Image.Image, target_size=(224, 224)) -> np.ndarray:
    """Preprocess image for model prediction"""
    image = image.convert('RGB')
    image = image.resize(target_size)
    img_array = np.array(image) / 255.0
    img_array = np.expand_dims(img_array, axis=0)
    return img_array

def predict_with_model(model, img_array):
    """Make prediction with a single model"""
    if model is None:
        return None
    
    try:
        predictions = model.predict(img_array, verbose=0)
        predicted_class_idx = np.argmax(predictions[0])
        confidence = float(predictions[0][predicted_class_idx]) * 100
        
        predicted_label = disease_classes[predicted_class_idx]
        plant, disease = predicted_label.split('___')
        plant = plant.replace('_', ' ')
        disease = disease.replace('_', ' ')
        
        return {
            'plant': plant,
            'disease': disease,
            'confidence': round(confidence, 2),
            'full_label': predicted_label,
            'is_healthy': 'healthy' in disease.lower()
        }
    except Exception as e:
        print(f"Prediction error: {e}")
        return None

def get_ensemble_prediction(predictions_list: List[dict]) -> dict:
    """
    Get ensemble prediction from multiple images and models
    Returns the most common plant-disease combination
    """
    if not predictions_list:
        return None
    
    # Count occurrences of each plant-disease combination
    prediction_counts = Counter()
    confidence_sums = {}
    
    for pred in predictions_list:
        if pred:
            key = f"{pred['plant']}___{pred['disease']}"
            prediction_counts[key] += 1
            if key not in confidence_sums:
                confidence_sums[key] = []
            confidence_sums[key].append(pred['confidence'])
    
    # Get most common prediction
    most_common = prediction_counts.most_common(1)[0]
    common_key = most_common[0]
    vote_count = most_common[1]
    
    plant, disease = common_key.split('___')
    avg_confidence = np.mean(confidence_sums[common_key])
    
    return {
        'plant': plant,
        'disease': disease,
        'confidence': round(avg_confidence, 2),
        'votes': vote_count,
        'total_predictions': len(predictions_list),
        'agreement_rate': round((vote_count / len(predictions_list)) * 100, 2),
        'is_healthy': 'healthy' in disease.lower()
    }

def get_severity_level(confidence: float, is_healthy: bool) -> str:
    """Determine severity level based on confidence"""
    if is_healthy:
        return "None"
    if confidence >= 85:
        return "High"
    elif confidence >= 70:
        return "Moderate"
    else:
        return "Low"

def get_recommendations(plant: str, disease: str, is_healthy: bool) -> dict:
    """Get treatment recommendations"""
    if is_healthy:
        return {
            "treatment": "No treatment needed - plant is healthy!",
            "prevention": [
                "Continue regular monitoring",
                "Maintain proper watering schedule",
                "Ensure adequate nutrition",
                "Keep area clean and free of debris"
            ],
            "pesticides": []
        }
    
    return {
        "treatment": f"Immediate treatment required for {disease}. Consult agricultural expert for specific treatment plan.",
        "prevention": [
            "Remove and destroy infected plant parts",
            "Improve air circulation around plants",
            "Avoid overhead watering",
            "Apply appropriate fungicide or treatment",
            "Monitor regularly for spread"
        ],
        "pesticides": ["Consult local agricultural extension for region-specific recommendations"]
    }

@app.post("/api/detect-disease-advanced")
async def detect_disease_advanced(
    files: List[UploadFile] = File(...),
    userId: str = Form(...),
    prediction_date: Optional[str] = Form(None),
    timeframe: Optional[str] = Form("1 week")
):
    """
    Advanced disease detection with multiple images and dual models
    """
    if not model1 and not model2:
        raise HTTPException(status_code=500, detail="No models available")
    
    if not files or len(files) == 0:
        raise HTTPException(status_code=400, detail="No images provided")
    
    try:
        all_predictions = []
        image_results = []
        
        # Process each image
        for idx, file in enumerate(files):
            image_data = await file.read()
            image = Image.open(io.BytesIO(image_data))
            img_array = preprocess_image(image)
            
            # Predict with both models
            pred1 = predict_with_model(model1, img_array) if model1 else None
            pred2 = predict_with_model(model2, img_array) if model2 else None
            
            image_result = {
                'image_index': idx + 1,
                'filename': file.filename,
                'model1_prediction': pred1,
                'model2_prediction': pred2
            }
            image_results.append(image_result)
            
            # Add both predictions to the pool
            if pred1:
                all_predictions.append(pred1)
            if pred2:
                all_predictions.append(pred2)
        
        # Get ensemble prediction
        final_prediction = get_ensemble_prediction(all_predictions)
        
        if not final_prediction:
            raise HTTPException(status_code=500, detail="Failed to generate prediction")
        
        # Add metadata
        severity = get_severity_level(final_prediction['confidence'], final_prediction['is_healthy'])
        recommendations = get_recommendations(
            final_prediction['plant'],
            final_prediction['disease'],
            final_prediction['is_healthy']
        )
        
        # Prepare result
        result = {
            **final_prediction,
            'severity': severity,
            'recommendations': recommendations,
            'image_count': len(files),
            'model_count': sum([1 for m in [model1, model2] if m is not None]),
            'individual_results': image_results,
            'timestamp': datetime.now().isoformat(),
            'detection_method': 'dual_model_multi_image_ensemble'
        }
        
        # Save to MongoDB
        if db is not None:
            try:
                prediction_doc = {
                    'userId': userId,
                    'plant': result['plant'],
                    'disease': result['disease'],
                    'confidence': result['confidence'],
                    'is_healthy': result['is_healthy'],
                    'severity': severity,
                    'votes': result['votes'],
                    'agreement_rate': result['agreement_rate'],
                    'image_count': len(files),
                    'model_count': result['model_count'],
                    'recommendations': recommendations,
                    'individual_results': image_results,
                    'prediction_date': prediction_date or datetime.now().strftime('%Y-%m-%d'),
                    'timeframe': timeframe,
                    'created_at': datetime.now(),
                    'detection_method': 'dual_model_multi_image_ensemble'
                }
                
                db.advanced_disease_detections.insert_one(prediction_doc)
                print(f"✓ Saved advanced detection to MongoDB for user {userId}")
            except Exception as e:
                print(f"✗ MongoDB save error: {e}")
        
        return result
        
    except Exception as e:
        print(f"✗ Error in disease detection: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "Advanced Dual-Model Disease Detection",
        "model1_loaded": model1 is not None,
        "model2_loaded": model2 is not None,
        "total_classes": len(disease_classes) if disease_classes else 0,
        "mongodb_connected": db is not None
    }

@app.get("/api/model-info")
async def model_info():
    """Get information about loaded models"""
    return {
        "model1": {
            "loaded": model1 is not None,
            "input_shape": str(model1.input_shape) if model1 else None,
            "output_shape": str(model1.output_shape) if model1 else None
        },
        "model2": {
            "loaded": model2 is not None,
            "input_shape": str(model2.input_shape) if model2 else None,
            "output_shape": str(model2.output_shape) if model2 else None
        },
        "classes": len(disease_classes) if disease_classes else 0,
        "supported_plants": list(set([c.split('___')[0].replace('_', ' ') for c in disease_classes])) if disease_classes else []
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8003)
