const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { compareJobMatch } = require('../controllers/jobMatchController');

router.post('/', protect, compareJobMatch);

module.exports = router;
