const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { improveResume } = require('../controllers/improvementController');

router.post('/', protect, improveResume);

module.exports = router;
