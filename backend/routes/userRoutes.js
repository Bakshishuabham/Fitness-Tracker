const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware'); // Must be here
const User = require('../models/User');

router.put('/onboarding',protect, async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.user.id, 
            { healthProfile: req.body.healthProfile },
            { new: true } // THIS IS CRITICAL: returns the updated document
        );
        res.status(200).json({ success: true, user }); 
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
});

// @route   PUT api/user/profile
// @desc    Update user biometrics and health profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
    try {
        // req.user.id comes from your authMiddleware (decoded JWT)
        const user = await User.findById(req.user.id);
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Update the healthProfile object
        // This merges existing data with the new data sent from your React popup
        user.healthProfile = {
            ...user.healthProfile, 
            ...req.body.healthProfile 
        };

        // Mark the field as modified if using Mongoose Mixed types, 
        // though usually not necessary for direct assignment
        user.markModified('healthProfile');

        await user.save();
        
        // Return the updated user so React can update the UI
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: "Server Error" });
    }
});

module.exports = router; // Ensure this line exists!