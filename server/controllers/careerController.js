const Roadmap = require('../models/Roadmap');
const GitHubReport = require('../models/GitHubReport');
const LinkedInReport = require('../models/LinkedInReport');
const ChatHistory = require('../models/ChatHistory');
const { generateCareerRoadmapWithAI, callGemini } = require('../services/geminiService');
const { fetchAndAnalyzeGitHub } = require('../services/githubService');
const { getIsConnected } = require('../config/db');

/**
 * Generate AI Career Roadmap & Gap Analysis
 * POST /career/roadmap
 */
const generateRoadmap = async (req, res, next) => {
  try {
    const { targetRole, currentSkills, targetCompany } = req.body;
    const role = targetRole || 'Full Stack Engineer';
    const company = targetCompany || 'Google';
    const skills = currentSkills || ['React', 'JavaScript', 'Node.js', 'Express', 'MongoDB'];

    const roadmapData = await generateCareerRoadmapWithAI({
      targetRole: role,
      currentSkills: skills,
      targetCompany: company
    });

    if (getIsConnected() && req.user) {
      const roadmap = await Roadmap.create({
        userId: req.user._id,
        targetRole: role,
        targetCompany: company,
        readinessScore: roadmapData.readinessScore,
        salaryPrediction: roadmapData.salaryPrediction,
        skillGapAnalysis: roadmapData.skillGapAnalysis,
        milestones: roadmapData.milestones,
        projectSuggestions: roadmapData.projectSuggestions
      });

      return res.json({ success: true, data: roadmap });
    }

    return res.json({
      success: true,
      data: {
        _id: 'rdm_' + Date.now(),
        targetRole: role,
        targetCompany: company,
        ...roadmapData
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Predict Salary
 * POST /salary/predict
 */
const predictSalary = async (req, res, next) => {
  try {
    const { role, yearsOfExperience, location, skills } = req.body;

    const baseMin = 90000 + (yearsOfExperience || 2) * 12000;
    const baseMax = 135000 + (yearsOfExperience || 2) * 18000;

    return res.json({
      success: true,
      data: {
        role: role || 'Full Stack Software Engineer',
        yearsOfExperience: yearsOfExperience || 3,
        location: location || 'United States / Remote',
        predictedRange: {
          min: baseMin,
          max: baseMax,
          currency: 'USD',
          period: 'yr'
        },
        marketDemand: 'Very High (Top 5% Growth Sector)',
        percentile: '78th Percentile'
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Analyze GitHub Profile
 * POST /github/analyze
 */
const analyzeGitHub = async (req, res, next) => {
  try {
    const { username } = req.body;
    if (!username) return res.status(400).json({ success: false, message: 'GitHub username is required.' });

    const githubData = await fetchAndAnalyzeGitHub(username);

    if (getIsConnected() && req.user) {
      await GitHubReport.create({
        userId: req.user._id,
        username,
        ...githubData
      });
    }

    return res.json({ success: true, data: githubData });
  } catch (error) {
    next(error);
  }
};

/**
 * Optimize LinkedIn Profile
 * POST /linkedin/optimize
 */
const optimizeLinkedIn = async (req, res, next) => {
  try {
    const { targetRole, skills, experience } = req.body;
    const role = targetRole || 'Software Engineer';

    const headline = `Full Stack Engineer | React & Node.js Specialist | Building Scalable SaaS Solutions`;
    const aboutSection = `Passionate Software Engineer specializing in modern JavaScript ecosystems (React, Node.js, Express, MongoDB) and cloud technologies. Proven track record of developing high-throughput web applications with seamless user experience and robust REST APIs. Always eager to solve complex technical problems and collaborate with cross-functional product teams.`;

    const reportData = {
      targetRole: role,
      headline,
      aboutSection,
      recommendedSkills: ['Full-Stack Development', 'React.js', 'Node.js', 'MongoDB', 'REST APIs', 'System Architecture', 'Git', 'Agile Methodologies'],
      experienceBullets: [
        'Spearheaded development of responsive React web applications serving 50k+ active users.',
        'Architected Node.js backend microservices with JWT authentication and MongoDB aggregation pipelines.'
      ],
      seoKeywords: ['Full Stack Developer', 'React Engineer', 'Node.js Developer', 'Software Architect', 'Frontend Specialist'],
      profileScore: 92
    };

    if (getIsConnected() && req.user) {
      await LinkedInReport.create({
        userId: req.user._id,
        ...reportData
      });
    }

    return res.json({ success: true, data: reportData });
  } catch (error) {
    next(error);
  }
};

/**
 * AI Career Coach Chatbot
 * POST /chat
 */
const chatWithCoach = async (req, res, next) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: 'Message content is required.' });
    }

    const prompt = `
You are ResumeIQ AI Career Coach. Answering candidate question:
Question: "${message}"

Respond with helpful, realistic, encouraging, and actionable career advice in short markdown format.
`;

    const aiReply = await callGemini(prompt);
    let replyText = typeof aiReply === 'string' ? aiReply : aiReply?.reply || aiReply?.content;

    if (!replyText) {
      if (message.toLowerCase().includes('google')) {
        replyText = `### Ready for Google? 🚀
To prepare for **Google** software engineering roles:
1. **Data Structures & Algorithms**: Solve 150+ Medium/Hard problems focusing on Graphs, Dynamic Programming, and Trees.
2. **System Design**: Study distributed systems, caching (Redis), load balancing, and database sharding.
3. **Behavioral (Googleyness)**: Structure responses using the STAR method highlighting leadership, ownership, and collaboration.`;
      } else if (message.toLowerCase().includes('skill')) {
        replyText = `### Recommended High-Demand Skills for 2026 💡
1. **TypeScript & React 19**: Standard for scalable frontend web applications.
2. **Node.js & Express / NestJS**: Dominant backend runtime with REST/GraphQL.
3. **Cloud & Containerization**: Docker, Kubernetes, AWS (Lambda, S3, EC2).
4. **AI Integration**: Prompt engineering and LLM orchestration with Gemini API / OpenAI SDKs.`;
      } else {
        replyText = `Great question! Focus on creating 2 standout full-stack projects with live deployment URLs. Ensure your resume highlights quantitative metrics (e.g. "improved speed by 30%") and practice technical mock interviews regularly to build confidence.`;
      }
    }

    return res.json({
      success: true,
      data: {
        reply: replyText,
        timestamp: new Date()
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateRoadmap,
  predictSalary,
  analyzeGitHub,
  optimizeLinkedIn,
  chatWithCoach
};
