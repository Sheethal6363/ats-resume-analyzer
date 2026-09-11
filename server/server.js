const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');
const { apiLimiter } = require('./middleware/rateLimiter');

// Load environment variables
dotenv.config();

// Initialize Express App
const app = express();

// Connect Database
connectDB();

// Middleware
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Apply Rate Limiting to API endpoints
app.use('/api/', apiLimiter);

// API Routes Mounting (support both singular and plural)
app.use('/auth', require('./routes/authRoutes'));
app.use('/resume', require('./routes/resumeRoutes'));
app.use('/resumes', require('./routes/resumeRoutes'));
app.use('/resume/analyze', require('./routes/analysisRoutes'));
app.use('/job/match', require('./routes/matchRoutes'));
app.use('/resume/improve', require('./routes/improveRoutes'));
app.use('/cover-letter', require('./routes/coverLetterRoutes'));
app.use('/career', require('./routes/careerRoutes'));
app.use('/interview', require('./routes/interviewRoutes'));
app.use('/builder', require('./routes/builderRoutes'));
app.use('/applications', require('./routes/trackerRoutes'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    app: 'ResumeIQ AI Backend',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`[ResumeIQ AI Server] Running on port ${PORT} (http://localhost:${PORT})`);
  });
}

module.exports = app;

