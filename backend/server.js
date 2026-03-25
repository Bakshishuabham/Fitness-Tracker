const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const passport = require('passport');
const session = require('express-session');
const mongoose = require('mongoose');

// Load environment variables
dotenv.config();

// Database Connection
const connectDB = require('./config/db');
connectDB();

// Passport Config
require('./config/passport');

const app = express();

// --- 1. GLOBAL MIDDLEWARE ---

app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

// --- 2. SESSION CONFIG ---
app.use(
  session({
    secret: process.env.COOKIE_KEY || 'fitpulse_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000,
      secure: false, // Set to true if using HTTPS
      sameSite: 'lax',
    }
  })
);

app.use(passport.initialize());
app.use(passport.session());

// --- 3. API ROUTES ---

// IMPORTANT: We removed the manual /api/auth/status from here 
// because it is now correctly handled inside authRoutes.js

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api', require('./routes/workoutRoutes'));
app.use('/api/user', require('./routes/userRoutes'));
app.use('/api/nutrition', require('./routes/nutritionRoutes'));

// --- 4. ERROR HANDLING ---
app.use((req, res, next) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🔥 Server running on port ${PORT}`));