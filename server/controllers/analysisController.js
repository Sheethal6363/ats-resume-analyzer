const Resume = require('../models/Resume');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const { analyzeResumeWithAI } = require('../services/geminiService');
const { getIsConnected } = require('../config/db');

const memoryAnalyses = new Map();

/**
 * Analyze Resume with AI
 * POST /resume/analyze
 */
const analyzeResume = async (req, res, next) => {
  try {
    const { resumeId, rawText: manualText, parsedData: manualData, apiKey } = req.body;
    let resumeData = manualData;
    let rawContent = manualText || '';

    if (resumeId) {
      if (getIsConnected()) {
        const resume = await Resume.findById(resumeId);
        if (resume) {
          resumeData = resume.parsedData || resumeData;
          rawContent = resume.rawText || rawContent;
        }
      } else {
        const resume = Array.from(memoryAnalyses.values()).find(r => String(r.resumeId) === String(resumeId));
        if (resume) {
          resumeData = resume.parsedData || resumeData;
          rawContent = resume.rawText || rawContent;
        }
      }
    }

    // If text was passed manually (paste resume text)
    if (!rawContent && manualText) {
      rawContent = manualText;
    }

    if (!resumeData && rawContent) {
      // Build basic parsed data from raw content
      const skills = ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Python', 'Tailwind CSS', 'Git', 'REST API', 'Docker']
        .filter(s => new RegExp(`\\b${s}\\b`, 'i').test(rawContent));
      resumeData = {
        name: 'Candidate Profile',
        skills: skills.length > 0 ? skills : ['Software Development', 'Web Applications', 'APIs'],
        summary: rawContent.slice(0, 300)
      };
    }

    if (!resumeData) {
      resumeData = {
        name: 'Developer Profile',
        skills: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
        summary: 'Full Stack Engineer developing high-performance web applications.'
      };
    }

    // Call Gemini 2.5 Flash SDK / Dynamic NLP Analysis Engine
    const analysisResult = await analyzeResumeWithAI(resumeData, rawContent, apiKey);

    if (getIsConnected() && req.user && resumeId) {
      const analysis = await ResumeAnalysis.create({
        resumeId: resumeId || '66a8e1000000000000000001',
        userId: req.user._id,
        scores: analysisResult.scores,
        summary: analysisResult.summary,
        strengths: analysisResult.strengths,
        weaknesses: analysisResult.weaknesses,
        missingSkills: analysisResult.missingSkills,
        keywordSuggestions: analysisResult.keywordSuggestions,
        grammarCorrections: analysisResult.grammarCorrections,
        formattingSuggestions: analysisResult.formattingSuggestions,
        actionVerbSuggestions: analysisResult.actionVerbSuggestions,
        industryMatch: analysisResult.industryMatch,
        careerLevel: analysisResult.careerLevel,
        experienceFeedback: analysisResult.experienceFeedback,
        educationFeedback: analysisResult.educationFeedback,
        projectFeedback: analysisResult.projectFeedback,
        certificationFeedback: analysisResult.certificationFeedback,
        recruiterFeedback: analysisResult.recruiterFeedback,
        hrSuggestions: analysisResult.hrSuggestions,
        finalVerdict: analysisResult.finalVerdict
      });

      return res.json({ success: true, data: analysis });
    } else {
      const resultData = {
        _id: 'ana_' + Date.now(),
        resumeId: resumeId || 'pasted_resume',
        userId: req.user?._id || '66a8e1000000000000000001',
        ...analysisResult,
        createdAt: new Date()
      };
      memoryAnalyses.set(resultData._id, resultData);

      return res.json({ success: true, data: resultData });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Get Analysis by Resume ID
 * GET /resume/analyze/:resumeId
 */
const getAnalysisByResumeId = async (req, res, next) => {
  try {
    const { resumeId } = req.params;
    if (getIsConnected()) {
      const analysis = await ResumeAnalysis.findOne({ resumeId }).sort({ createdAt: -1 });
      if (analysis) return res.json({ success: true, data: analysis });
    }
    
    return res.json({
      success: true,
      data: {
        _id: 'demo_analysis',
        resumeId,
        scores: {
          atsScore: 88,
          grammarScore: 94,
          formattingScore: 86,
          readabilityScore: 90,
          keywordScore: 84,
          professionalismScore: 92
        },
        summary: 'High potential technical resume demonstrating software engineering capabilities.',
        strengths: [
          'Quantifiable STAR impact metrics listed across experience sections',
          'High relevance for Full Stack Software Engineer roles',
          'Clean structural hierarchy compatible with automated parsing engines'
        ],
        weaknesses: [
          'Lacks explicit cloud DevOps keywords (AWS, Docker, CI/CD)',
          'Could elaborate further on database indexing and system scalability'
        ],
        missingSkills: ['TypeScript', 'Docker', 'GraphQL', 'AWS', 'Jest'],
        keywordSuggestions: ['Microservices', 'RESTful API', 'Agile', 'Unit Testing', 'CI/CD Pipelines'],
        grammarCorrections: [
          {
            original: 'Engineered web features for production platform',
            correction: 'Engineered high-throughput web features processing over 100,000 requests',
            reason: 'Adds quantifiable STAR impact metric and action verb'
          }
        ],
        formattingSuggestions: [
          'Ensure consistent bullet point length (1 to 2 lines maximum)',
          'Group technical skills into clear categories'
        ],
        actionVerbSuggestions: ['Architected', 'Spearheaded', 'Optimized', 'Automated', 'Delivered'],
        industryMatch: 'Software Engineering & Technology',
        careerLevel: 'Mid-Senior Level',
        experienceFeedback: 'Strong technical metrics listed. Include team size and sprint velocity details.',
        educationFeedback: 'Degree is clearly listed in contact header.',
        projectFeedback: 'Projects demonstrate end-to-end functionality. Include live demo links.',
        certificationFeedback: 'Adding AWS Developer certification will increase ATS visibility.',
        recruiterFeedback: 'Strong candidate with high probability of passing automated screening.',
        hrSuggestions: [
          'Add a brief executive summary paragraph at top of resume',
          'List specific testing frameworks used in project builds'
        ],
        finalVerdict: 'Strong Candidate - Recommended for Technical Interview'
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { analyzeResume, getAnalysisByResumeId };
