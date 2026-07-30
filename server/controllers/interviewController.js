const Interview = require('../models/Interview');
const Resume = require('../models/Resume');
const { generateInterviewQuestionsWithAI, evaluateInterviewAnswerWithAI } = require('../services/geminiService');
const { getIsConnected } = require('../config/db');

/**
 * Generate Mock Interview Questions
 * POST /interview/questions
 */
const generateQuestions = async (req, res, next) => {
  try {
    const { category, role, resumeId } = req.body;
    const cat = category || 'Technical';
    const targetRole = role || 'Full Stack Engineer';

    let resumeData = null;
    if (resumeId && getIsConnected()) {
      const resume = await Resume.findById(resumeId);
      if (resume) resumeData = resume.parsedData;
    }

    const questions = await generateInterviewQuestionsWithAI(cat, targetRole, resumeData);

    if (getIsConnected() && req.user) {
      const interviewSession = await Interview.create({
        userId: req.user._id,
        resumeId,
        category: cat,
        role: targetRole,
        questions: questions.map(q => ({
          id: q.id,
          type: q.type,
          question: q.question,
          expectedTopics: q.expectedTopics
        }))
      });

      return res.json({ success: true, interviewId: interviewSession._id, data: questions });
    }

    return res.json({
      success: true,
      interviewId: 'int_' + Date.now(),
      data: questions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Evaluate Candidate Answer
 * POST /interview/evaluate
 */
const evaluateAnswer = async (req, res, next) => {
  try {
    const { question, userAnswer, interviewId } = req.body;

    if (!question || !userAnswer) {
      return res.status(400).json({ success: false, message: 'Question and User Answer are required.' });
    }

    const evaluation = await evaluateInterviewAnswerWithAI(question, userAnswer);

    if (interviewId && getIsConnected()) {
      await Interview.findByIdAndUpdate(interviewId, {
        $push: {
          questions: {
            question,
            userAnswer,
            evaluation
          }
        },
        overallRating: evaluation.overallRating
      });
    }

    return res.json({
      success: true,
      data: evaluation
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Interview History
 * GET /interview/history
 */
const getInterviewHistory = async (req, res, next) => {
  try {
    if (getIsConnected() && req.user) {
      const interviews = await Interview.find({ userId: req.user._id }).sort({ createdAt: -1 });
      return res.json({ success: true, data: interviews });
    }

    return res.json({
      success: true,
      data: [
        {
          _id: 'int_sample_1',
          category: 'Technical',
          role: 'Full Stack Engineer',
          overallRating: 8.8,
          createdAt: new Date()
        }
      ]
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { generateQuestions, evaluateAnswer, getInterviewHistory };
