const mongoose = require('mongoose');

const jobDescriptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  company: { type: String, default: 'Target Company' },
  rawText: { type: String, required: true },
  extractedSkills: [{ type: String }],
  extractedRequirements: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('JobDescription', jobDescriptionSchema);
