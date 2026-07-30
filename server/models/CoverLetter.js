const mongoose = require('mongoose');

const coverLetterSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' },
  company: { type: String, required: true },
  role: { type: String, required: true },
  jobDescription: { type: String, default: '' },
  tone: { 
    type: String, 
    enum: ['Professional', 'Friendly', 'Executive', 'Creative'], 
    default: 'Professional' 
  },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CoverLetter', coverLetterSchema);
