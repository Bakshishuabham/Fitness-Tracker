const jwt = require("jsonwebtoken");
const User = require("../models/User");
const bcrypt = require('bcryptjs'); 

// backend/controllers/authController.js
exports.getMe = (req, res) => {
  if (req.user) {
    res.status(200).json({
      success: true,
      user: req.user,
    });
  } else {
    res.status(401).json({ success: false, message: "Not authorized" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find user and explicitly select password for comparison
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    // 2. Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    // 3. Generate JWT Token
    // Make sure JWT_SECRET is defined in your .env file
    const token = jwt.sign(
      { id: user._id }, 
      process.env.JWT_SECRET, 
      { expiresIn: '30d' }
    );

    // 4. Remove password from the user object before sending response
    const userResponse = user.toObject();
    delete userResponse.password;

    // 5. Return success with Token and User Data
    return res.status(200).json({
      success: true,
      token, // The frontend will save this in localStorage
      user: userResponse // Includes healthProfile, weight, etc.
    });

  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, message: "Server error during login" });
  }
};

exports.logout = (req, res) => {
  req.logout((err) => {
    if (err) return res.status(500).json({ message: "Logout failed" });
    res.status(200).json({ message: "Logged out successfully" });
  });
};