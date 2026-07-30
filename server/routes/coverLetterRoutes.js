const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { generateCoverLetter, exportCoverLetterPdf } = require('../controllers/coverLetterController');

router.post('/', protect, generateCoverLetter);
router.post('/export', protect, exportCoverLetterPdf);

module.exports = router;
