const express = require('express');
const app = express();
const mongoose = require('mongoose');
const session = require('express-session');
const passport = require('passport');
const cors = require('cors');
const dotenv = require('dotenv');
const profileRoute = require('./routes/profileRoute');
const authRoutes = require('./routes/authRoutes');

// filepath: c:\Users\Naveen\OneDrive\Documents\panto_ai\backend\app.js
require('dotenv').config();
// ...existing code...
// Load env vars
dotenv.config();


const PORT = process.env.PORT || 5000;

// DB connection
const MONGO_URI = process.env.MONGO_URL;
    try {
        mongoose.connect(MONGO_URI, { useNewUrlParser: true });
        console.log('Database connected successfully');
    } catch (error) {
        console.log('Error while connecting with the database ', error.message);
    }


// Middlewares
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Sessions
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
}));

// Passport init
require('./config/passport'); // Load strategy
//const passport = require('passport');
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/auth', require('./routes/authRoutes'));
app.use('/api/repos', require('./routes/repoRoutes'));
app.use('/api/user', require('./routes/userRoutes'));
app.use('/api/profile', profileRoute);
app.use('/auth', authRoutes);
//app.use('/api/profile', require('./routes/userRoutes'));
app.use((err, req, res, next) => {
  console.error("🔥 Global Error:", err);
  res.status(500).send("Something went wrong");
});


// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
