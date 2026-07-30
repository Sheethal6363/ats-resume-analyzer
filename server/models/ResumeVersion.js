const mongoose = require('mongoose');

const resumeVersionSchema = new mongoose.Schema({
  resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
  versionNumber: { type: Number, required: true },
  title: { type: String, default: 'Version Snapshot' },
  parsedData: { type: Object, default: {} },
  rawText: { type: String, default: '' },
  changeLog: { type: String, default: 'Updated resume details' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('ResumeVersion', resumeVersionSchema);
