const mongoose = require('mongoose');

const linkedInReportSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetRole: { type: String, default: 'Software Engineer' },
  headline: { type: String, default: '' },
  aboutSection: { type: String, default: '' },
  recommendedSkills: [{ type: String }],
  experienceBullets: [{ type: String }],
  seoKeywords: [{ type: String }],
  profileScore: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LinkedInReport', linkedInReportSchema);
