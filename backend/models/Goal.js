const mongoose = require('mongoose');

const GoalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { 
    type: String, 
    enum: ['calories', 'workouts', 'weight', 'steps'], 
    required: true 
  },
  targetValue: { type: Number, required: true },
  currentValue: { type: Number, default: 0 },
  deadline: { type: Date },
  status: { 
    type: String, 
    enum: ['in-progress', 'completed', 'failed'], 
    default: 'in-progress' 
  }
}, { timestamps: true });

module.exports = mongoose.model('Goal', GoalSchema);