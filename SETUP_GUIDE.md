# Stock-IN App - Complete Setup Guide

A modern stock trading web application built with React, Firebase, and MongoDB.

## Project Structure

```
reactFirebase/
├── vite-project/          # Frontend (React + Vite)
│   ├── src/
│   │   ├── Pages/         # Page components (Login, Signup, Dashboard)
│   │   ├── context/       # AuthContext for state management
│   │   ├── styles/        # CSS files
│   │   ├── App.jsx        # Main app with routing
│   │   └── firebase.js    # Firebase configuration
│   ├── .env.local         # Environment variables
│   └── package.json
│
└── backend/               # Backend (Express + MongoDB)
    ├── routes/            # API routes (auth, user)
    ├── server.js          # Express server
    ├── .env               # Environment variables
    ├── MONGODB_SETUP.md   # MongoDB collections guide
    └── package.json
```

## Prerequisites

- Node.js (v14+)
- npm or yarn
- MongoDB Atlas account (already set up with your connection string)
- Firebase project (already configured)

## Frontend Setup

### Step 1: Install Dependencies

```bash
cd vite-project
npm install
```

### Step 2: Configure Environment Variables

The `.env.local` file is already created. Update it if your backend runs on a different URL:

```
VITE_API_URL=http://localhost:5000
```

### Step 3: Update Firebase Configuration

Firebase is already configured in `src/firebase.js`. If needed, update the config with your Firebase project details.

### Step 4: Run Development Server

```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

### Step 5: Build for Production

```bash
npm run build
```

## Backend Setup

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

### Step 2: Configure Environment Variables

Update the `.env` file with your credentials:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://kumarinisha48050_db_user:<YOUR_DB_PASSWORD>@stock-in.fdfslfz.mongodb.net/?appName=Stock-IN

# Firebase Admin SDK
FIREBASE_PROJECT_ID=stock-market-fc4e7
FIREBASE_PRIVATE_KEY_ID=your_key_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_email@iam.gserviceaccount.com
...
```

### How to Get Firebase Admin Credentials

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project "stock-market-fc4e7"
3. Go to Project Settings → Service Accounts
4. Click "Generate New Private Key"
5. Copy the JSON content and map each field to the `.env` file

### Step 3: MongoDB Connection

Your MongoDB connection is already configured in `.env`:
```
mongodb+srv://kumarinisha48050_db_user:<db_password>@stock-in.fdfslfz.mongodb.net/?appName=Stock-IN
```

Replace `<db_password>` with your actual MongoDB password.

### Step 4: Create MongoDB Collections

The collections will be created automatically when the backend starts, OR you can manually create them:

**Option A: Automatic (Best)**
```bash
npm start
```
The server will create collections and indexes automatically.

**Option B: Manual Using MongoDB Compass**
1. Connect to MongoDB Atlas using your connection string
2. Create these collections: `users`, `portfolios`, `transactions`, `watchlist`, `alerts`
3. See `MONGODB_SETUP.md` for detailed schema information

### Step 5: Run Backend Server

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

The backend will run on `http://localhost:5000`

## Features

### Authentication
- ✅ User signup with Firebase
- ✅ Email/password login
- ✅ Firebase token-based authentication
- ✅ Protected routes
- ✅ Secure logout

### User Profile
- ✅ First Name & Last Name
- ✅ Email
- ✅ Phone Number
- ✅ PAN Number (for Indian users)
- ✅ Bank Account
- ✅ Profile Management

### MongoDB Collections
1. **users** - User account information
2. **portfolios** - Investment portfolios
3. **transactions** - Buy/sell transaction history
4. **watchlist** - Watched stocks
5. **alerts** - Price alerts

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### User Profile
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `GET /api/user/portfolio` - Get user portfolio
- `GET /api/user/transactions` - Get user transactions

## Project Screenshots

### Login Screen
- Beautiful gradient background
- Email and password input fields
- Login button with loading state
- Link to signup page

### Signup Screen
- Multi-step form with fields for:
  - First Name & Last Name
  - Email
  - Phone Number
  - PAN Number
  - Bank Account
  - Password
- Form validation
- Link to login page

### Dashboard
- Welcome message
- User profile display
- Portfolio overview
- Feature cards for future functionality

## Security Notes

⚠️ **Important:**
1. Never commit `.env` files to version control
2. Use strong passwords for MongoDB
3. Keep Firebase private keys secure
4. Always use HTTPS in production
5. Implement rate limiting for API endpoints
6. Validate all user inputs on the backend

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9  # Mac/Linux
netstat -ano | findstr :5000    # Windows
```

### MongoDB Connection Failed
1. Check your connection string in `.env`
2. Verify MongoDB Atlas IP whitelist includes your machine
3. Ensure credentials are correct

### Firebase Token Verification Failed
1. Check Firebase credentials in `.env`
2. Ensure Firebase Admin SDK is properly initialized
3. Verify token hasn't expired

### CORS Errors
If you get CORS errors, ensure backend has CORS enabled:
```javascript
// Already configured in server.js
app.use(cors());
```

## Next Steps

1. **Implement Stock Data**
   - Integrate with stock market APIs (Finnhub, Alpha Vantage, etc.)
   - Create stock search functionality

2. **Portfolio Management**
   - Add buy/sell functionality
   - Track portfolio performance
   - Calculate returns

3. **Watchlist**
   - Add stocks to watchlist
   - Set price alerts
   - Get notifications

4. **Advanced Features**
   - Technical analysis charts
   - Market research
   - Portfolio optimization
   - Tax calculation

## Support

For issues or questions, check:
- Firebase Documentation: https://firebase.google.com/docs
- MongoDB Documentation: https://docs.mongodb.com
- Express.js: https://expressjs.com
- React: https://react.dev

## License

ISC
