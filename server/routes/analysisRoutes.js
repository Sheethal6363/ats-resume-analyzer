const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { analyzeResume, getAnalysisByResumeId } = require('../controllers/analysisController');

router.post('/', protect, analyzeResume);
router.get('/:resumeId', protect, getAnalysisByResumeId);

module.exports = router;
