const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  generateQuestions,
  evaluateAnswer,
  getInterviewHistory
} = require('../controllers/interviewController');

router.post('/questions', protect, generateQuestions);
router.post('/evaluate', protect, evaluateAnswer);
router.get('/history', protect, getInterviewHistory);

module.exports = router;
