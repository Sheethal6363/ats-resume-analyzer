const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { saveBuilderResume, exportBuilderPDF } = require('../controllers/builderController');

router.post('/save', protect, saveBuilderResume);
router.post('/export', protect, exportBuilderPDF);

module.exports = router;
