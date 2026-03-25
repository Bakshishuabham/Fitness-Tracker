const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  googleId: { type: String, required: false, unique: true, sparse: true }, 
  displayName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  image: String,
  password: { type: String, select: false }, 
  isGoogleUser: { type: Boolean, default: false },

  healthProfile: {
    weight: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    age: { type: Number, default: 0 },
    gender: { type: String, enum: ['male', 'female', 'other', 'unspecified'], default: 'unspecified' },
    activityLevel: { type: String, default: 'moderate' },
    bmi: { type: Number, default: 0 },
    bmr: { type: Number, default: 0 }
  },

  nutritionLogs: [{
        id: Number,
        name: String,
        calories: Number,
        protein: Number,
        carbs: Number,
        fats: Number,
        type: { type: String, enum: ['Breakfast', 'Lunch', 'Dinner'] },
        date: { type: Date, default: Date.now }
    }],

  // ADDED: Real-time tracking stats for the Dashboard
  stats: {
    streak: { type: Number, default: 0 },
    lastWorkoutDate: { type: Date },
    totalWorkouts: { type: Number, default: 0 },
    todayCalories: { type: Number, default: 0 },
    weeklyCalories: { type: Number, default: 0 }
  },

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  workouts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Workout' }],
  goals: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Goal' }]
});

module.exports = mongoose.model('User', UserSchema);