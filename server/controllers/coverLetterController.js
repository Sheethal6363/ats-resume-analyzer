const CoverLetter = require('../models/CoverLetter');
const Resume = require('../models/Resume');
const { generateCoverLetterWithAI } = require('../services/geminiService');
const { generatePdfBuffer } = require('../services/pdfService');
const { getIsConnected } = require('../config/db');

/**
 * Generate Cover Letter
 * POST /cover-letter
 */
const generateCoverLetter = async (req, res, next) => {
  try {
    const { company, role, jobDescription, tone, resumeId, parsedData: manualData } = req.body;

    if (!company || !role) {
      return res.status(400).json({ success: false, message: 'Company and Role are required fields.' });
    }

    let parsedData = manualData;
    if (resumeId && getIsConnected()) {
      const resume = await Resume.findById(resumeId);
      if (resume) parsedData = resume.parsedData;
    }

    if (!parsedData) {
      parsedData = {
        name: 'Alex Johnson',
        skills: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'Tailwind CSS']
      };
    }

    const content = await generateCoverLetterWithAI({
      parsedData,
      company,
      role,
      jobDescription,
      tone: tone || 'Professional'
    });

    if (getIsConnected() && req.user) {
      const coverLetter = await CoverLetter.create({
        userId: req.user._id,
        resumeId,
        company,
        role,
        jobDescription,
        tone: tone || 'Professional',
        content
      });

      return res.json({ success: true, data: coverLetter });
    }

    return res.json({
      success: true,
      data: {
        _id: 'cl_' + Date.now(),
        company,
        role,
        tone: tone || 'Professional',
        content
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Export Cover Letter as PDF
 * POST /cover-letter/export
 */
const exportCoverLetterPdf = async (req, res, next) => {
  try {
    const { title, content, company, role } = req.body;
    const docTitle = title || `Cover Letter - ${company || 'Target Company'}`;
    const pdfBuffer = await generatePdfBuffer(docTitle, content || '', {
      subtitle: `Role: ${role || 'Software Engineer'} | Target: ${company || 'Company'}`
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Cover_Letter_${(company || 'Application').replace(/\s+/g, '_')}.pdf"`);
    return res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

module.exports = { generateCoverLetter, exportCoverLetterPdf };
