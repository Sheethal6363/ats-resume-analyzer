const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, default: 'My Resume' },
  fileName: { type: String, required: true },
  fileUrl: { type: String },
  fileType: { type: String, enum: ['pdf', 'docx', 'txt', 'custom'], default: 'pdf' },
  fileSize: { type: Number },
  rawText: { type: String, default: '' },
  parsedData: {
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    linkedIn: { type: String, default: '' },
    github: { type: String, default: '' },
    portfolio: { type: String, default: '' },
    summary: { type: String, default: '' },
    skills: [{ type: String }],
    experience: [{
      title: String,
      company: String,
      startDate: String,
      endDate: String,
      location: String,
      description: String,
      bullets: [String]
    }],
    education: [{
      degree: String,
      institution: String,
      year: String,
      gpa: String,
      location: String
    }],
    projects: [{
      name: String,
      technologies: [String],
      link: String,
      description: String
    }],
    achievements: [{ type: String }],
    certifications: [{ type: String }],
    internships: [{ type: String }],
    languages: [{ type: String }]
  },
  currentVersion: { type: Number, default: 1 },
  isDefault: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Resume', resumeSchema);
