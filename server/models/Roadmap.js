const mongoose = require('mongoose');

const roadmapSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetRole: { type: String, required: true },
  targetCompany: { type: String, default: 'Google' },
  readinessScore: { type: Number, default: 0 },
  salaryPrediction: {
    min: Number,
    max: Number,
    currency: { type: String, default: 'USD' },
    period: { type: String, default: 'yr' }
  },
  skillGapAnalysis: [{
    skill: String,
    currentLevel: String,
    targetLevel: String,
    priority: String,
    recommendedResources: [String]
  }],
  milestones: [{
    phase: String,
    title: String,
    duration: String,
    actions: [String]
  }],
  projectSuggestions: [{
    title: String,
    description: String,
    techStack: [String]
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Roadmap', roadmapSchema);
