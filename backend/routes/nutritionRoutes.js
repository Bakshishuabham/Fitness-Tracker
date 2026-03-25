const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware'); // Import your JWT middleware

/**
 * @route   POST /api/nutrition/log-food
 * @desc    Add a food entry (Uses JWT to identify user)
 */
router.post('/log-food', protect, async (req, res) => {
    try {
        const { entry } = req.body;
        
        // Use req.user.id from the 'protect' middleware instead of passing it in body
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        // Add entry and save
        user.nutritionLogs.push(entry);
        await user.save();
        
        res.status(200).json({ success: true, logs: user.nutritionLogs });
    } catch (err) {
        console.error("DATABASE ERROR:", err); 
        res.status(500).json({ message: "Error saving food log", details: err.message });
    }
});

/**
 * @route   GET /api/nutrition/logs
 * @desc    Get all food logs for the logged-in user
 */
router.get('/logs', protect, async (req, res) => {
    try {
        // req.user.id is securely extracted from the token
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });
        
        res.status(200).json({ success: true, logs: user.nutritionLogs || [] });
    } catch (err) {
        res.status(500).json({ message: "Error fetching logs" });
    }
});

/**
 * @route   DELETE /api/nutrition/:logId
 * @desc    Delete a specific food entry
 */
router.delete('/:logId', protect, async (req, res) => {
    try {
        const { logId } = req.params;

        // Ensure we only pull from the LOGGED-IN user's array
        const result = await User.findByIdAndUpdate(
            req.user.id, 
            { $pull: { nutritionLogs: { _id: logId } } }, 
            { new: true }
        );

        if (!result) {
            return res.status(404).json({ message: "User not found or not authorized" });
        }

        res.status(200).json({ success: true, message: "Item deleted successfully" });
    } catch (err) {
        console.error("DELETE ERROR:", err);
        res.status(500).json({ message: "Server error during deletion" });
    }
});

module.exports = router;