# FarmWise Agricultural AI Platform 🌾

A comprehensive AI-powered agricultural platform that helps farmers make data-driven decisions for crop cultivation, disease detection, fertilizer recommendations, and yield prediction with marketplace trading capabilities.

[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.11-blue)](https://www.python.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)](https://www.mongodb.com/)

## ✨ Features

- 🌱 **Crop Recommendation** - ML-powered crop suggestions based on soil and environmental factors
- 🐛 **Disease Detection** - CNN-based plant disease identification (94.3% accuracy on 38+ diseases)
- 💊 **Fertilizer Recommendation** - Soil nutrient analysis with NPK recommendations
- 📊 **Yield Prediction** - Historical data analysis with weather integration
- 🤖 **AI Chatbot** - Gemini 2.0 Flash powered agricultural assistant
- 🏪 **Marketplace** - Direct farmer-to-buyer trading platform
- 🌤️ **Weather Integration** - Real-time weather data for agricultural planning
- 📄 **PDF Reports** - Professional downloadable reports for all predictions
- 📧 **Email Notifications** - Automated alerts and summaries

## 🚀 Quick Start

### For Windows Users (Recommended)

Simply double-click `START_PROJECT.bat` in the project root. This will:
- Activate the Python environment
- Start both backend services (ports 8001, 8002)
- Start the frontend (port 3000)
- Open your browser automatically

To stop all services, run `STOP_PROJECT.bat`.

### Manual Setup

#### Prerequisites
- Python 3.11.9+
- Node.js 18+ and npm
- MongoDB Atlas account
- API Keys: Gemini AI, OpenWeather, Clerk (see Configuration section)

#### 1. Clone Repository
```bash
git clone https://github.com/yourusername/project_4gri.git
cd project_4gri
```

#### 2. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv disease_env

# Activate virtual environment
# Windows:
disease_env\Scripts\activate
# macOS/Linux:
source disease_env/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your API keys (see Configuration section)
```

#### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.local.example .env.local
# Edit .env.local with your keys (see Configuration section)
```

#### 4. Start Services

**Terminal 1 - Main API Server (Port 8001):**
```bash
cd backend
disease_env\Scripts\activate  # Windows
# source disease_env/bin/activate  # macOS/Linux
python -m uvicorn api.api_server_mongodb:app --host 0.0.0.0 --port 8001 --reload
```

**Terminal 2 - Disease Detection Service (Port 8002):**
```bash
cd backend
disease_env\Scripts\activate  # Windows
# source disease_env/bin/activate  # macOS/Linux
python -m uvicorn api.disease_detection_service:app --host 0.0.0.0 --port 8002 --reload
```

**Terminal 3 - Frontend (Port 3000):**
```bash
cd frontend
npm run dev
```

#### 5. Access Application
- **Frontend**: http://localhost:3000
- **Main API Docs**: http://localhost:8001/docs
- **Disease API Docs**: http://localhost:8002/docs

## ⚙️ Configuration

### Required API Keys

1. **MongoDB Atlas** (Database)
   - Sign up at https://www.mongodb.com/cloud/atlas
   - Create a cluster and get connection string
   - Whitelist your IP address

2. **Clerk** (Authentication)
   - Sign up at https://dashboard.clerk.com
   - Create an application
   - Get publishable and secret keys

3. **Google Gemini AI** (Chatbot & Reports)
   - Get API key from https://makersuite.google.com/app/apikey

4. **OpenWeather** (Weather Data)
   - Sign up at https://openweathermap.org/api
   - Get free API key

5. **Gmail SMTP** (Email Notifications - Optional)
   - Use Gmail App Password: https://support.google.com/accounts/answer/185833

### Environment Files

**backend/.env:**
```env
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
MONGODB_DB_NAME=farmwise_agricultural_ai

# AI Services
GEMINI_API_KEY=your_gemini_api_key
OPENWEATHER_API_KEY=your_openweather_api_key

# Authentication
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Email (optional)
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASSWORD=your_app_password

# Server
HOST=0.0.0.0
PORT=5000
ALLOWED_ORIGINS=http://localhost:3000
```

**frontend/.env.local:**
```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/

# AI Services
GEMINI_API_KEY=your_gemini_api_key

# Backend APIs
NEXT_PUBLIC_API_URL=http://localhost:8001
NEXT_PUBLIC_DISEASE_API_URL=http://localhost:8002
```

## 🏗️ Technology Stack

### Backend
- **Framework**: FastAPI (Python 3.11)
- **ML/AI**: 
  - TensorFlow 2.x & Keras (CNN for disease detection)
  - Scikit-learn (Random Forest, Gradient Boosting)
  - Google Gemini AI 2.0 Flash (Chatbot & report generation)
- **Database**: MongoDB Atlas
- **Authentication**: Clerk JWT
- **APIs**: OpenWeather, Gmail SMTP
- **PDF Generation**: ReportLab, PyPDF2

### Frontend
- **Framework**: Next.js 14 (React 18)
- **Language**: TypeScript 5.5
- **Styling**: Tailwind CSS
- **Authentication**: Clerk 5.7
- **State Management**: React Hooks
- **HTTP Client**: Fetch API

### Infrastructure
- **Development**: Uvicorn ASGI server, Next.js dev server
- **Production**: Vercel (frontend), Railway/Render (backend)
- **Database**: MongoDB Atlas (cloud-hosted)

## 📁 Project Structure

```
project_4gri/
├── backend/
│   ├── api/
│   │   ├── api_server_mongodb.py          # Main API server
│   │   ├── disease_detection_service.py    # Disease detection microservice
│   │   ├── market_api.py                   # Marketplace endpoints
│   │   └── government_schemes_api.py       # Government schemes
│   ├── models/
│   │   ├── new_leaf_detection/             # CNN models for disease detection
│   │   └── [other ML models]               # Crop, fertilizer, yield models
│   ├── utils/
│   │   ├── gemini_service.py               # AI report generation
│   │   ├── pdf_generator.py                # PDF creation service
│   │   ├── email_service.py                # Email notifications
│   │   ├── weather_service.py              # Weather API integration
│   │   └── data_validator.py               # Input validation
│   ├── requirements.txt                     # Python dependencies
│   ├── .env.example                         # Environment template
│   └── disease_env/                         # Virtual environment (gitignored)
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── api/                        # API routes
│   │   │   ├── crop-recommendation/        # Crop feature
│   │   │   ├── disease-detection/          # Disease feature
│   │   │   ├── fertilizer-recommendation/  # Fertilizer feature
│   │   │   ├── yield-prediction/           # Yield feature
│   │   │   ├── market/                     # Marketplace
│   │   │   │   └── crop-details/           # Seller details page
│   │   │   ├── schemes/                    # Government schemes
│   │   │   ├── profile/                    # User profile
│   │   │   └── sign-in/, sign-up/          # Authentication
│   │   ├── components/
│   │   │   └── Dashboard.tsx               # Main dashboard
│   │   ├── lib/
│   │   │   ├── mongodb.ts                  # Database client
│   │   │   └── sms.ts                      # SMS utilities
│   │   └── models/                         # MongoDB schemas
│   ├── package.json                         # Node dependencies
│   ├── .env.local.example                  # Environment template
│   └── node_modules/                        # (gitignored)
├── docs/                                    # Documentation
│   ├── setup/                              # Installation guides
│   ├── features/                           # Feature documentation
│   ├── api/                                # API documentation
│   └── testing/                            # Testing guides
├── .gitignore                              # Git ignore rules
├── vercel.json                             # Vercel deployment config
├── START_PROJECT.bat                       # Windows launcher
├── STOP_PROJECT.bat                        # Windows stop script
└── README.md                               # This file
```

## 🔌 API Endpoints

### Main API Server (Port 8001)

**Predictions:**
- `POST /api/crop-recommendation` - Get crop suggestions
- `POST /api/fertilizer-recommendation` - Get fertilizer advice
- `POST /api/yield-prediction` - Predict crop yield

**PDF Downloads:**
- `GET /api/download/crop-report/{prediction_id}` - Crop report PDF
- `GET /api/download/fertilizer-report/{prediction_id}` - Fertilizer report PDF
- `GET /api/download/yield-report/{prediction_id}` - Yield report PDF

**Marketplace:**
- `POST /api/market/trade-crop` - List crop for sale
- `GET /api/market/available-crops` - Browse available crops
- `GET /api/market/crop-details/{crop_name}` - View crop & seller details
- `POST /api/market/buy-crop` - Purchase crop
- `GET /api/market/my-listings` - Your active listings
- `GET /api/market/selling-history` - Sales history
- `GET /api/market/selling-history` - Purchase history

**Other:**
- `POST /api/chatbot` - AI chatbot interactions
- `GET /api/weather/{location}` - Weather data
- `GET /api/schemes` - Government schemes

### Disease Detection Service (Port 8002)

- `POST /api/disease/detect` - Detect plant diseases from image
- `GET /api/disease/history/{user_id}` - Detection history
- `GET /api/disease/download-report/{prediction_id}` - Disease report PDF

**Interactive API Documentation:**
- Main API: http://localhost:8001/docs
- Disease API: http://localhost:8002/docs

## 🚢 Deployment

### Frontend - Vercel (Recommended)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Deploy on Vercel**
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Configure settings:
     - **Framework Preset**: Next.js
     - **Root Directory**: `frontend`
     - **Build Command**: `npm run build`
     - **Output Directory**: `.next`

3. **Environment Variables**
   Add all variables from `frontend/.env.local.example` in Vercel dashboard

4. **Deploy** - Click "Deploy"

### Backend - Railway (Recommended)

1. **Create New Project** on https://railway.app

2. **Main API Service:**
   - Connect GitHub repository
   - Root Directory: `backend`
   - Start Command: `uvicorn api.api_server_mongodb:app --host 0.0.0.0 --port $PORT`
   - Add environment variables from `backend/.env.example`

3. **Disease Detection Service:**
   - Add new service in same project
   - Same repository, `backend` root
   - Start Command: `uvicorn api.disease_detection_service:app --host 0.0.0.0 --port $PORT`
   - Add same environment variables

4. **Update Frontend** - Update `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_DISEASE_API_URL` in Vercel to Railway URLs

### Alternative: Render

Similar steps to Railway:
- Web Service for each API
- Python 3.11 runtime
- Install command: `pip install -r requirements.txt`
- Start commands as above

### Important Deployment Notes

- **ML Models**: Large model files (*.keras, *.h5) are gitignored. Upload separately or use Git LFS
- **CORS**: Update `ALLOWED_ORIGINS` in backend/.env with production frontend URL
- **MongoDB**: Use MongoDB Atlas (cloud), not local MongoDB
- **API Keys**: Always use environment variables, never hardcode

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test

# Type checking
cd frontend
npm run type-check

# Linting
npm run lint
```

## 📚 Documentation

Detailed documentation available in `/docs`:
- Installation Guide - `docs/setup/installation.md`
- Configuration Guide - `docs/setup/configuration.md`
- API Documentation - `docs/api/endpoints.md`
- Feature Documentation - `docs/features/`
- Testing Guide - `docs/testing/testing-guide.md`

## 🛠️ Troubleshooting

### Common Issues

1. **"Module not found" errors**
   ```bash
   # Backend: Reinstall dependencies
   pip install -r requirements.txt
   
   # Frontend: Reinstall dependencies
   npm install
   ```

2. **MongoDB connection failed**
   - Verify connection string in .env
   - Check IP whitelist in MongoDB Atlas
   - Ensure database name matches

3. **Port already in use**
   ```bash
   # Windows: Kill processes
   STOP_PROJECT.bat
   
   # Manual kill process:
   netstat -ano | findstr :8001
   taskkill /PID <PID> /F
   ```

4. **Clerk authentication errors**
   - Verify keys match in both frontend and backend .env files
   - Check Clerk dashboard for correct application

5. **Disease detection model errors**
   - Ensure model files exist in `backend/models/new_leaf_detection/`
   - Check file permissions

6. **Chatbot "Failed to generate response"**
   - Verify GEMINI_API_KEY is valid
   - Check API quota limits
   - Ensure both frontend and backend use Gemini 2.0 Flash

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- [TensorFlow](https://www.tensorflow.org/) - Deep learning framework
- [FastAPI](https://fastapi.tiangolo.com/) - Modern Python web framework
- [Next.js](https://nextjs.org/) - React framework
- [Google Gemini](https://ai.google.dev/) - AI language model
- [OpenWeather](https://openweathermap.org/) - Weather data
- [Clerk](https://clerk.com/) - Authentication
- [MongoDB](https://www.mongodb.com/) - Database
- [Vercel](https://vercel.com/) - Frontend hosting

## 📧 Support

For issues, questions, or suggestions:
- **GitHub Issues**: https://github.com/yourusername/project_4gri/issues
- **Email**: your-email@example.com

---

Made with ❤️ for farmers and agriculture enthusiasts
