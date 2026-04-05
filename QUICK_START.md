# Quick Start Guide - Stock-IN App

## ⚡ 5-Minute Setup

### Frontend
```bash
cd vite-project
npm install
npm run dev
# Open http://localhost:5173
```

### Backend
```bash
cd backend
npm install
# Update .env with MongoDB password (replace <YOUR_DB_PASSWORD>)
npm run dev
# Server runs on http://localhost:5000
```

---

## 📋 Configuration Checklist

### Frontend (.env.local)
- [x] VITE_API_URL=http://localhost:5000

### Backend (.env) - UPDATE THESE:
- [ ] MONGODB_URI - Replace `<YOUR_DB_PASSWORD>` with actual password
- [ ] FIREBASE_PROJECT_ID - stock-market-fc4e7 (already filled)
- [ ] FIREBASE_PRIVATE_KEY_ID - Get from Firebase Console
- [ ] FIREBASE_PRIVATE_KEY - Get from Firebase Console
- [ ] FIREBASE_CLIENT_EMAIL - Get from Firebase Console
- [ ] FIREBASE_CLIENT_ID - Get from Firebase Console

---

## 🔐 Getting Firebase Admin Credentials

1. Visit: https://console.firebase.google.com/
2. Select project → Project Settings
3. Go to "Service Accounts" tab
4. Click "Generate New Private Key"
5. Copy JSON and extract these fields for `.env`

---

## 📊 MongoDB Collections (Auto-created)

When backend starts, these are created:
- `users` - User accounts
- `portfolios` - Investment portfolios
- `transactions` - Trading history
- `watchlist` - Followed stocks
- `alerts` - Price alerts

---

## 🚀 Project Features

### ✅ Authentication
- Firebase signup with email/password
- Secure login with token verification
- Protected routes
- Session management

### ✅ User Management
- Complete profile setup
- PAN and bank details
- Profile updates
- Transaction history

### ✅ UI/UX
- Beautiful gradient design
- Responsive layout
- Form validation
- Error handling
- Loading states

---

## 📁 File Structure

```
vite-project/
├── src/
│   ├── Pages/
│   │   ├── Login.jsx          # Login page
│   │   ├── Signup.jsx         # Signup page (updated)
│   │   └── Dashboard.jsx      # Post-login dashboard
│   ├── context/
│   │   └── AuthContext.jsx    # Authentication state
│   ├── styles/
│   │   ├── Auth.css           # Auth pages styling
│   │   └── Dashboard.css      # Dashboard styling
│   ├── App.jsx                # Routing setup
│   ├── firebase.js            # Firebase config
│   └── main.jsx               # Entry point

backend/
├── routes/
│   ├── auth.js                # Register/login endpoints
│   └── user.js                # User profile endpoints
├── server.js                  # Express server
├── .env                       # Credentials (DO NOT COMMIT)
└── MONGODB_SETUP.md           # Database schema info
```

---

## 🧪 Test Login Flow

1. Go to http://localhost:5173
2. Click "Sign up here"
3. Fill signup form with test data
4. Backend creates user in MongoDB
5. Firebase issues authentication token
6. Redirects to dashboard
7. Click "Logout" to test logout

---

## 🐛 Common Issues & Fixes

### "Cannot find module" errors
```bash
npm install  # Reinstall dependencies
```

### "Cannot connect to MongoDB"
- Check connection string in `.env`
- Add your IP to MongoDB Atlas whitelist
- Verify password is correct

### "Firebase token verification failed"
- Check Firebase credentials in `.env`
- Regenerate private key from Firebase Console
- Ensure private key format is correct (newlines)

### Port 5000 already in use
```bash
# Kill process on port 5000
npx kill-port 5000
```

---

## 📚 Useful Commands

```bash
# Frontend
cd vite-project
npm run dev       # Development server
npm run build     # Production build
npm run lint      # Lint code

# Backend
cd backend
npm run dev       # Development with nodemon
npm start         # Production start
```

---

## 🔗 Resources

- Firebase: https://firebase.google.com/docs
- MongoDB: https://docs.mongodb.com
- React Router: https://reactrouter.com
- Express: https://expressjs.com

---

## ✨ What's Implemented

✅ Signup with user details (Name, Email, Phone, PAN, Bank Account)
✅ Login with Firebase authentication
✅ Beautiful UI with gradient design
✅ Backend API with Express.js
✅ MongoDB integration
✅ Protected routes (Dashboard only after login)
✅ Logout functionality
✅ User profile management
✅ Token-based authentication
✅ Responsive design

---

## 🎯 Next Phase (Stock Features)

1. Stock search & data integration
2. Buy/Sell functionality
3. Portfolio tracking
4. Watchlist management
5. Price alerts
6. Transaction history
7. Performance analytics
8. Mobile app optimization

---

Good luck! 🚀
