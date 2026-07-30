const { improveResumeSectionWithAI } = require('../services/geminiService');

/**
 * AI Resume Improvement & Bullet Rewriter
 * POST /resume/improve
 */
const improveResume = async (req, res, next) => {
  try {
    const { sectionName, currentContent, targetRole } = req.body;

    if (!currentContent) {
      return res.status(400).json({ success: false, message: 'Please provide content to improve.' });
    }

    const result = await improveResumeSectionWithAI(
      sectionName || 'Experience',
      currentContent,
      targetRole || 'Full Stack Engineer'
    );

    return res.json({
      success: true,
      data: {
        originalContent: currentContent,
        improvedContent: result.improvedContent,
        keyChanges: result.keyChanges,
        suggestedKeywords: result.suggestedKeywords
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { improveResume };
