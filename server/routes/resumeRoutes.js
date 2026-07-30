const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');
const {
  uploadResume,
  getResumes,
  getResumeById,
  renameResume,
  deleteResume,
  getResumeVersions
} = require('../controllers/resumeController');

router.post('/upload', protect, upload.single('resume'), uploadResume);
router.get('/', protect, getResumes);
router.get('/:id', protect, getResumeById);
router.put('/:id/rename', protect, renameResume);
router.delete('/:id', protect, deleteResume);
router.get('/:id/versions', protect, getResumeVersions);

module.exports = router;
