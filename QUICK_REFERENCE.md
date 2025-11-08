# 🚀 Quick Start - Complete FarmWise Platform

## One Command to Rule Them All

```bash
.\START_PROJECT.bat
```

## What Starts

| Service | Port | Description |
|---------|------|-------------|
| Backend API | 8001 | Core ML predictions & market |
| Disease Detection | 8002 | CNN disease detection |
| Quantum Detection | 8003 | Quantum ML detection |
| **Market Rentals** | **8004** | **Equipment marketplace** ⭐ |
| Frontend | 3000 | User interface |

## Quick Links

### Frontend URLs
- **Home**: http://localhost:3000
- **Dashboard**: http://localhost:3000/dashboard
- **Market Rentals**: http://localhost:3000/market-rentals ⭐
  - Post Equipment: http://localhost:3000/market-rentals/post
  - Browse: http://localhost:3000/market-rentals/browse
  - My Transactions: http://localhost:3000/market-rentals/my-transactions
  - Admin: http://localhost:3000/market-rentals/admin

### Backend URLs
- **Backend API**: http://localhost:8001/docs
- **Disease API**: http://localhost:8002/docs
- **Market Rentals API**: http://localhost:8004/docs ⭐

## Stop Everything

```bash
.\STOP_PROJECT.bat
```

## Test Market Rentals

```bash
cd backend
python test_market_rentals.py
```

## Success Check

✅ 5 windows open (Backend, Disease, Quantum, Market Rentals, Frontend)
✅ Browser opens automatically
✅ No red error messages
✅ MongoDB connected messages visible

## Troubleshooting

**Port busy?**
```bash
taskkill /F /IM python.exe /IM node.exe
```

**Market Rentals not working?**
1. Check port 8004 window for errors
2. Verify MongoDB connection
3. Test: http://localhost:8004/api/health

**Need to reinstall dependencies?**
```bash
cd backend
.\disease_env\Scripts\activate
pip install email-validator
```

---

**🎉 You're ready to launch the complete FarmWise Agricultural Intelligence Platform!**
