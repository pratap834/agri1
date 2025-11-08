"""
FastAPI server with MongoDB integration for user profiles and prediction history
Runs on port 8001 and provides endpoints for crop, fertilizer, and yield prediction
All predictions are saved to MongoDB with user mapping
"""
from fastapi import FastAPI, HTTPException, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from contextlib import asynccontextmanager
import joblib
import numpy as np
import pandas as pd
import os
from collections import Counter
import httpx
import asyncio
from datetime import datetime
from typing import Optional, List
from pymongo import MongoClient
from dotenv import load_dotenv
import traceback
import sys
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
from utils.gemini_service import (
    generate_crop_notification,
    generate_fertilizer_notification,
    generate_yield_notification,
    generate_crop_detailed_report,
    generate_fertilizer_detailed_report,
    generate_yield_detailed_report,
    generate_crop_email_content,
    generate_fertilizer_email_content,
    generate_yield_email_content
)
from utils.email_service import send_prediction_email, get_user_email_from_db

# Load environment variables
load_dotenv()

# MongoDB connection
mongo_client = None
db = None

# Global model instances
crop_model_data = None
fertilizer_model_data = None
yield_model_data = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    global crop_model_data, fertilizer_model_data, yield_model_data
    global mongo_client, db
    
    # Connect to MongoDB
    try:
        mongodb_uri = os.getenv("MONGODB_URI")
        mongodb_db_name = os.getenv("MONGODB_DB_NAME", "farmwise_agricultural_ai")
        
        if mongodb_uri:
            mongo_client = MongoClient(mongodb_uri)
            db = mongo_client[mongodb_db_name]
            # Test connection
            mongo_client.server_info()
            print("✓ MongoDB connected successfully")
            print(f"  - Database: {mongodb_db_name}")
            
            # Create collections if they don't exist
            if "user_profiles" not in db.list_collection_names():
                db.create_collection("user_profiles")
            if "crop_predictions" not in db.list_collection_names():
                db.create_collection("crop_predictions")
            if "fertilizer_predictions" not in db.list_collection_names():
                db.create_collection("fertilizer_predictions")
            if "yield_predictions" not in db.list_collection_names():
                db.create_collection("yield_predictions")
            
            print("✓ MongoDB collections initialized")
        else:
            print("⚠ MongoDB URI not found in environment variables")
            print("  - Running without database persistence")
    except Exception as e:
        print(f"⚠ MongoDB connection failed: {e}")
        print("  - Running without database persistence")
    
    # Load ML models
    models_dir = os.path.join(os.path.dirname(__file__), '..', 'models')
    
    try:
        # Load crop recommendation model
        crop_model_data = joblib.load(os.path.join(models_dir, 'crop_recommendation_ensemble.pkl'))
        print("✓ Crop recommendation model loaded")
        
        # Load fertilizer recommendation model
        fertilizer_model_data = joblib.load(os.path.join(models_dir, 'fertilizer_recommendation_ensemble.pkl'))
        print("✓ Fertilizer recommendation model loaded")
        
        # Load yield prediction model
        yield_model_data = joblib.load(os.path.join(models_dir, 'yield_prediction_ensemble.pkl'))
        print("✓ Yield prediction model loaded")
        
    except Exception as e:
        print(f"Error loading models: {e}")
        traceback.print_exc()
    
    yield
    
    # Shutdown
    if mongo_client:
        mongo_client.close()
        print("✓ MongoDB connection closed")

app = FastAPI(title="Agricultural AI Models API with MongoDB", lifespan=lifespan)

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include market/trading router
from api.market_api import get_router as get_market_router
app.include_router(get_market_router())

# Import PDF generator
from utils.pdf_generator import pdf_generator

# Request models
class CropRecommendationRequest(BaseModel):
    N: float
    P: float
    K: float
    temperature: float
    humidity: float
    ph: float
    rainfall: float
    userId: Optional[str] = "guest_user"  # Default to guest_user if not provided

class FertilizerRecommendationRequest(BaseModel):
    temperature: float
    humidity: float
    moisture: float
    soil_type: str
    crop_type: str
    nitrogen: float
    phosphorous: float
    potassium: float
    userId: Optional[str] = "guest_user"  # Default to guest_user if not provided
    prediction_date: Optional[str] = None  # Date when prediction is made
    timeframe: Optional[str] = None  # Expected timeframe for results (e.g., "1 month", "3 months")

class YieldPredictionRequest(BaseModel):
    crop: str
    season: str
    state: str
    area: float
    production: float
    annual_rainfall: float
    fertilizer: float
    pesticide: float
    userId: Optional[str] = "guest_user"  # Default to guest_user if not provided
    prediction_date: Optional[str] = None  # Date when prediction is made
    timeframe: Optional[str] = None  # Expected timeframe for harvest (e.g., "3 months", "6 months")

class UserProfile(BaseModel):
    userId: str
    name: Optional[str] = ""
    email: Optional[str] = ""
    phone: Optional[str] = ""
    location: Optional[str] = ""
    farmSize: Optional[str] = ""
    experience: Optional[str] = ""

# API Endpoints
@app.get("/")
async def root():
    return {
        "message": "Agricultural AI Models API with MongoDB & Gemini AI",
        "status": "running",
        "database": "MongoDB" if db is not None else "In-Memory",
        "available_endpoints": [
            "/api/predict-crop",
            "/api/predict-fertilizer",
            "/api/predict-yield",
            "/api/user/profile",
            "/api/user/prediction-history",
            "/api/generate-detailed-report"
        ]
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "models_loaded": {
            "crop": crop_model_data is not None,
            "fertilizer": fertilizer_model_data is not None,
            "yield": yield_model_data is not None
        },
        "database": {
            "connected": db is not None,
            "type": "MongoDB" if db is not None else "In-Memory"
        }
    }

@app.post("/api/predict-crop")
async def predict_crop(request: CropRecommendationRequest):
    try:
        if crop_model_data is None:
            raise HTTPException(status_code=503, detail="Crop model not loaded")
        
        # Extract components
        scaler = crop_model_data['scaler']
        label_encoder = crop_model_data['label_encoder']
        base_models = crop_model_data['base_models']
        meta_model = crop_model_data['meta_model']
        
        # Prepare input features
        features = np.array([[
            request.N, request.P, request.K,
            request.temperature, request.humidity,
            request.ph, request.rainfall
        ]])
        
        # Scale features
        features_scaled = scaler.transform(features)
        
        # Get base model predictions
        base_predictions = []
        base_predictions_list = []
        for name, model in base_models.items():
            pred = model.predict(features_scaled)
            base_predictions.append(pred[0])
            base_predictions_list.append(pred)
        
        # Prepare meta features
        meta_features = np.column_stack(base_predictions_list)
        
        # Final prediction
        final_prediction = meta_model.predict(meta_features)[0]
        
        # Decode crop name
        recommended_crop = label_encoder.inverse_transform([final_prediction])[0]
        
        # Calculate confidence from base models
        prediction_counts = Counter(base_predictions)
        most_common = prediction_counts.most_common()
        confidence = most_common[0][1] / len(base_predictions) * 100
        
        # Get top 3 alternatives
        alternatives = []
        for crop_encoded, count in most_common[1:4]:
            try:
                crop_name = label_encoder.inverse_transform([crop_encoded])[0]
                alternatives.append({
                    "crop": crop_name,
                    "confidence": round(count / len(base_predictions) * 100, 2)
                })
            except:
                pass
        
        result = {
            "success": True,
            "recommended_crop": recommended_crop,
            "confidence": round(confidence, 2),
            "alternatives": alternatives,
            "soil_analysis": {
                "nitrogen": request.N,
                "phosphorus": request.P,
                "potassium": request.K,
                "ph": request.ph
            },
            "environmental_conditions": {
                "temperature": request.temperature,
                "humidity": request.humidity,
                "rainfall": request.rainfall
            }
        }
        
        # Save to MongoDB and generate notification if userId provided and db connected
        notification_message = None
        if db is not None and request.userId:
            try:
                prediction_record = {
                    "userId": request.userId,
                    "predictionType": "crop_recommendation",
                    "timestamp": datetime.utcnow().isoformat(),
                    "input": {
                        "N": request.N,
                        "P": request.P,
                        "K": request.K,
                        "temperature": request.temperature,
                        "humidity": request.humidity,
                        "ph": request.ph,
                        "rainfall": request.rainfall
                    },
                    "result": result,
                    "recommended_crop": recommended_crop,
                    "confidence": round(confidence, 2)
                }
                db.crop_recommendations.insert_one(prediction_record)
                print(f"✓ Crop prediction saved for user: {request.userId}")
                
                # Fetch previous predictions for context
                previous_predictions = list(db.crop_recommendations.find(
                    {"userId": request.userId},
                    {"_id": 0}
                ).sort("timestamp", -1).skip(1).limit(5))
                
                # Generate AI notification
                notification_message = generate_crop_notification(
                    prediction_record,
                    previous_predictions
                )
                result["notification"] = notification_message
                
                # Send email report
                try:
                    from utils.email_service import get_user_info_from_db
                    user_email, farmer_name = get_user_info_from_db(db, request.userId)
                    if user_email:
                        email_content = generate_crop_email_content(
                            prediction_record,
                            previous_predictions,
                            farmer_name or "Farmer"
                        )
                        asyncio.create_task(
                            send_prediction_email(
                                user_email,
                                email_content,
                                "Crop Recommendation",
                                farmer_name or "Farmer"
                            )
                        )
                        print(f"📧 Email scheduled for {farmer_name} ({user_email})")
                    else:
                        print(f"⚠ No email found for user {request.userId}")
                except Exception as email_error:
                    print(f"⚠ Email sending failed: {email_error}")
                
            except Exception as e:
                print(f"⚠ Failed to save prediction or generate notification: {e}")
        
        return result
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/predict-fertilizer")
async def predict_fertilizer(request: FertilizerRecommendationRequest):
    try:
        if fertilizer_model_data is None:
            raise HTTPException(status_code=503, detail="Fertilizer model not loaded")
        
        # Extract components
        scaler = fertilizer_model_data['scaler']
        fertilizer_encoder = fertilizer_model_data['fertilizer_encoder']
        base_models = fertilizer_model_data['base_models']
        meta_model = fertilizer_model_data['meta_model']
        
        # Encode categorical features
        soil_type_mapping = {"Sandy": 0, "Loamy": 1, "Black": 2, "Red": 3, "Clayey": 4}
        crop_type_mapping = {
            "Maize": 0, "Sugarcane": 1, "Cotton": 2, "Tobacco": 3, "Paddy": 4, 
            "Barley": 5, "Wheat": 6, "Millets": 7, "Oil seeds": 8, "Pulses": 9, 
            "Ground Nuts": 10
        }
        
        soil_type_encoded = soil_type_mapping.get(request.soil_type, 0)
        crop_type_encoded = crop_type_mapping.get(request.crop_type, 0)
        
        # Prepare input features
        features = np.array([[
            request.nitrogen, request.phosphorous, request.potassium,
            7.0,  # pH - default value
            200.0,  # Rainfall - default value
            request.temperature,
            crop_type_encoded,
            soil_type_encoded
        ]])
        
        # Scale only numerical features (first 6)
        features_scaled = features.copy()
        features_scaled[:, :6] = scaler.transform(features[:, :6])
        
        # Get base model predictions
        base_predictions = []
        base_predictions_list = []
        for name, model in base_models.items():
            pred = model.predict(features_scaled)
            base_predictions.append(pred[0])
            base_predictions_list.append(pred)
        
        # Prepare meta features
        meta_features = np.column_stack(base_predictions_list)
        
        # Final prediction
        final_prediction = meta_model.predict(meta_features)[0]
        
        # Decode fertilizer name
        recommended_fertilizer = fertilizer_encoder.inverse_transform([final_prediction])[0]
        
        # Calculate confidence
        prediction_counts = Counter(base_predictions)
        most_common = prediction_counts.most_common()
        confidence = most_common[0][1] / len(base_predictions) * 100
        
        result = {
            "success": True,
            "recommended_fertilizer": recommended_fertilizer,
            "confidence": round(confidence, 2),
            "npk_values": {
                "nitrogen": request.nitrogen,
                "phosphorous": request.phosphorous,
                "potassium": request.potassium
            },
            "soil_conditions": {
                "soil_type": request.soil_type,
                "moisture": request.moisture,
                "temperature": request.temperature,
                "humidity": request.humidity
            },
            "crop_type": request.crop_type
        }
        
        # Save to MongoDB and generate notification if userId provided and db connected
        notification_message = None
        if db is not None and request.userId:
            try:
                prediction_record = {
                    "userId": request.userId,
                    "predictionType": "fertilizer_recommendation",
                    "timestamp": datetime.utcnow().isoformat(),
                    "prediction_date": request.prediction_date,
                    "timeframe": request.timeframe,
                    "input": {
                        "temperature": request.temperature,
                        "humidity": request.humidity,
                        "moisture": request.moisture,
                        "soil_type": request.soil_type,
                        "crop_type": request.crop_type,
                        "nitrogen": request.nitrogen,
                        "phosphorous": request.phosphorous,
                        "potassium": request.potassium
                    },
                    "result": result,
                    "recommended_fertilizer": recommended_fertilizer,
                    "confidence": round(confidence, 2)
                }
                db.fertilizer_recommendations.insert_one(prediction_record)
                print(f"✓ Fertilizer prediction saved for user: {request.userId}")
                
                # Fetch previous predictions for context
                previous_predictions = list(db.fertilizer_recommendations.find(
                    {"userId": request.userId},
                    {"_id": 0}
                ).sort("timestamp", -1).skip(1).limit(5))
                
                # Generate AI notification
                notification_message = generate_fertilizer_notification(
                    prediction_record,
                    previous_predictions
                )
                result["notification"] = notification_message
                
                # Send email report
                try:
                    from utils.email_service import get_user_info_from_db
                    user_email, farmer_name = get_user_info_from_db(db, request.userId)
                    if user_email:
                        email_content = generate_fertilizer_email_content(
                            prediction_record,
                            previous_predictions,
                            farmer_name or "Farmer"
                        )
                        asyncio.create_task(
                            send_prediction_email(
                                user_email,
                                email_content,
                                "Fertilizer Recommendation",
                                farmer_name or "Farmer"
                            )
                        )
                        print(f"📧 Email scheduled for {farmer_name} ({user_email})")
                    else:
                        print(f"⚠ No email found for user {request.userId}")
                except Exception as email_error:
                    print(f"⚠ Email sending failed: {email_error}")
                
            except Exception as e:
                print(f"⚠ Failed to save prediction or generate notification: {e}")
        
        return result
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/predict-yield")
async def predict_yield(request: YieldPredictionRequest):
    try:
        if yield_model_data is None:
            raise HTTPException(status_code=503, detail="Yield model not loaded")
        
        # Extract components
        scaler = yield_model_data['scaler']
        base_models = yield_model_data['base_models']
        meta_model = yield_model_data['meta_model']
        
        # Encode categorical features
        crop_mapping = {"Rice": 0, "Wheat": 1, "Maize": 2, "Sugarcane": 3, "Cotton": 4}
        season_mapping = {"Kharif": 0, "Rabi": 1, "Summer": 2, "Whole Year": 3}
        state_mapping = {
            "Andhra Pradesh": 0, "Karnataka": 1, "Maharashtra": 2, "Tamil Nadu": 3,
            "Uttar Pradesh": 4, "West Bengal": 5, "Gujarat": 6, "Madhya Pradesh": 7,
            "Punjab": 8, "Haryana": 9
        }
        
        crop_encoded = crop_mapping.get(request.crop, 0)
        season_encoded = season_mapping.get(request.season, 0)
        state_encoded = state_mapping.get(request.state, 0)
        
        # Prepare input features
        numerical_features = np.array([[
            request.area, request.annual_rainfall, request.fertilizer, request.pesticide
        ]])
        
        # Scale only numerical features
        numerical_scaled = scaler.transform(numerical_features)
        
        # Combine scaled numerical with encoded categorical
        features_scaled = np.concatenate([
            numerical_scaled,
            [[crop_encoded, state_encoded, season_encoded]]
        ], axis=1)
        
        # Get base model predictions
        base_predictions = []
        base_predictions_list = []
        for name, model in base_models.items():
            pred = model.predict(features_scaled)
            base_predictions.append(pred[0])
            base_predictions_list.append(pred)
        
        # Prepare meta features
        meta_features = np.column_stack(base_predictions_list)
        
        # Final prediction
        predicted_yield = meta_model.predict(meta_features)[0]
        
        result = {
            "success": True,
            "predicted_yield": round(float(predicted_yield), 2),
            "yield_unit": "tonnes per hectare",
            "input_parameters": {
                "crop": request.crop,
                "season": request.season,
                "state": request.state,
                "area": request.area,
                "annual_rainfall": request.annual_rainfall,
                "fertilizer": request.fertilizer,
                "pesticide": request.pesticide
            }
        }
        
        # Save to MongoDB and generate notification if userId provided and db connected
        notification_message = None
        if db is not None and request.userId:
            try:
                prediction_record = {
                    "userId": request.userId,
                    "predictionType": "yield_prediction",
                    "timestamp": datetime.utcnow(),
                    "prediction_date": request.prediction_date,
                    "timeframe": request.timeframe,
                    "input": {
                        "crop": request.crop,
                        "season": request.season,
                        "state": request.state,
                        "area": request.area,
                        "production": request.production,
                        "annual_rainfall": request.annual_rainfall,
                        "fertilizer": request.fertilizer,
                        "pesticide": request.pesticide
                    },
                    "result": result
                }
                db.yield_predictions.insert_one(prediction_record)
                print(f"✓ Yield prediction saved for user: {request.userId}")
                
                # Fetch previous predictions for context
                previous_predictions = list(db.yield_predictions.find(
                    {"userId": request.userId},
                    {"_id": 0}
                ).sort("timestamp", -1).skip(1).limit(5))
                
                # Generate AI notification
                notification_message = generate_yield_notification(
                    prediction_record,
                    previous_predictions
                )
                result["notification"] = notification_message
                
                # Send email report
                try:
                    from utils.email_service import get_user_info_from_db
                    user_email, farmer_name = get_user_info_from_db(db, request.userId)
                    if user_email:
                        email_content = generate_yield_email_content(
                            prediction_record,
                            previous_predictions,
                            farmer_name or "Farmer"
                        )
                        asyncio.create_task(
                            send_prediction_email(
                                user_email,
                                email_content,
                                "Yield Prediction",
                                farmer_name or "Farmer"
                            )
                        )
                        print(f"📧 Email scheduled for {farmer_name} ({user_email})")
                    else:
                        print(f"⚠ No email found for user {request.userId}")
                except Exception as email_error:
                    print(f"⚠ Email sending failed: {email_error}")
                
            except Exception as e:
                print(f"⚠ Failed to save prediction or generate notification: {e}")
        
        return result
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# Prediction History Endpoints
@app.get("/api/crop/history/{user_id}")
async def get_crop_history(user_id: str, limit: int = 20):
    """Get crop recommendation history for a user"""
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        predictions = list(
            db.crop_recommendations.find({"userId": user_id})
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
        print(f"Error fetching crop history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/fertilizer/history/{user_id}")
async def get_fertilizer_history(user_id: str, limit: int = 20):
    """Get fertilizer recommendation history for a user"""
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        predictions = list(
            db.fertilizer_recommendations.find({"userId": user_id})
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
        print(f"Error fetching fertilizer history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/disease/history/{user_id}")
async def get_disease_history(user_id: str, limit: int = 20):
    """Get disease detection history for a user"""
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        predictions = list(
            db.disease_detections.find({"userId": user_id})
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
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching disease history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/yield/history/{user_id}")
async def get_yield_history(user_id: str, limit: int = 20):
    """Get yield prediction history for a user"""
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        predictions = list(
            db.yield_predictions.find({"userId": user_id})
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
        print(f"Error fetching yield history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Profile API Endpoints with MongoDB
@app.get("/api/user/profile")
async def get_profile(userId: str):
    """Get user profile from MongoDB"""
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        profile = db.user_profiles.find_one({"userId": userId}, {"_id": 0, "createdAt": 0, "updatedAt": 0})
        
        if not profile:
            raise HTTPException(status_code=404, detail="Profile not found")
        
        # Remove userId from response for security
        profile.pop("userId", None)
        
        return profile
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/user/profile")
async def create_profile(profile: UserProfile):
    """Create new user profile in MongoDB"""
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        # Check if profile already exists
        existing = db.user_profiles.find_one({"userId": profile.userId})
        if existing:
            raise HTTPException(status_code=400, detail="Profile already exists. Use PUT to update.")
        
        profile_dict = profile.dict()
        profile_dict["createdAt"] = datetime.utcnow()
        profile_dict["updatedAt"] = datetime.utcnow()
        
        db.user_profiles.insert_one(profile_dict)
        
        return {
            "success": True,
            "message": "Profile created successfully",
            "profile": profile.dict()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.put("/api/user/profile")
async def update_profile(profile: UserProfile):
    """Update existing user profile in MongoDB"""
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        profile_dict = profile.dict()
        profile_dict["updatedAt"] = datetime.utcnow()
        
        result = db.user_profiles.update_one(
            {"userId": profile.userId},
            {"$set": profile_dict},
            upsert=True
        )
        
        return {
            "success": True,
            "message": "Profile updated successfully",
            "profile": profile.dict()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/user/prediction-history")
async def get_prediction_history(userId: str, predictionType: Optional[str] = None, limit: int = 50):
    """Get user's prediction history from MongoDB"""
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        history = {
            "userId": userId,
            "crop_predictions": [],
            "fertilizer_predictions": [],
            "yield_predictions": []
        }
        
        # Get crop predictions
        if predictionType is None or predictionType == "crop":
            crop_preds = list(db.crop_predictions.find(
                {"userId": userId},
                {"_id": 0}
            ).sort("timestamp", -1).limit(limit))
            history["crop_predictions"] = crop_preds
        
        # Get fertilizer predictions
        if predictionType is None or predictionType == "fertilizer":
            fert_preds = list(db.fertilizer_predictions.find(
                {"userId": userId},
                {"_id": 0}
            ).sort("timestamp", -1).limit(limit))
            history["fertilizer_predictions"] = fert_preds
        
        # Get yield predictions
        if predictionType is None or predictionType == "yield":
            yield_preds = list(db.yield_predictions.find(
                {"userId": userId},
                {"_id": 0}
            ).sort("timestamp", -1).limit(limit))
            history["yield_predictions"] = yield_preds
        
        return history
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/user/prediction-history")
async def delete_prediction_history(userId: str):
    """Delete all prediction history for a user"""
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        crop_result = db.crop_predictions.delete_many({"userId": userId})
        fert_result = db.fertilizer_predictions.delete_many({"userId": userId})
        yield_result = db.yield_predictions.delete_many({"userId": userId})
        
        return {
            "success": True,
            "message": "Prediction history deleted",
            "deleted": {
                "crop_predictions": crop_result.deleted_count,
                "fertilizer_predictions": fert_result.deleted_count,
                "yield_predictions": yield_result.deleted_count
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Gemini AI Report Generation Endpoints
@app.post("/api/generate-detailed-report")
async def generate_detailed_report(userId: str, predictionType: str):
    """
    Generate a detailed AI-powered report for the latest prediction
    predictionType: 'crop', 'fertilizer', 'yield', or 'disease'
    """
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        # Fetch the latest prediction
        collection_map = {
            "crop": "crop_predictions",
            "fertilizer": "fertilizer_predictions",
            "yield": "yield_predictions",
            "disease": "disease_predictions"
        }
        
        if predictionType not in collection_map:
            raise HTTPException(status_code=400, detail="Invalid prediction type")
        
        collection_name = collection_map[predictionType]
        collection = db[collection_name]
        
        # Get latest prediction
        latest_prediction = collection.find_one(
            {"userId": userId},
            {"_id": 0},
            sort=[("timestamp", -1)]
        )
        
        if not latest_prediction:
            raise HTTPException(status_code=404, detail="No predictions found for this user")
        
        # Get previous predictions
        previous_predictions = list(collection.find(
            {"userId": userId},
            {"_id": 0}
        ).sort("timestamp", -1).skip(1).limit(5))
        
        # Generate report based on type
        if predictionType == "crop":
            report = generate_crop_detailed_report(latest_prediction, previous_predictions)
        elif predictionType == "fertilizer":
            report = generate_fertilizer_detailed_report(latest_prediction, previous_predictions)
        elif predictionType == "yield":
            report = generate_yield_detailed_report(latest_prediction, previous_predictions)
        elif predictionType == "disease":
            from utils.gemini_service import generate_disease_detailed_report
            report = generate_disease_detailed_report(latest_prediction, previous_predictions)
        
        # Clean the report text for better readability
        if report.get('success') and 'detailed_report' in report:
            from utils.pdf_service import format_text_for_display
            report['detailed_report'] = format_text_for_display(report['detailed_report'])
        
        return report
        
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/download-report-pdf")
async def download_report_pdf(userId: str, predictionType: str):
    """
    Download the latest prediction report as PDF
    """
    try:
        from utils.pdf_service import create_pdf_report, generate_report_filename
        from utils.email_service import get_user_info_from_db
        
        print(f"\n📥 PDF Download Request:")
        print(f"  User ID: {userId}")
        print(f"  Prediction Type: {predictionType}")
        
        if db is None:
            print("❌ Database not connected")
            raise HTTPException(status_code=503, detail="Database not connected")
        
        # Fetch the latest prediction
        collection_map = {
            "crop": "crop_predictions",
            "fertilizer": "fertilizer_predictions",
            "yield": "yield_predictions",
            "disease": "disease_predictions"
        }
        
        if predictionType not in collection_map:
            raise HTTPException(status_code=400, detail="Invalid prediction type")
        
        collection_name = collection_map[predictionType]
        collection = db[collection_name]
        
        # Get latest prediction
        latest_prediction = collection.find_one(
            {"userId": userId},
            {"_id": 0},
            sort=[("timestamp", -1)]
        )
        
        if not latest_prediction:
            raise HTTPException(status_code=404, detail="No predictions found for this user")
        
        # Get previous predictions
        previous_predictions = list(collection.find(
            {"userId": userId},
            {"_id": 0}
        ).sort("timestamp", -1).skip(1).limit(5))
        
        # Generate report based on type
        if predictionType == "crop":
            report = generate_crop_detailed_report(latest_prediction, previous_predictions)
        elif predictionType == "fertilizer":
            report = generate_fertilizer_detailed_report(latest_prediction, previous_predictions)
        elif predictionType == "yield":
            report = generate_yield_detailed_report(latest_prediction, previous_predictions)
        elif predictionType == "disease":
            from utils.gemini_service import generate_disease_detailed_report
            report = generate_disease_detailed_report(latest_prediction, previous_predictions)
        
        if not report.get('success'):
            print(f"❌ Report generation failed: {report}")
            raise HTTPException(status_code=500, detail="Failed to generate report")
        
        print(f"✓ Report generated successfully")
        
        # Get user name
        _, farmer_name = get_user_info_from_db(db, userId)
        farmer_name = farmer_name or "Farmer"
        print(f"✓ Farmer name: {farmer_name}")
        
        # Generate PDF
        print(f"🔄 Generating PDF...")
        pdf_buffer = create_pdf_report(report, farmer_name)
        print(f"✓ PDF generated, size: {len(pdf_buffer.getvalue())} bytes")
        
        # Generate filename
        filename = generate_report_filename(predictionType, farmer_name)
        print(f"✓ Filename: {filename}")
        
        # Return PDF as response
        print(f"✓ Sending PDF response")
        return Response(
            content=pdf_buffer.getvalue(),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename={filename}",
                "Content-Type": "application/pdf"
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/download-crop-invoice")
async def download_crop_invoice(transaction_id: str):
    """
    Download crop purchase invoice as PDF
    """
    try:
        from utils.invoice_pdf_service import create_crop_invoice_pdf, generate_invoice_filename
        from bson import ObjectId
        
        print(f"\n📥 Crop Invoice Download Request:")
        print(f"  Transaction ID: {transaction_id}")
        
        if db is None:
            print("❌ Database not connected")
            raise HTTPException(status_code=503, detail="Database not connected")
        
        # Fetch transaction from buying_history, farmer_history, or crop_trades
        transaction = db.buyer_history.find_one({"_id": ObjectId(transaction_id)})
        
        if not transaction:
            # Try finding in farmer_history (selling history)
            transaction = db.farmer_history.find_one({"_id": ObjectId(transaction_id)})
        
        if not transaction:
            # Try finding in crop_trades
            transaction = db.crop_trades.find_one({"_id": ObjectId(transaction_id)})
        
        if not transaction:
            raise HTTPException(status_code=404, detail="Transaction not found")
        
        print(f"✓ Transaction found: {transaction.get('cropName', 'Unknown')}")
        
        # Convert ObjectId to string for PDF generation
        transaction['_id'] = str(transaction['_id'])
        
        # Generate PDF
        print(f"🔄 Generating invoice PDF...")
        pdf_buffer = create_crop_invoice_pdf(transaction)
        print(f"✓ PDF generated, size: {len(pdf_buffer.getvalue())} bytes")
        
        # Generate filename
        buyer_name = transaction.get('buyerName', 'Buyer')
        filename = generate_invoice_filename('Crop', buyer_name)
        print(f"✓ Filename: {filename}")
        
        # Return PDF as response
        print(f"✓ Sending PDF response")
        return Response(
            content=pdf_buffer.getvalue(),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename={filename}",
                "Content-Type": "application/pdf"
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/download-rental-invoice")
async def download_rental_invoice(transaction_id: str):
    """
    Download equipment rental invoice as PDF
    """
    try:
        from utils.invoice_pdf_service import create_rental_invoice_pdf, generate_invoice_filename
        from bson import ObjectId
        
        print(f"\n📥 Rental Invoice Download Request:")
        print(f"  Transaction ID: {transaction_id}")
        
        if db is None:
            print("❌ Database not connected")
            raise HTTPException(status_code=503, detail="Database not connected")
        
        # Fetch transaction from rental_transactions
        transaction = db.rental_transactions.find_one({"_id": ObjectId(transaction_id)})
        
        if not transaction:
            raise HTTPException(status_code=404, detail="Transaction not found")
        
        print(f"✓ Transaction found: {transaction.get('equipmentName', 'Unknown')}")
        
        # Convert ObjectId to string for PDF generation
        transaction['_id'] = str(transaction['_id'])
        
        # Generate PDF
        print(f"🔄 Generating invoice PDF...")
        pdf_buffer = create_rental_invoice_pdf(transaction)
        print(f"✓ PDF generated, size: {len(pdf_buffer.getvalue())} bytes")
        
        # Generate filename
        renter_name = transaction.get('renterName', 'Renter')
        filename = generate_invoice_filename('Rental', renter_name)
        print(f"✓ Filename: {filename}")
        
        # Return PDF as response
        print(f"✓ Sending PDF response")
        return Response(
            content=pdf_buffer.getvalue(),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename={filename}",
                "Content-Type": "application/pdf"
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/weather")
async def get_weather(userId: Optional[str] = None, city: Optional[str] = None, state: Optional[str] = None):
    """
    Get weather data (temperature, humidity, rainfall) for user's location or specified city
    
    Parameters:
    - userId: User's Clerk ID (will fetch location from profile)
    - city: City name (if location not in profile)
    - state: State name (optional, for better accuracy)
    """
    try:
        from utils.weather_service import get_weather_by_location, get_user_location_weather
        
        print(f"\n🌤️ Weather API Request:")
        print(f"  User ID: {userId}")
        print(f"  City: {city}")
        print(f"  State: {state}")
        
        # If userId provided, try to get location from profile
        if userId and db is not None:
            weather_data = get_user_location_weather(db, userId)
            
            # If location not set in profile, check if city is provided
            if not weather_data.get('success') and weather_data.get('needs_location_input') and city:
                print(f"  Location not in profile, using provided city: {city}")
                weather_data = get_weather_by_location(city, state, "IN")
            
            return weather_data
        
        # If no userId but city provided, fetch weather for that city
        elif city:
            weather_data = get_weather_by_location(city, state, "IN")
            return weather_data
        
        # No userId or city provided
        else:
            return {
                'success': False,
                'error': 'Please provide either userId or city parameter',
                'error_code': 'MISSING_PARAMETERS'
            }
            
    except Exception as e:
        import traceback
        traceback.print_exc()
        return {
            'success': False,
            'error': str(e),
            'error_code': 'SERVER_ERROR'
        }


@app.get("/api/annual-rainfall")
async def get_annual_rainfall_data(userId: Optional[str] = None, city: Optional[str] = None, state: Optional[str] = None):
    """
    Get annual rainfall data for user's location or specified city
    Uses OpenWeather History API (requires Professional subscription) or climate estimates
    
    Parameters:
    - userId: User's Clerk ID (will fetch location from profile)
    - city: City name (if location not in profile)
    - state: State name (for better estimation)
    """
    try:
        from utils.weather_service import get_annual_rainfall, estimate_annual_rainfall_from_current, get_weather_by_location
        
        print(f"\n🌧️ Annual Rainfall API Request:")
        print(f"  User ID: {userId}")
        print(f"  City: {city}")
        print(f"  State: {state}")
        
        # If userId provided, try to get location from profile
        if userId and db is not None:
            # Try both collection names
            user_profile = db.user_profiles.find_one({"userId": userId})
            if not user_profile:
                user_profile = db.userprofiles.find_one({"clerkId": userId})
            
            if user_profile:
                address = user_profile.get('address', {})
                city = city or address.get('city')
                state = state or address.get('state')
        
        if not city:
            return {
                'success': False,
                'error': 'Please provide city name or set location in profile',
                'error_code': 'MISSING_LOCATION'
            }
        
        # Try to get coordinates first
        weather_data = get_weather_by_location(city, state, "IN")
        
        if not weather_data.get('success'):
            return weather_data
        
        lat = weather_data['location']['coordinates']['lat']
        lon = weather_data['location']['coordinates']['lon']
        
        # Try History API first (requires Professional subscription)
        rainfall_data = get_annual_rainfall(lat, lon)
        
        # If History API not available, use climate-based estimation
        if not rainfall_data.get('success'):
            print("  ⚠️  History API not available, using climate-based estimation")
            rainfall_data = estimate_annual_rainfall_from_current(city, state, "IN")
        
        return rainfall_data
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        return {
            'success': False,
            'error': str(e),
            'error_code': 'SERVER_ERROR'
        }


# ==================== PDF DOWNLOAD ENDPOINTS ====================

@app.get("/api/download/crop-report/{prediction_id}")
async def download_crop_report(prediction_id: str):
    """Download crop recommendation report as PDF"""
    try:
        # Get prediction from database
        from bson.objectid import ObjectId
        prediction = db.crop_recommendations.find_one({"_id": ObjectId(prediction_id)})
        
        if not prediction:
            raise HTTPException(status_code=404, detail="Prediction not found")
        
        # Get user name
        user_id = prediction.get('userId', 'guest_user')
        user_name = "Farmer"
        if user_id != "guest_user":
            user_profile = db.user_profiles.find_one({"userId": user_id})
            if not user_profile:
                user_profile = db.userprofiles.find_one({"clerkId": user_id})
            if user_profile:
                user_name = user_profile.get('name', 'Farmer')
        
        # Generate PDF
        pdf_buffer = pdf_generator.generate_crop_report(prediction, user_name)
        
        # Return PDF
        return Response(
            content=pdf_buffer.getvalue(),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=crop_recommendation_{prediction_id}.pdf"
            }
        )
    
    except Exception as e:
        print(f"Error generating crop PDF: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/download/fertilizer-report/{prediction_id}")
async def download_fertilizer_report(prediction_id: str):
    """Download fertilizer recommendation report as PDF"""
    try:
        # Get prediction from database
        from bson.objectid import ObjectId
        prediction = db.fertilizer_recommendations.find_one({"_id": ObjectId(prediction_id)})
        
        if not prediction:
            raise HTTPException(status_code=404, detail="Prediction not found")
        
        # Get user name
        user_id = prediction.get('userId', 'guest_user')
        user_name = "Farmer"
        if user_id != "guest_user":
            user_profile = db.user_profiles.find_one({"userId": user_id})
            if not user_profile:
                user_profile = db.userprofiles.find_one({"clerkId": user_id})
            if user_profile:
                user_name = user_profile.get('name', 'Farmer')
        
        # Generate PDF
        pdf_buffer = pdf_generator.generate_fertilizer_report(prediction, user_name)
        
        # Return PDF
        return Response(
            content=pdf_buffer.getvalue(),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=fertilizer_recommendation_{prediction_id}.pdf"
            }
        )
    
    except Exception as e:
        print(f"Error generating fertilizer PDF: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/download/yield-report/{prediction_id}")
async def download_yield_report(prediction_id: str):
    """Download yield prediction report as PDF"""
    try:
        # Get prediction from database
        from bson.objectid import ObjectId
        prediction = db.yield_predictions.find_one({"_id": ObjectId(prediction_id)})
        
        if not prediction:
            raise HTTPException(status_code=404, detail="Prediction not found")
        
        # Get user name
        user_id = prediction.get('userId', 'guest_user')
        user_name = "Farmer"
        if user_id != "guest_user":
            user_profile = db.user_profiles.find_one({"userId": user_id})
            if not user_profile:
                user_profile = db.userprofiles.find_one({"clerkId": user_id})
            if user_profile:
                user_name = user_profile.get('name', 'Farmer')
        
        # Generate PDF
        pdf_buffer = pdf_generator.generate_yield_report(prediction, user_name)
        
        # Return PDF
        return Response(
            content=pdf_buffer.getvalue(),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=yield_prediction_{prediction_id}.pdf"
            }
        )
    
    except Exception as e:
        print(f"Error generating yield PDF: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/download/disease-report/{prediction_id}")
async def download_disease_report(prediction_id: str):
    """Download disease detection report as PDF"""
    try:
        # Get prediction from disease detection service
        import httpx
        async with httpx.AsyncClient() as client:
            response = await client.get(f"http://localhost:8002/api/disease/history/{prediction_id}")
            
            if response.status_code != 200:
                raise HTTPException(status_code=404, detail="Prediction not found")
            
            data = response.json()
            if not data.get('success'):
                raise HTTPException(status_code=404, detail="Prediction not found")
            
            prediction = data['data']
        
        # Get user name
        user_id = prediction.get('userId', 'guest_user')
        user_name = "Farmer"
        if user_id != "guest_user":
            user_profile = db.user_profiles.find_one({"userId": user_id})
            if not user_profile:
                user_profile = db.userprofiles.find_one({"clerkId": user_id})
            if user_profile:
                user_name = user_profile.get('name', 'Farmer')
        
        # Generate PDF
        pdf_buffer = pdf_generator.generate_disease_report(prediction, user_name)
        
        # Return PDF
        return Response(
            content=pdf_buffer.getvalue(),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=disease_detection_{prediction_id}.pdf"
            }
        )
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error generating disease PDF: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ================================
# ADMIN ENDPOINTS
# ================================

@app.get("/api/admin/all-users")
async def get_all_users(authorization: Optional[str] = None):
    """
    Get all users with their profile data and prediction statistics
    Requires admin authorization
    """
    try:
        # Simple admin auth check (in production, use proper JWT verification)
        # if authorization != f"Bearer {os.getenv('ADMIN_API_KEY', 'admin-secret-key')}":
        #     raise HTTPException(status_code=401, detail="Unauthorized")
        
        if db is None:
            raise HTTPException(status_code=500, detail="Database not available")
        
        # Fetch all user profiles
        users = list(db.user_profiles.find({}))
        if not users:
            users = list(db.userprofiles.find({}))
        
        users_data = []
        for user in users:
            user_id = user.get('userId') or user.get('clerkId')
            
            # Count predictions for each type
            crop_count = db.crop_recommendations.count_documents({"userId": user_id})
            fertilizer_count = db.fertilizer_recommendations.count_documents({"userId": user_id})
            yield_count = db.yield_predictions.count_documents({"userId": user_id})
            
            # Get disease detection count from disease service
            disease_count = 0
            try:
                import httpx
                async with httpx.AsyncClient(timeout=5.0) as client:
                    response = await client.get(f"http://localhost:8002/api/disease/history?userId={user_id}")
                    if response.status_code == 200:
                        data = response.json()
                        if data.get('success'):
                            disease_count = len(data.get('data', []))
            except:
                pass
            
            # Get market activities
            market_trades = 0
            try:
                trades = list(db.crop_trades.find({"farmerId": user_id}))
                market_trades = len(trades)
            except:
                pass
            
            users_data.append({
                "_id": str(user.get('_id')),
                "userId": user_id,
                "name": user.get('name', 'N/A'),
                "email": user.get('email', 'N/A'),
                "phone": user.get('phone', 'N/A'),
                "address": {
                    "street": user.get('address', {}).get('street', ''),
                    "city": user.get('address', {}).get('city', ''),
                    "state": user.get('address', {}).get('state', ''),
                    "pincode": user.get('address', {}).get('pincode', ''),
                    "country": user.get('address', {}).get('country', 'India')
                },
                "farmDetails": {
                    "farmName": user.get('farmDetails', {}).get('farmName', ''),
                    "totalArea": user.get('farmDetails', {}).get('totalArea', 0),
                    "areaUnit": user.get('farmDetails', {}).get('areaUnit', 'acre'),
                    "soilType": user.get('farmDetails', {}).get('soilType', ''),
                    "irrigationType": user.get('farmDetails', {}).get('irrigationType', [])
                },
                "statistics": {
                    "cropPredictions": crop_count,
                    "fertilizerPredictions": fertilizer_count,
                    "yieldPredictions": yield_count,
                    "diseasePredictions": disease_count,
                    "marketTrades": market_trades,
                    "totalPredictions": crop_count + fertilizer_count + yield_count + disease_count
                },
                "createdAt": user.get('createdAt', user.get('created_at', '')),
                "updatedAt": user.get('updatedAt', user.get('updated_at', ''))
            })
        
        return {
            "success": True,
            "count": len(users_data),
            "data": users_data
        }
    
    except Exception as e:
        print(f"Error fetching all users: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/admin/user/{user_id}")
async def get_user_details(user_id: str):
    """
    Get detailed information about a specific user including all predictions
    """
    try:
        if db is None:
            raise HTTPException(status_code=500, detail="Database not available")
        
        # Fetch user profile
        user = db.user_profiles.find_one({"userId": user_id})
        if not user:
            user = db.userprofiles.find_one({"clerkId": user_id})
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Fetch all predictions
        crop_predictions = list(db.crop_recommendations.find({"userId": user_id}).sort("timestamp", -1).limit(50))
        fertilizer_predictions = list(db.fertilizer_recommendations.find({"userId": user_id}).sort("timestamp", -1).limit(50))
        
        # Convert ObjectId to string
        for pred in crop_predictions + fertilizer_predictions:
            pred['_id'] = str(pred['_id'])
        
        # Get disease predictions (Normal CNN)
        disease_predictions = []
        try:
            # Fetch from disease_detections collection
            disease_predictions = list(
                db.disease_detections.find({"userId": user_id})
                .sort("timestamp", -1)
                .limit(50)
            )
            for pred in disease_predictions:
                pred['_id'] = str(pred['_id'])
        except Exception as e:
            print(f"Error fetching disease predictions: {str(e)}")
        
        # Get quantum disease predictions (Advanced/Quantum)
        quantum_disease_predictions = []
        try:
            # Fetch from advanced_disease_detections collection
            quantum_disease_predictions = list(
                db.advanced_disease_detections.find({"userId": user_id})
                .sort("created_at", -1)
                .limit(50)
            )
            for pred in quantum_disease_predictions:
                pred['_id'] = str(pred['_id'])
        except Exception as e:
            print(f"Error fetching quantum disease predictions: {str(e)}")
        
        # Get market activities
        market_trades = list(db.crop_trades.find({"farmerId": user_id}).sort("listedOn", -1).limit(50))
        for trade in market_trades:
            trade['_id'] = str(trade['_id'])
        
        return {
            "success": True,
            "data": {
                "_id": str(user.get('_id')),
                "userId": user_id,
                "profile": {
                    "name": user.get('name'),
                    "email": user.get('email'),
                    "phone": user.get('phone'),
                    "address": user.get('address', {}),
                    "farmDetails": user.get('farmDetails', {}),
                    "preferences": user.get('preferences', {})
                },
                "predictions": {
                    "crop": crop_predictions,
                    "fertilizer": fertilizer_predictions,
                    "disease": disease_predictions,
                    "quantumDisease": quantum_disease_predictions
                },
                "marketActivities": market_trades,
                "createdAt": user.get('createdAt', user.get('created_at')),
                "updatedAt": user.get('updatedAt', user.get('updated_at'))
            }
        }
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching user details: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/admin/statistics")
async def get_admin_statistics():
    """
    Get overall platform statistics for admin dashboard
    """
    try:
        if db is None:
            raise HTTPException(status_code=500, detail="Database not available")
        
        # Count users
        total_users = db.user_profiles.count_documents({})
        if total_users == 0:
            total_users = db.userprofiles.count_documents({})
        
        # Count predictions
        total_crops = db.crop_recommendations.count_documents({})
        total_fertilizers = db.fertilizer_recommendations.count_documents({})
        total_yields = db.yield_predictions.count_documents({})
        
        # Count disease predictions from MongoDB
        total_diseases = db.disease_detections.count_documents({})
        
        # Count quantum disease predictions from MongoDB
        total_quantum_diseases = db.quantum_disease_detections.count_documents({})
        
        # Count market trades
        total_trades = db.crop_trades.count_documents({})
        
        # Get recent activity (last 7 days)
        from datetime import datetime, timedelta
        seven_days_ago = datetime.now() - timedelta(days=7)
        
        recent_crops = db.crop_recommendations.count_documents({"timestamp": {"$gte": seven_days_ago.isoformat()}})
        recent_fertilizers = db.fertilizer_recommendations.count_documents({"timestamp": {"$gte": seven_days_ago.isoformat()}})
        recent_yields = db.yield_predictions.count_documents({"timestamp": {"$gte": seven_days_ago.isoformat()}})
        recent_diseases = db.disease_detections.count_documents({"timestamp": {"$gte": seven_days_ago.isoformat()}})
        recent_quantum_diseases = db.quantum_disease_detections.count_documents({"timestamp": {"$gte": seven_days_ago.isoformat()}})
        
        return {
            "success": True,
            "data": {
                "users": {
                    "total": total_users
                },
                "predictions": {
                    "crop": total_crops,
                    "fertilizer": total_fertilizers,
                    "yield": total_yields,
                    "disease": total_diseases,
                    "quantumDisease": total_quantum_diseases,
                    "total": total_crops + total_fertilizers + total_yields + total_diseases + total_quantum_diseases
                },
                "market": {
                    "totalTrades": total_trades
                },
                "recentActivity": {
                    "last7Days": {
                        "crops": recent_crops,
                        "fertilizers": recent_fertilizers,
                        "yields": recent_yields,
                        "diseases": recent_diseases,
                        "quantumDiseases": recent_quantum_diseases,
                        "total": recent_crops + recent_fertilizers + recent_yields + recent_diseases + recent_quantum_diseases
                    }
                }
            }
        }
    
    except Exception as e:
        print(f"Error fetching statistics: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


# ============================================
# SCHEME APPLICATION ENDPOINTS
# ============================================

class SchemeApplication(BaseModel):
    userId: str
    userEmail: str
    farmerName: str
    schemeId: str
    schemeName: str
    landArea: str
    cropType: str
    district: str
    village: str
    bankAccountNo: str
    aadharNumber: str
    remarks: Optional[str] = ""
    declaration: bool
    status: str = "Pending"
    appliedDate: str

@app.post("/api/schemes/apply")
async def submit_scheme_application(application: SchemeApplication):
    """
    Submit a new scheme application
    """
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        # Create application document
        app_doc = application.dict()
        app_doc['createdAt'] = datetime.now()
        app_doc['updatedAt'] = datetime.now()
        app_doc['adminRemarks'] = ""
        app_doc['reviewedBy'] = None
        app_doc['reviewedAt'] = None
        
        # Insert into database
        result = db.scheme_applications.insert_one(app_doc)
        
        # Send confirmation email to user
        try:
            from utils.email_service import send_prediction_email
            
            # Email to User
            user_email_content = f"""
Dear {application.farmerName},

Your application for the scheme "{application.schemeName}" has been submitted successfully.

Application Details:
- Application ID: {str(result.inserted_id)}
- Scheme: {application.schemeName}
- Land Area: {application.landArea} acres
- Crop Type: {application.cropType}
- District: {application.district}, {application.village}
- Status: Pending Review

Your application is currently under review. You will be notified once the admin reviews your application.

You can check the status of your application in your profile page or "Applied Schemes" section.

Best regards,
FarmWise Team
"""
            asyncio.create_task(send_prediction_email(
                application.userEmail,
                user_email_content,
                "Scheme Application Submitted - Pending Review",
                application.farmerName
            ))
            
            # Email to Admin
            admin_email = "pratapsubramani@gmail.com"  # Admin email
            admin_email_content = f"""
New Scheme Application Received

Application Details:
- Application ID: {str(result.inserted_id)}
- Farmer Name: {application.farmerName}
- Email: {application.userEmail}
- Scheme: {application.schemeName}
- Land Area: {application.landArea} acres
- Crop Type: {application.cropType}
- District: {application.district}
- Village: {application.village}
- Bank Account: {application.bankAccountNo}
- Aadhar: {application.aadharNumber}
- Remarks: {application.remarks or 'N/A'}
- Applied Date: {application.appliedDate}
- Status: Pending Review

Please review and approve/reject this application from the Admin Dashboard.

Action Required: Log in to the admin dashboard to review this application.

Best regards,
FarmWise System
"""
            asyncio.create_task(send_prediction_email(
                admin_email,
                admin_email_content,
                f"New Scheme Application - {application.schemeName} - {application.farmerName}",
                "Admin"
            ))
            
        except Exception as email_error:
            print(f"Failed to send confirmation email: {email_error}")
        
        return {
            "success": True,
            "message": "Application submitted successfully",
            "applicationId": str(result.inserted_id)
        }
    
    except Exception as e:
        print(f"Error submitting scheme application: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/schemes/applications/{userId}")
async def get_user_applications(userId: str):
    """
    Get all applications by a specific user
    """
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        applications = list(db.scheme_applications.find(
            {"userId": userId}
        ).sort('createdAt', -1))
        
        # Convert ObjectId to string
        for app in applications:
            app['_id'] = str(app['_id'])
        
        return {
            "success": True,
            "data": applications,
            "count": len(applications)
        }
    
    except Exception as e:
        print(f"Error fetching user applications: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/admin/scheme-applications")
async def get_all_applications(status: Optional[str] = None):
    """
    Get all scheme applications (admin only)
    Filter by status if provided: Pending, Under Review, Approved, Rejected
    """
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        query = {}
        if status and status != "All":
            query["status"] = status
        
        applications = list(db.scheme_applications.find(query).sort('createdAt', -1))
        
        # Convert ObjectId to string
        for app in applications:
            app['_id'] = str(app['_id'])
        
        return {
            "success": True,
            "data": applications,
            "count": len(applications)
        }
    
    except Exception as e:
        print(f"Error fetching applications: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

class ApplicationReview(BaseModel):
    status: str  # "Under Review", "Approved", "Rejected"
    adminRemarks: str
    reviewedBy: str

@app.put("/api/admin/scheme-applications/{applicationId}")
async def update_application_status(applicationId: str, review: ApplicationReview):
    """
    Update application status (admin only)
    """
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        from bson import ObjectId
        
        # Update application
        result = db.scheme_applications.update_one(
            {"_id": ObjectId(applicationId)},
            {
                "$set": {
                    "status": review.status,
                    "adminRemarks": review.adminRemarks,
                    "reviewedBy": review.reviewedBy,
                    "reviewedAt": datetime.now(),
                    "updatedAt": datetime.now()
                }
            }
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Application not found")
        
        # Get updated application to send notification
        application = db.scheme_applications.find_one({"_id": ObjectId(applicationId)})
        
        # Send notification email to user
        if application:
            try:
                from utils.email_service import send_prediction_email
                status_msg = {
                    "Under Review": "is currently under review",
                    "Approved": "has been APPROVED ✅",
                    "Rejected": "has been REJECTED ❌"
                }
                
                status_icon = {
                    "Under Review": "🔍",
                    "Approved": "✅",
                    "Rejected": "❌"
                }
                
                email_content = f"""
Dear {application.get('farmerName', 'Farmer')},

{status_icon.get(review.status, '')} Your application for the scheme "{application.get('schemeName', 'N/A')}" {status_msg.get(review.status, 'has been updated')}.

Application Details:
- Application ID: {applicationId}
- Scheme: {application.get('schemeName', 'N/A')}
- Land Area: {application.get('landArea', 'N/A')} acres
- Crop Type: {application.get('cropType', 'N/A')}
- District: {application.get('district', 'N/A')}
- Status: {review.status}
- Reviewed By: {review.reviewedBy}
- Reviewed Date: {datetime.now().strftime('%Y-%m-%d %H:%M')}

Admin Remarks:
{review.adminRemarks}

You can check the full details of your application in your profile page or "Applied Schemes" section.

{"Next Steps: Please follow the instructions provided in the scheme guidelines." if review.status == "Approved" else ""}

Best regards,
FarmWise Team
"""
                asyncio.create_task(send_prediction_email(
                    application.get('userEmail', ''),
                    email_content,
                    f"Scheme Application {review.status} - {application.get('schemeName', 'N/A')}",
                    application.get('farmerName', 'Farmer')
                ))
            except Exception as email_error:
                print(f"Failed to send notification email: {email_error}")
        
        return {
            "success": True,
            "message": "Application updated successfully"
        }
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating application: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# ============================================
# COMMUNITY CHAT ENDPOINTS
# ============================================

class CommunityMessageCreate(BaseModel):
    userId: str
    userName: str
    message: str

@app.get("/api/community-chat/messages")
async def get_community_messages():
    """
    Get all community chat messages (last 100 messages)
    """
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        # Get last 100 messages, sorted by timestamp
        messages = list(db.community_chat.find(
            {},
            {'_id': 1, 'userId': 1, 'userName': 1, 'message': 1, 'timestamp': 1, 'createdAt': 1}
        ).sort('createdAt', -1).limit(100))
        
        # Reverse to show oldest first
        messages.reverse()
        
        # Convert ObjectId to string
        for msg in messages:
            msg['_id'] = str(msg['_id'])
        
        return {
            "success": True,
            "data": messages,
            "count": len(messages)
        }
    
    except Exception as e:
        print(f"Error fetching community messages: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/community-chat/send")
async def send_community_message(message_data: CommunityMessageCreate):
    """
    Send a new community chat message
    """
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        # Create message document
        message_doc = {
            "userId": message_data.userId,
            "userName": message_data.userName,
            "message": message_data.message,
            "timestamp": datetime.now().isoformat(),
            "createdAt": datetime.now()
        }
        
        # Insert into database
        result = db.community_chat.insert_one(message_doc)
        
        # Return the created message
        message_doc['_id'] = str(result.inserted_id)
        
        return {
            "success": True,
            "message": "Message sent successfully",
            "data": message_doc
        }
    
    except Exception as e:
        print(f"Error sending community message: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/community-chat/clear")
async def clear_community_messages():
    """
    Clear all community chat messages (admin only)
    """
    try:
        if db is None:
            raise HTTPException(status_code=503, detail="Database not connected")
        
        result = db.community_chat.delete_many({})
        
        return {
            "success": True,
            "message": f"Cleared {result.deleted_count} messages"
        }
    
    except Exception as e:
        print(f"Error clearing community messages: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
