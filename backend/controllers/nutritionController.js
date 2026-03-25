// backend/controllers/nutritionController.js
const Nutrition = require('../models/Nutrition');

// @desc    Get user's nutrition data for today
exports.getDailyNutrition = async (req, res) => {
  try {
    const today = new Date().setHours(0,0,0,0);
    let nutrition = await Nutrition.findOne({ user: req.user.id, date: { $gte: today } });
    
    if (!nutrition) {
      return res.status(200).json({ success: true, meals: [], waterIntake: 0 });
    }
    res.json({ success: true, data: nutrition });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update or Create nutrition log
exports.updateNutrition = async (req, res) => {
  try {
    const { meals, waterIntake } = req.body;
    const today = new Date().setHours(0,0,0,0);

    const nutrition = await Nutrition.findOneAndUpdate(
      { user: req.user.id, date: { $gte: today } },
      { meals, waterIntake },
      { new: true, upsert: true } // Create if doesn't exist
    );

    res.json({ success: true, data: nutrition });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};