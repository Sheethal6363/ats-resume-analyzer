const JobMatch = require('../models/JobMatch');
const Resume = require('../models/Resume');
const { compareJobDescriptionWithAI } = require('../services/geminiService');
const { getIsConnected } = require('../config/db');

/**
 * Compare Resume against Job Description
 * POST /job/match or POST /resume/compare
 */
const compareJobMatch = async (req, res, next) => {
  try {
    const { resumeId, jobTitle, company, jobDescription, parsedData: manualData } = req.body;

    if (!jobDescription || jobDescription.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide a valid Job Description to compare.' });
    }

    let parsedData = manualData;
    if (resumeId && getIsConnected()) {
      const resume = await Resume.findById(resumeId);
      if (resume) parsedData = resume.parsedData;
    }

    if (!parsedData) {
      parsedData = {
        name: 'Candidate',
        skills: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS', 'Git'],
        summary: 'Experienced Full Stack Software Developer.'
      };
    }

    const matchResult = await compareJobDescriptionWithAI(parsedData, jobDescription);

    if (getIsConnected() && req.user) {
      const jobMatch = await JobMatch.create({
        userId: req.user._id,
        resumeId: resumeId || '66a8e1000000000000000001',
        jobTitle: jobTitle || 'Software Engineer',
        company: company || 'Target Company',
        matchPercentage: matchResult.matchPercentage,
        keywordMatchScore: matchResult.keywordMatchScore,
        atsCompatibilityScore: matchResult.atsCompatibilityScore,
        roleFit: matchResult.roleFit,
        matchingSkills: matchResult.matchingSkills,
        missingSkills: matchResult.missingSkills,
        missingTechnologies: matchResult.missingTechnologies,
        learningSuggestions: matchResult.learningSuggestions,
        resumeOptimizationTips: matchResult.resumeOptimizationTips
      });

      return res.json({ success: true, data: jobMatch });
    }

    return res.json({
      success: true,
      data: {
        _id: 'match_' + Date.now(),
        jobTitle: jobTitle || 'Target Position',
        company: company || 'Company Inc',
        ...matchResult
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { compareJobMatch };
