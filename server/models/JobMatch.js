const mongoose = require('mongoose');

const jobMatchSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
  jobTitle: { type: String, required: true },
  company: { type: String, default: '' },
  matchPercentage: { type: Number, default: 0 },
  keywordMatchScore: { type: Number, default: 0 },
  atsCompatibilityScore: { type: Number, default: 0 },
  roleFit: { type: String, default: '' },
  matchingSkills: [{ type: String }],
  missingSkills: [{ type: String }],
  missingTechnologies: [{ type: String }],
  learningSuggestions: [{ type: String }],
  resumeOptimizationTips: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('JobMatch', jobMatchSchema);
