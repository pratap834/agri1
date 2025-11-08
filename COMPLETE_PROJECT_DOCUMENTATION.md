# 🌾 FarmWise Agricultural AI Platform - Complete Documentation

## Project Overview

FarmWise is a comprehensive agricultural AI platform that provides farmers with intelligent crop recommendations, disease detection, yield predictions, and government scheme applications. The platform integrates advanced machine learning models, quantum computing, and modern web technologies to deliver accurate agricultural insights.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js 18+ and npm
- Python 3.8+
- MongoDB running on localhost:27017
- Git

### Installation Steps

1. **Clone & Setup**
   ```bash
   git clone <repository-url>
   cd project_4gri
   ```

2. **Backend Setup**
   ```bash
   cd backend
   python -m venv disease_env
   .\disease_env\Scripts\activate  # Windows
   pip install -r requirements.txt
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   ```

4. **Environment Configuration**
   Create `.env.local` in frontend:
   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
   CLERK_SECRET_KEY=your_clerk_secret
   MONGODB_URI=mongodb://localhost:27017
   ADMIN_USERNAME=admin
   ADMIN_PASSWORD=FarmWise@Admin2025
   ```

5. **Start Services**
   ```bash
   # Option 1: Use batch files
   START_PROJECT.bat
   
   # Option 2: Manual start
   # Terminal 1: Backend
   cd backend && python api/api_server_mongodb.py
   
   # Terminal 2: Frontend
   cd frontend && npm run dev
   ```

---

## 🎯 Core Features

### 1. Authentication System

#### Dual Authentication Methods

**Method 1: Clerk-Based Authentication**
- Modern OAuth integration
- Social login support
- Secure session management
- Email-based admin access

**Method 2: Admin Portal Authentication**
- Username/password for administrators
- Token-based session management
- Direct admin access

#### Admin Email Access
- **Configured Admin Email**: `pratapsubramani@gmail.com`
- **Access Flow**:
  1. Sign in through Clerk with admin email
  2. System automatically detects admin status
  3. Redirects to admin dashboard
  4. Full admin privileges granted

### 2. Disease Detection System

#### Simple Disease Detection
- **Route**: `/disease-detection`
- **Features**: Single image upload, basic CNN model
- **Models**: Standard plant disease detection model

#### Advanced Disease Detection
- **Route**: `/advanced-disease-detection`
- **Features**: 
  - Multi-image upload (3-5 images)
  - Dual-model AI system
  - Voting algorithm for consensus
  - Enhanced accuracy through ensemble methods

**Algorithm**:
```python
# For each uploaded image:
for image in images:
    pred1 = model1.predict(image)
    pred2 = model2.predict(image)
    all_predictions.extend([pred1, pred2])

# Count all predictions
from collections import Counter
vote_counter = Counter(all_predictions)

# Get most common result
final_result = vote_counter.most_common(1)[0]
```

#### Quantum Disease Detection
- **Route**: `/disease-detection-quantum`
- **Features**:
  - Quantum-enhanced AI models
  - 4-qubit and 8-qubit VQC (Variational Quantum Circuits)
  - Hybrid Classical-Quantum CNN architecture
  - Access only via direct link (not in dashboard)

**Quantum Architecture**:
```
EfficientNet-B0 Backbone (1280 features)
    ↓
Classical Encoder [1280 → 1024 → 512 → 256 → 32]
    ↓
Quantum Compressor [32 → 4/8 qubits]
    ↓
VQC (Variational Quantum Circuit)
  - Angle embedding (X, Y, Z rotations)
    ↓
Quantum Classifier [4/8 → 128 → 38 classes]
```

### 3. Agricultural Predictions

#### Crop Recommendation
- **Route**: `/crop-recommendation`
- **Inputs**: Soil parameters (N, P, K, pH, temperature, humidity, rainfall)
- **Output**: Recommended crop with confidence score
- **Model**: Random Forest Classifier

#### Fertilizer Recommendation
- **Route**: `/fertilizer-recommendation`
- **Inputs**: Soil nutrients, crop type, environmental conditions
- **Output**: Optimal fertilizer recommendation
- **Model**: Decision Tree with nutrient optimization

#### Yield Prediction
- **Route**: `/yield-prediction`
- **Inputs**: Crop type, area, environmental factors
- **Output**: Expected yield in quintals per hectare
- **Model**: Regression-based yield estimation

### 4. Government Schemes System

#### Scheme Application Process
1. **Browse Schemes**: View available government schemes
2. **Apply**: Fill comprehensive application form
3. **Track**: Monitor application status
4. **Receive Updates**: Email notifications for status changes

#### Application Workflow
```
User Application → Email to User & Admin → 
Admin Review → Status Update Email → 
Final Decision (Approved/Rejected) → Final Email
```

#### Email Templates
- **Submission Confirmation**: "Scheme Application Submitted - Pending Review"
- **Under Review**: "Scheme Application Under Review" (with admin remarks)
- **Approval**: "Scheme Application Approved" (with next steps)
- **Rejection**: "Scheme Application Rejected" (with reason)

### 5. Admin Dashboard

#### Features
- **Platform Statistics**: Users, predictions, trades, activity
- **User Management**: View all users, search functionality
- **Prediction Analytics**: Breakdown by type and success rate
- **Scheme Management**: Review and approve applications
- **Community Monitoring**: Chat moderation and oversight

#### Access Methods
1. **Direct Admin Login**: 
   - URL: `http://localhost:3000/admin/login`
   - Credentials: admin / FarmWise@Admin2025

2. **Email-Based Access**:
   - Sign in with `pratapsubramani@gmail.com`
   - Automatic redirect to admin dashboard

### 6. Community Features

#### Community Chat
- **Route**: `/community-chat`
- **Features**:
  - Real-time messaging
  - User identification
  - Message history (last 100 messages)
  - Auto-refresh every 3 seconds
  - Admin moderation capabilities

---

## 🏗️ Technical Architecture

### Backend Services

#### Main API Server (Port 8001)
- **File**: `backend/api/api_server_mongodb.py`
- **Database**: MongoDB (farmwise_agricultural_ai)
- **Features**:
  - User management
  - Prediction storage
  - Scheme applications
  - Community chat
  - Admin operations

#### Disease Detection Services
1. **Simple Detection** (Port 8002): `disease_detection_service.py`
2. **Advanced Detection** (Port 8003): `advanced_disease_detection_service.py`
3. **Quantum Detection** (Port 8003): `quantum_disease_detection_service.py`

### Frontend Architecture

#### Tech Stack
- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS with custom themes
- **Authentication**: Clerk
- **State Management**: React hooks and context
- **UI Components**: Custom glassmorphism design

#### Key Pages
```
/                           # Homepage with service selection
/sign-in                    # Clerk authentication
/sign-up                    # User registration
/dashboard                  # Main user dashboard
/profile                    # User profile management
/crop-recommendation        # Crop prediction
/fertilizer-recommendation  # Fertilizer advice
/yield-prediction          # Yield estimation
/disease-detection         # Simple disease detection
/advanced-disease-detection # Multi-image detection
/disease-detection-quantum  # Quantum-enhanced detection
/schemes                   # Government schemes
/schemes/apply             # Scheme application
/schemes/applied           # User's applications
/community-chat            # Community features
/admin/login               # Admin portal login
/admin/dashboard           # Admin dashboard
/admin/scheme-applications # Scheme review
```

### Database Schema

#### Collections
- `users` - User profiles and preferences
- `crop_recommendations` - Crop prediction history
- `fertilizer_recommendations` - Fertilizer advice history
- `disease_detections` - Disease detection results
- `yield_predictions` - Yield estimation records
- `advanced_disease_detections` - Multi-image detection results
- `quantum_disease_detections` - Quantum-enhanced results
- `scheme_applications` - Government scheme applications
- `community_chat` - Chat messages
- `market_listings` - Crop marketplace (if implemented)

---

## 🎨 UI/UX Design

### Theme System

#### Elite Dark Theme
- **Background**: Pure black with animated gradient orbs
- **Cards**: Glassmorphism (white/10 with backdrop blur)
- **Accents**: Emerald green (#10B981)
- **Text**: White and light gray
- **Borders**: Subtle white/20 transparency

#### Component Design
- **Glassmorphism Effects**: Translucent backgrounds with blur
- **Gradient Accents**: Emerald to blue gradients
- **Hover Animations**: Smooth transitions and glows
- **Responsive Layout**: Mobile-first design approach

### Authentication UI
- **Sign-In/Sign-Up**: Custom Clerk theming with dark aesthetics
- **Admin Portal**: Minimalist login with security focus
- **Profile Management**: Comprehensive form with validation

---

## 🔧 Configuration & Setup

### Environment Variables

#### Frontend (.env.local)
```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_API_URL=http://localhost:8001
ADMIN_USERNAME=admin
ADMIN_PASSWORD=FarmWise@Admin2025
ADMIN_SECRET=your_secret_key
```

#### Backend
```bash
MONGODB_URI=mongodb://localhost:27017
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
GOOGLE_API_KEY=your_gemini_key
EMAIL_SERVICE_URL=your_email_service
```

### Model Files Required

#### Disease Detection Models
```
backend/models/
├── new1plant_disease_model.keras           # Main disease model
├── efficient_cnn_model (1).keras           # Advanced model 1
├── new_leaf_detection/
│   ├── balanced_cnn_lowmem.keras          # Advanced model 2
│   └── class_names.json                    # Class mappings
└── Quantum_leaf/
    ├── cnn_vqc4_s42_f25_final_best.pth    # 4-qubit quantum
    └── cnn_vqc8_s42_f25_final_best.pth    # 8-qubit quantum
```

#### Other ML Models
```
backend/models/
├── crop_recommendation_model.pkl           # Crop prediction
├── fertilizer_model.pkl                    # Fertilizer advice
└── yield_prediction_model.pkl             # Yield estimation
```

---

## 📧 Email Integration

### Email Workflow

#### SMTP Configuration
```python
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587
EMAIL_USER = "cloudykumar2004@gmail.com"
EMAIL_PASSWORD = "app_specific_password"
```

#### Email Types
1. **User Notifications**:
   - Application confirmations
   - Status updates
   - Approval/rejection notices

2. **Admin Notifications**:
   - New applications
   - System alerts
   - User activity summaries

### Email Templates

#### Application Submitted
```
Subject: Scheme Application Submitted - Pending Review

Dear [Farmer Name],

Your application for the [Scheme Name] has been successfully submitted and is currently pending review.

Application Details:
- Scheme: [Scheme Name]
- Application ID: [ID]
- Submitted: [Date]
- Status: Pending Review

You will receive email updates as your application progresses through the review process.

Best regards,
FarmWise Agricultural Platform
```

#### Application Status Update
```
Subject: Scheme Application [Status] - [Scheme Name]

Dear [Farmer Name],

Your application for [Scheme Name] has been [Status].

[Status-specific content]
- Under Review: We are currently reviewing your application...
- Approved: Congratulations! Your application has been approved...
- Rejected: Unfortunately, your application has been rejected...

Admin Remarks: [Admin Comments]

[Next Steps section for approved applications]

Best regards,
FarmWise Agricultural Platform
```

---

## 🛡️ Security Features

### Authentication Security
- **Clerk Integration**: Industry-standard OAuth security
- **Token Management**: Secure JWT tokens with expiration
- **Session Handling**: Automatic timeout after 5 minutes of inactivity
- **Route Protection**: Middleware-based access control

### Admin Security
- **Dual Authentication**: Email-based and traditional login
- **Role-Based Access**: Metadata-driven permissions
- **Audit Logging**: Track admin actions and changes
- **Environment-Based Credentials**: No hardcoded passwords

### Data Protection
- **Input Validation**: Comprehensive form validation
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Sanitized user inputs
- **CORS Configuration**: Controlled cross-origin requests

---

## 🚀 Deployment Guide

### Development Environment
1. **Prerequisites Check**:
   ```bash
   node --version  # Should be 18+
   python --version  # Should be 3.8+
   mongod --version  # MongoDB should be running
   ```

2. **Start Development Servers**:
   ```bash
   # Use batch file for Windows
   START_PROJECT.bat
   
   # Or manually start each service
   cd backend && python api/api_server_mongodb.py  # Port 8001
   cd frontend && npm run dev  # Port 3000
   ```

### Production Deployment

#### Backend Deployment
1. **Environment Setup**:
   ```bash
   pip install -r requirements.txt
   export MONGODB_URI="your_production_mongodb_uri"
   export GOOGLE_API_KEY="your_production_api_key"
   ```

2. **Service Configuration**:
   ```bash
   # Using systemd (Linux)
   sudo systemctl enable farmwise-api
   sudo systemctl start farmwise-api
   
   # Using PM2 (Node.js process manager)
   pm2 start ecosystem.config.js
   ```

#### Frontend Deployment
1. **Build Application**:
   ```bash
   npm run build
   npm start
   ```

2. **Vercel Deployment** (Recommended):
   ```bash
   npm install -g vercel
   vercel --prod
   ```

#### Database Deployment
1. **MongoDB Atlas** (Recommended):
   - Create cluster on MongoDB Atlas
   - Update MONGODB_URI in environment variables
   - Configure network access and security

2. **Local MongoDB**:
   ```bash
   # Ubuntu/Debian
   sudo systemctl enable mongod
   sudo systemctl start mongod
   ```

---

## 🧪 Testing Guide

### Unit Testing
```bash
# Backend tests
cd backend
python -m pytest tests/

# Frontend tests
cd frontend
npm run test
```

### Integration Testing

#### Email Workflow Test
1. Submit scheme application
2. Check user confirmation email
3. Admin reviews application
4. Check status update email
5. Final approval/rejection email

#### Authentication Test
1. **Admin Email Access**:
   - Sign in with `pratapsubramani@gmail.com`
   - Verify auto-redirect to admin dashboard

2. **Traditional Admin Login**:
   - Go to `/admin/login`
   - Use admin/FarmWise@Admin2025
   - Verify dashboard access

#### AI Model Testing
1. **Disease Detection**:
   - Upload plant images
   - Verify predictions
   - Check database storage

2. **Crop Recommendation**:
   - Input soil parameters
   - Verify recommendations
   - Check confidence scores

### Performance Testing
```bash
# Load testing with Artillery
npm install -g artillery
artillery quick --count 10 --num 2 http://localhost:3000

# Database performance
mongotop
mongostat
```

---

## 🔧 Troubleshooting

### Common Issues

#### Backend Won't Start
**Symptoms**: Port 8001 not responding
**Solutions**:
1. Check if port is in use: `netstat -ano | findstr :8001`
2. Verify MongoDB is running: `mongo --eval "db.stats()"`
3. Check Python environment: `python --version`
4. Install dependencies: `pip install -r requirements.txt`

#### Frontend Build Errors
**Symptoms**: npm run dev fails
**Solutions**:
1. Clear node_modules: `rm -rf node_modules && npm install`
2. Check Node version: `node --version` (should be 18+)
3. Clear Next.js cache: `npx next clean`
4. Check environment variables in `.env.local`

#### Authentication Issues
**Symptoms**: Admin email not redirecting
**Solutions**:
1. Check Clerk configuration in middleware
2. Verify email in admin list: `pratapsubramani@gmail.com`
3. Clear browser cache and cookies
4. Check browser console for errors

#### Database Connection Issues
**Symptoms**: MongoDB connection failed
**Solutions**:
1. Start MongoDB service: `sudo systemctl start mongod`
2. Check connection string in environment variables
3. Verify network connectivity
4. Check MongoDB logs: `sudo journalctl -u mongod`

#### Model Loading Errors
**Symptoms**: AI models fail to load
**Solutions**:
1. Check model file paths in `backend/models/`
2. Verify model file integrity
3. Check TensorFlow/PyTorch versions
4. Review model loading logs

### Debug Mode

#### Enable Verbose Logging
```python
# Backend: Add to api_server_mongodb.py
import logging
logging.basicConfig(level=logging.DEBUG)

# Frontend: Add to next.config.js
module.exports = {
  experimental: {
    logging: {
      level: 'verbose'
    }
  }
}
```

#### Browser Developer Tools
1. Open Chrome DevTools (F12)
2. Check Console tab for JavaScript errors
3. Check Network tab for API call failures
4. Check Application tab for authentication tokens

---

## 📈 Monitoring & Analytics

### Performance Metrics
- **Response Times**: API endpoint performance
- **User Activity**: Page views and feature usage
- **Prediction Accuracy**: Model performance tracking
- **System Health**: Server uptime and resource usage

### Logging Strategy
```python
# Structured logging example
import structlog

logger = structlog.get_logger()

logger.info(
    "user_prediction",
    user_id=user_id,
    prediction_type="crop_recommendation",
    confidence=confidence_score,
    timestamp=datetime.utcnow().isoformat()
)
```

### Error Tracking
- **Frontend**: Browser error collection
- **Backend**: Python exception logging
- **Database**: MongoDB slow query logs
- **Infrastructure**: Server monitoring alerts

---

## 🔄 Maintenance Guide

### Regular Maintenance Tasks

#### Daily
- Check system logs for errors
- Monitor database performance
- Verify backup completion
- Review user activity metrics

#### Weekly
- Update dependencies (security patches)
- Clean up old prediction data
- Review and approve pending scheme applications
- Analyze user feedback and bug reports

#### Monthly
- Performance optimization review
- Security audit and updates
- Model retraining with new data
- Infrastructure capacity planning

### Backup Strategy

#### Database Backup
```bash
# MongoDB backup
mongodump --uri="mongodb://localhost:27017/farmwise_agricultural_ai" --out="/backup/$(date +%Y%m%d)"

# Automated backup script
#!/bin/bash
BACKUP_DIR="/backup/mongodb"
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --uri="$MONGODB_URI" --out="$BACKUP_DIR/$DATE"
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} \;
```

#### Code Backup
```bash
# Git repository backup
git bundle create farmwise_backup_$(date +%Y%m%d).bundle --all

# Automated code backup
git push --all origin
git push --tags origin
```

### Update Procedures

#### Model Updates
1. Test new model in development environment
2. Create backup of current model
3. Deploy new model to staging
4. Performance validation
5. Production deployment
6. Monitor accuracy metrics

#### Dependencies Update
```bash
# Backend dependencies
pip list --outdated
pip install --upgrade package_name

# Frontend dependencies
npm outdated
npm update package_name
```

---

## 📚 API Documentation

### Authentication Endpoints

#### Admin Login
```
POST /api/admin/login
Content-Type: application/json

{
  "username": "admin",
  "password": "FarmWise@Admin2025"
}

Response:
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "username": "admin",
    "role": "administrator"
  }
}
```

#### Check Admin Email
```
GET /api/admin/check-email
Authorization: Bearer clerk_session_token

Response:
{
  "isAdmin": true,
  "email": "pratapsubramani@gmail.com",
  "userId": "user_clerk_id"
}
```

### Prediction Endpoints

#### Crop Recommendation
```
POST /api/predict-crop
Content-Type: application/json

{
  "nitrogen": 90,
  "phosphorous": 42,
  "potassium": 43,
  "temperature": 20.8,
  "humidity": 82.0,
  "ph": 6.5,
  "rainfall": 202.9,
  "userId": "user_id_here"
}

Response:
{
  "success": true,
  "recommended_crop": "rice",
  "confidence": 0.85,
  "alternative_crops": ["wheat", "maize"],
  "prediction_id": "pred_12345"
}
```

#### Disease Detection
```
POST /api/detect-disease
Content-Type: multipart/form-data

file: [image_file]
userId: user_id_here

Response:
{
  "success": true,
  "plant": "tomato",
  "disease": "early_blight",
  "confidence": 0.92,
  "is_healthy": false,
  "severity": "moderate",
  "treatment_recommendations": [
    "Apply copper-based fungicide",
    "Improve air circulation",
    "Remove affected leaves"
  ]
}
```

#### Advanced Disease Detection
```
POST /api/detect-disease-advanced
Content-Type: multipart/form-data

files: [image_file_1, image_file_2, image_file_3]
userId: user_id_here

Response:
{
  "success": true,
  "final_prediction": {
    "plant": "tomato",
    "disease": "early_blight",
    "votes": 8,
    "total_predictions": 10,
    "agreement_rate": 80.0
  },
  "model_results": [
    {
      "model": "Model_1",
      "predictions": ["tomato-early_blight", "tomato-early_blight", ...]
    },
    {
      "model": "Model_2", 
      "predictions": ["tomato-early_blight", "tomato-late_blight", ...]
    }
  ],
  "statistics": {
    "images_analyzed": 5,
    "models_used": 2,
    "total_votes": 10
  }
}
```

### Scheme Management Endpoints

#### Get Schemes
```
GET /api/schemes
Response:
{
  "success": true,
  "schemes": [
    {
      "id": "scheme_1",
      "name": "PM-KISAN Samman Nidhi",
      "category": "Financial Assistance",
      "eligibility": "Small and marginal farmers",
      "benefits": "₹6,000 per year",
      "description": "Direct income support scheme"
    }
  ]
}
```

#### Submit Application
```
POST /api/schemes/apply
Content-Type: application/json

{
  "schemeId": "scheme_1",
  "userId": "user_id",
  "personalInfo": {
    "name": "Farmer Name",
    "email": "farmer@email.com",
    "phone": "9876543210",
    "address": "Farm Address"
  },
  "farmDetails": {
    "landSize": "2.5",
    "landType": "Irrigated",
    "crops": ["rice", "wheat"]
  }
}

Response:
{
  "success": true,
  "applicationId": "app_12345",
  "status": "pending",
  "message": "Application submitted successfully"
}
```

#### Admin Review Application
```
PUT /api/admin/schemes/review/{applicationId}
Content-Type: application/json
Authorization: Bearer admin_token

{
  "status": "approved",
  "remarks": "All documents verified. Payment will be processed in 7-10 days.",
  "reviewedBy": "Admin Name"
}

Response:
{
  "success": true,
  "message": "Application reviewed successfully",
  "emailSent": true
}
```

---

## 🎯 Feature Roadmap

### Completed Features ✅
- ✅ User authentication with Clerk
- ✅ Admin portal with dual access methods
- ✅ Disease detection (Simple, Advanced, Quantum)
- ✅ Crop recommendation system
- ✅ Fertilizer recommendation
- ✅ Yield prediction
- ✅ Government scheme applications
- ✅ Email workflow automation
- ✅ Community chat system
- ✅ Admin dashboard with analytics
- ✅ Profile management with persistence
- ✅ Mobile-responsive design
- ✅ Dark theme UI with glassmorphism

### Planned Features 🚧
- 🚧 Weather integration API
- 🚧 Marketplace for crop trading
- 🚧 IoT sensor data integration
- 🚧 Multi-language support expansion
- 🚧 Mobile app development
- 🚧 Advanced analytics dashboard
- 🚧 Machine learning model retraining pipeline
- 🚧 Blockchain integration for transparency
- 🚧 AI-powered chatbot assistant
- 🚧 Satellite imagery analysis

### Future Enhancements 🔮
- 🔮 Drone integration for field monitoring
- 🔮 Supply chain management
- 🔮 Financial services integration
- 🔮 Insurance claim processing
- 🔮 Precision agriculture recommendations
- 🔮 Climate change adaptation strategies
- 🔮 Social network for farmers
- 🔮 Agricultural research collaboration platform

---

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create feature branch: `git checkout -b feature/new-feature`
3. Make changes and commit: `git commit -m "Add new feature"`
4. Push to branch: `git push origin feature/new-feature`
5. Create Pull Request

### Code Standards
- **Python**: Follow PEP 8 style guide
- **JavaScript/TypeScript**: Use ESLint and Prettier
- **Commit Messages**: Use conventional commit format
- **Documentation**: Update docs for new features

### Testing Requirements
- Unit tests for new functions
- Integration tests for API endpoints
- UI tests for frontend components
- Performance tests for critical paths

---

## 📞 Support & Contact

### Technical Support
- **Email**: support@farmwise.ai
- **Discord**: FarmWise Community Server
- **GitHub Issues**: Report bugs and feature requests

### Documentation
- **API Docs**: `/docs/api`
- **User Guide**: `/docs/user-guide`
- **Developer Guide**: `/docs/developer-guide`
- **FAQ**: `/docs/faq`

### Community
- **Forum**: FarmWise Community Forum
- **Social Media**: @FarmWiseAI
- **Newsletter**: Monthly updates and tips

---

## 📄 License & Legal

### Open Source License
This project is licensed under the MIT License. See LICENSE file for details.

### Data Privacy
- User data is encrypted in transit and at rest
- GDPR compliance for European users
- Data retention policies in place
- User consent management

### Terms of Service
- Platform usage guidelines
- Data ownership rights
- Service availability guarantees
- Liability limitations

---

## 🏆 Acknowledgments

### Technologies Used
- **Frontend**: Next.js, React, Tailwind CSS, Clerk
- **Backend**: Python, FastAPI, MongoDB, TensorFlow
- **ML/AI**: scikit-learn, TensorFlow, PyTorch, PennyLane
- **Infrastructure**: Vercel, MongoDB Atlas, Google Cloud
- **Tools**: Git, Docker, npm, pip, VS Code

### Contributors
- Development Team
- Agricultural Experts
- UI/UX Designers
- QA Engineers
- DevOps Engineers

### Special Thanks
- Farmers who provided feedback during development
- Agricultural research institutions for data
- Open source community for tools and libraries
- Beta testers for early feedback

---

**Last Updated**: November 5, 2025  
**Version**: 1.0.0  
**Status**: Production Ready ✅

For the most up-to-date information, please refer to the individual documentation files and the project repository.