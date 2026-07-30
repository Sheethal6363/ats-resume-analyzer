const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  generateRoadmap,
  predictSalary,
  analyzeGitHub,
  optimizeLinkedIn,
  chatWithCoach
} = require('../controllers/careerController');

router.post('/roadmap', protect, generateRoadmap);
router.post('/salary/predict', protect, predictSalary);
router.post('/github/analyze', protect, analyzeGitHub);
router.post('/linkedin/optimize', protect, optimizeLinkedIn);
router.post('/chat', protect, chatWithCoach);

module.exports = router;
