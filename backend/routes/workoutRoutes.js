const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

// Import the controller functions using destructuring
const { 
    getUserWorkouts, 
    addWorkout, 
    deleteWorkout 
} = require('../controllers/workoutController');

// Apply protection to all routes below
router.use(protect); 

router.get('/workout-data', getUserWorkouts);
router.post('/workouts', addWorkout);
router.delete('/workouts/:id', protect, deleteWorkout); 

module.exports = router; // Essential: use module.exports