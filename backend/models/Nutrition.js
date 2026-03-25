// backend/models/Nutrition.js
const mongoose = require('mongoose');

const nutritionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  meals: [{
    name: String,     // e.g., "Breakfast"
    calories: Number,
    protein: Number,
    carbs: Number,
    fats: Number
  }],
  waterIntake: { type: Number, default: 0 } // in glasses or ml
}, { timestamps: true });

module.exports = mongoose.model('Nutrition', nutritionSchema);