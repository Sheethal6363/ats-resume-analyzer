const Application = require('../models/Application');
const { getIsConnected } = require('../config/db');

const memoryApplications = new Map();

// Default seed data for immediate wow-factor
const defaultApps = [
  {
    _id: 'app_1',
    company: 'Google',
    position: 'Senior Software Engineer',
    status: 'Interview',
    salary: '$185,000 / yr',
    location: 'Mountain View, CA (Hybrid)',
    appliedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    interviewDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    notes: 'Technical Interview round scheduled covering System Design & React performance.'
  },
  {
    _id: 'app_2',
    company: 'Stripe',
    position: 'Full Stack Engineer',
    status: 'Offer',
    salary: '$175,000 / yr',
    location: 'Remote',
    appliedDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    notes: 'Offer letter received! Reviewing equity package.'
  },
  {
    _id: 'app_3',
    company: 'Meta',
    position: 'Frontend Engineer',
    status: 'Applied',
    salary: '$170,000 / yr',
    location: 'Menlo Park, CA',
    appliedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    notes: 'Submitted resume optimized for React architecture.'
  },
  {
    _id: 'app_4',
    company: 'Netflix',
    position: 'UI Systems Architect',
    status: 'Wishlist',
    salary: '$200,000 / yr',
    location: 'Los Gatos, CA',
    notes: 'Preparing cover letter focused on micro-frontends.'
  }
];

/**
 * Get Applications
 * GET /applications
 */
const getApplications = async (req, res, next) => {
  try {
    if (getIsConnected() && req.user) {
      const apps = await Application.find({ userId: req.user._id }).sort({ createdAt: -1 });
      if (apps.length > 0) return res.json({ success: true, count: apps.length, data: apps });
    }

    return res.json({
      success: true,
      count: defaultApps.length,
      data: defaultApps
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create Application
 * POST /applications
 */
const createApplication = async (req, res, next) => {
  try {
    const { company, position, status, salary, location, jobUrl, notes, interviewDate } = req.body;

    if (!company || !position) {
      return res.status(400).json({ success: false, message: 'Company and Position are required.' });
    }

    if (getIsConnected() && req.user) {
      const app = await Application.create({
        userId: req.user._id,
        company,
        position,
        status: status || 'Applied',
        salary,
        location,
        jobUrl,
        notes,
        interviewDate
      });
      return res.status(201).json({ success: true, data: app });
    }

    const newApp = {
      _id: 'app_' + Date.now(),
      company,
      position,
      status: status || 'Applied',
      salary: salary || '',
      location: location || '',
      jobUrl: jobUrl || '',
      notes: notes || '',
      appliedDate: new Date(),
      interviewDate
    };
    defaultApps.unshift(newApp);

    return res.status(201).json({ success: true, data: newApp });
  } catch (error) {
    next(error);
  }
};

/**
 * Update Application Status
 * PUT /applications/:id
 */
const updateApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, notes, salary, interviewDate } = req.body;

    if (getIsConnected()) {
      const app = await Application.findByIdAndUpdate(id, { status, notes, salary, interviewDate }, { new: true });
      return res.json({ success: true, data: app });
    }

    const target = defaultApps.find(a => a._id === id);
    if (target) {
      if (status) target.status = status;
      if (notes) target.notes = notes;
      if (salary) target.salary = salary;
      if (interviewDate) target.interviewDate = interviewDate;
    }
    return res.json({ success: true, data: target || { _id: id, status } });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete Application
 * DELETE /applications/:id
 */
const deleteApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getIsConnected()) {
      await Application.findByIdAndDelete(id);
    }
    const idx = defaultApps.findIndex(a => a._id === id);
    if (idx !== -1) defaultApps.splice(idx, 1);

    return res.json({ success: true, message: 'Application removed successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication
};
