const Resume = require('../models/Resume');
const ResumeVersion = require('../models/ResumeVersion');
const { extractTextFromFile } = require('../services/parserService');
const { parseResumeTextWithAI } = require('../services/geminiService');
const { getIsConnected } = require('../config/db');

// In-memory Fallback database store
const memoryResumes = new Map();
const memoryVersions = new Map();

/**
 * Upload & Parse Resume
 * POST /resume/upload
 */
const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF, DOCX, or TXT file (Max 5MB).' });
    }

    const { originalname, buffer, mimetype, size } = req.file;
    const ext = originalname.substring(originalname.lastIndexOf('.')).toLowerCase();
    const fileType = ext.includes('pdf') ? 'pdf' : ext.includes('doc') ? 'docx' : 'txt';

    // 1. Extract raw text from uploaded document
    const rawText = await extractTextFromFile(buffer, fileType);
    if (!rawText || rawText.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Unable to extract text from the file. Please ensure it is not scanned or password-protected.' });
    }

    // 2. Parse text with AI (Gemini 2.5 Flash SDK)
    const parsedData = await parseResumeTextWithAI(rawText);

    // 3. Save Resume record
    const userId = req.user._id;
    const resumeTitle = originalname.replace(/\.[^/.]+$/, "");

    if (getIsConnected()) {
      const resume = await Resume.create({
        userId,
        title: resumeTitle,
        fileName: originalname,
        fileType,
        fileSize: size,
        rawText,
        parsedData,
        currentVersion: 1
      });

      // Save Initial Version Snapshot
      await ResumeVersion.create({
        resumeId: resume._id,
        versionNumber: 1,
        title: 'Original Upload',
        parsedData,
        rawText,
        changeLog: 'Initial upload and parsing'
      });

      return res.status(201).json({
        success: true,
        message: 'Resume uploaded and parsed successfully!',
        data: resume
      });
    } else {
      // Memory Fallback
      const fakeId = 'res_' + Date.now();
      const mockResume = {
        _id: fakeId,
        userId,
        title: resumeTitle,
        fileName: originalname,
        fileType,
        fileSize: size,
        rawText,
        parsedData,
        currentVersion: 1,
        createdAt: new Date()
      };
      memoryResumes.set(fakeId, mockResume);

      const mockVersion = [{
        _id: 'ver_1',
        resumeId: fakeId,
        versionNumber: 1,
        title: 'Original Upload',
        parsedData,
        rawText,
        changeLog: 'Initial upload and parsing',
        createdAt: new Date()
      }];
      memoryVersions.set(fakeId, mockVersion);

      return res.status(201).json({
        success: true,
        message: 'Resume uploaded and parsed successfully!',
        data: mockResume
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Get All Resumes for User
 * GET /resume
 */
const getResumes = async (req, res, next) => {
  try {
    const userId = req.user._id;
    if (getIsConnected()) {
      const resumes = await Resume.find({ userId }).sort({ createdAt: -1 });
      return res.json({ success: true, count: resumes.length, data: resumes });
    } else {
      const userResumes = Array.from(memoryResumes.values()).filter(r => String(r.userId) === String(userId));
      return res.json({ success: true, count: userResumes.length, data: userResumes });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Get Single Resume by ID
 * GET /resume/:id
 */
const getResumeById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getIsConnected()) {
      const resume = await Resume.findById(id);
      if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });
      return res.json({ success: true, data: resume });
    } else {
      const resume = memoryResumes.get(id) || Array.from(memoryResumes.values())[0];
      if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });
      return res.json({ success: true, data: resume });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Rename Resume
 * PUT /resume/:id/rename
 */
const renameResume = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title } = req.body;

    if (!title) return res.status(400).json({ success: false, message: 'Please provide a title' });

    if (getIsConnected()) {
      const resume = await Resume.findByIdAndUpdate(id, { title }, { new: true });
      return res.json({ success: true, data: resume });
    } else {
      const resume = memoryResumes.get(id);
      if (resume) {
        resume.title = title;
        memoryResumes.set(id, resume);
      }
      return res.json({ success: true, data: resume || { _id: id, title } });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Delete Resume
 * DELETE /resume/:id
 */
const deleteResume = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getIsConnected()) {
      await Resume.findByIdAndDelete(id);
      await ResumeVersion.deleteMany({ resumeId: id });
    } else {
      memoryResumes.delete(id);
      memoryVersions.delete(id);
    }
    return res.json({ success: true, message: 'Resume deleted successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Resume Version History
 * GET /resume/:id/versions
 */
const getResumeVersions = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getIsConnected()) {
      const versions = await ResumeVersion.find({ resumeId: id }).sort({ versionNumber: -1 });
      return res.json({ success: true, data: versions });
    } else {
      const versions = memoryVersions.get(id) || [
        {
          _id: 'ver_1',
          resumeId: id,
          versionNumber: 1,
          title: 'Version 1.0 (Original)',
          createdAt: new Date(),
          changeLog: 'Initial upload'
        }
      ];
      return res.json({ success: true, data: versions });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadResume,
  getResumes,
  getResumeById,
  renameResume,
  deleteResume,
  getResumeVersions
};
