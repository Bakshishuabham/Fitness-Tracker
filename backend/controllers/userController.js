const User = require('../models/User');
const bcrypt = require('bcryptjs');

exports.registerUser = async (req, res) => {
  try {
    const { displayName, email, password } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: "User already exists" });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      displayName,
      email,
      password: hashedPassword
    });

    res.status(201).json({ success: true, message: "User registered! Please log in." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// backend/controllers/userController.js
exports.updateOnboarding = async (req, res) => {
    try {
        const { healthProfile } = req.body;
        
        // req.user.id comes from your 'protect' middleware
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id, 
            { $set: { healthProfile } },
            { new: true, runValidators: true } // 'new: true' is CRITICAL
        );

        if (!updatedUser) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.status(200).json({
            success: true,
            user: updatedUser // Ensure this is not null
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};