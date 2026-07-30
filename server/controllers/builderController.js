const Resume = require('../models/Resume');
const ResumeVersion = require('../models/ResumeVersion');
const { generatePdfBuffer } = require('../services/pdfService');
const { getIsConnected } = require('../config/db');

/**
 * Save Builder Resume
 * POST /builder/save
 */
const saveBuilderResume = async (req, res, next) => {
  try {
    const { title, template, parsedData } = req.body;

    if (!parsedData) {
      return res.status(400).json({ success: false, message: 'Resume content data is required.' });
    }

    if (getIsConnected() && req.user) {
      const resume = await Resume.create({
        userId: req.user._id,
        title: title || 'Custom ATS Resume',
        fileName: `${(title || 'resume').replace(/\s+/g, '_')}.pdf`,
        fileType: 'custom',
        parsedData,
        currentVersion: 1
      });

      return res.json({ success: true, data: resume });
    }

    return res.json({
      success: true,
      data: {
        _id: 'bld_' + Date.now(),
        title: title || 'Custom ATS Resume',
        parsedData
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Export Builder Resume PDF
 * POST /builder/export
 */
const exportBuilderPDF = async (req, res, next) => {
  try {
    const { name, title, summary, skills, experience, education, projects } = req.body;

    let content = `SUMMARY\n${summary || ''}\n\n`;
    
    if (skills && Array.isArray(skills)) {
      content += `SKILLS\n${skills.join(' • ')}\n\n`;
    }

    if (experience && Array.isArray(experience)) {
      content += `PROFESSIONAL EXPERIENCE\n`;
      experience.forEach(exp => {
        content += `${exp.title || 'Role'} | ${exp.company || 'Company'} (${exp.startDate || ''} - ${exp.endDate || ''})\n`;
        if (exp.description) content += `${exp.description}\n`;
        if (exp.bullets && Array.isArray(exp.bullets)) {
          exp.bullets.forEach(b => { content += ` • ${b}\n`; });
        }
        content += `\n`;
      });
    }

    if (education && Array.isArray(education)) {
      content += `EDUCATION\n`;
      education.forEach(edu => {
        content += `${edu.degree || 'Degree'} - ${edu.institution || 'University'} (${edu.year || ''})\n`;
      });
      content += `\n`;
    }

    if (projects && Array.isArray(projects)) {
      content += `PROJECTS\n`;
      projects.forEach(p => {
        content += `${p.name || 'Project'} | Tech: ${(p.technologies || []).join(', ')}\n${p.description || ''}\n\n`;
      });
    }

    const pdfBuffer = await generatePdfBuffer(name || 'Resume', content, {
      subtitle: title || 'Full Stack Software Engineer'
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${(name || 'Resume').replace(/\s+/g, '_')}_ATS.pdf"`);
    return res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

module.exports = { saveBuilderResume, exportBuilderPDF };
