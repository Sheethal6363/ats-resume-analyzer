const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company: { type: String, required: true },
  position: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'], 
    default: 'Applied' 
  },
  salary: { type: String, default: '' },
  location: { type: String, default: '' },
  jobUrl: { type: String, default: '' },
  appliedDate: { type: Date, default: Date.now },
  interviewDate: { type: Date },
  notes: { type: String, default: '' },
  reminders: [{
    title: String,
    date: Date,
    completed: { type: Boolean, default: false }
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Application', applicationSchema);
