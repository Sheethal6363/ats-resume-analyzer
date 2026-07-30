const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' },
  category: { 
    type: String, 
    enum: ['HR', 'Technical', 'Behavioral', 'Coding', 'Project'], 
    default: 'Technical' 
  },
  role: { type: String, default: 'Software Engineer' },
  questions: [{
    id: String,
    type: String,
    question: String,
    expectedTopics: [String],
    userAnswer: String,
    evaluation: {
      confidenceScore: Number,
      grammarScore: Number,
      communicationScore: Number,
      technicalAccuracyScore: Number,
      overallRating: Number,
      strengths: [String],
      improvements: [String],
      suggestedAnswer: String
    }
  }],
  overallRating: { type: Number, default: 0 },
  summaryFeedback: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Interview', interviewSchema);
