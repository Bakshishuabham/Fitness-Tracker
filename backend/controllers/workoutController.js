const Workout = require('../models/Workout');

// @desc    Get all user workouts
exports.getUserWorkouts = async (req, res) => {
    try {
        const workouts = await Workout.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, workouts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Add new workout (with Sets support)
exports.addWorkout = async (req, res) => {
    try {
        const { name, sets } = req.body;
        
        // Validation for the sets array
        if (!sets || !Array.isArray(sets)) {
            return res.status(400).json({ success: false, message: "Sets must be an array" });
        }

        const workout = await Workout.create({
            user: req.user.id,
            name,
            sets 
        });

        res.status(201).json({ success: true, workout });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Delete workout
// Optimized Delete
exports.deleteWorkout = async (req, res) => {
    try {
        // Find and delete in one database query
        const workout = await Workout.findOneAndDelete({ 
            user: req.user.id // Ensures the user only deletes THEIR own workout
        });

        if (!workout) {
            return res.status(404).json({ success: false, message: 'Workout not found or unauthorized' });
        }

        res.json({ success: true, message: 'Workout removed' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};