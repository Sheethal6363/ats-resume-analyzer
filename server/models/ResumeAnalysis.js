const mongoose = require('mongoose');

const resumeAnalysisSchema = new mongoose.Schema({
  resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  scores: {
    atsScore: { type: Number, default: 0 },
    grammarScore: { type: Number, default: 0 },
    formattingScore: { type: Number, default: 0 },
    readabilityScore: { type: Number, default: 0 },
    keywordScore: { type: Number, default: 0 },
    professionalismScore: { type: Number, default: 0 },
  },
  summary: { type: String, default: '' },
  strengths: [{ type: String }],
  weaknesses: [{ type: String }],
  missingSkills: [{ type: String }],
  keywordSuggestions: [{ type: String }],
  grammarCorrections: [{
    original: String,
    correction: String,
    reason: String
  }],
  formattingSuggestions: [{ type: String }],
  actionVerbSuggestions: [{ type: String }],
  industryMatch: { type: String, default: '' },
  careerLevel: { type: String, default: '' },
  experienceFeedback: { type: String, default: '' },
  educationFeedback: { type: String, default: '' },
  projectFeedback: { type: String, default: '' },
  certificationFeedback: { type: String, default: '' },
  recruiterFeedback: { type: String, default: '' },
  hrSuggestions: [{ type: String }],
  finalVerdict: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
