const mongoose = require('mongoose');

const gitHubReportSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  avatarUrl: { type: String },
  publicReposCount: { type: Number, default: 0 },
  followersCount: { type: Number, default: 0 },
  topLanguages: [{ type: String }],
  repositories: [{
    name: String,
    description: String,
    stars: Number,
    forks: Number,
    language: String,
    hasReadme: Boolean,
    url: String
  }],
  projectDiversityScore: { type: Number, default: 0 },
  readmeQualityScore: { type: Number, default: 0 },
  overallGithubScore: { type: Number, default: 0 },
  suggestions: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('GitHubReport', gitHubReportSchema);
