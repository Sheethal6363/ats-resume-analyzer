import React, { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiLayers, FiDownload, FiPlus, FiTrash2, FiSave, FiEye } from 'react-icons/fi';

const ResumeBuilder = () => {
  const [template, setTemplate] = useState('Classic ATS');
  const [formData, setFormData] = useState({
    name: 'Alex Johnson',
    title: 'Senior Full Stack Software Engineer',
    email: 'alex.johnson@example.com',
    phone: '+1 (555) 234-5678',
    linkedIn: 'linkedin.com/in/alexjohnson',
    github: 'github.com/alexjohnson',
    summary: 'High-impact Software Engineer with 4+ years of experience engineering scalable microservices, responsive React web apps, and cloud APIs.',
    skills: ['JavaScript', 'TypeScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'AWS', 'Docker', 'Tailwind CSS'],
    experience: [
      {
        title: 'Full Stack Engineer',
        company: 'Tech Solutions Inc.',
        startDate: '2023',
        endDate: 'Present',
        description: 'Engineered microservices processing 100,000+ daily requests with 99.9% uptime.'
      }
    ],
    education: [
      {
        degree: 'B.S. in Computer Science',
        institution: 'University of California',
        year: '2022'
      }
    ],
    projects: [
      {
        name: 'AI ResumeIQ SaaS',
        technologies: ['React', 'Node.js', 'Gemini AI'],
        description: 'Automated platform evaluating document metrics against Fortune 500 ATS standards.'
      }
    ]
  });

  const handleExportPdf = async () => {
    try {
      const response = await api.post('/builder/export', formData, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${formData.name.replace(/\s+/g, '_')}_ATS_Resume.pdf`);
      document.body.appendChild(link);
      link.click();
      toast.success('ATS PDF Resume Downloaded!');
    } catch (err) {
      toast.error('Failed to export PDF');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Interactive ATS Resume Builder</h1>
          <p className="text-xs text-slate-400">Build 100% ATS-compliant resumes with real-time live preview and PDF export</p>
        </div>
        <div className="flex gap-2">
          <select
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 rounded-2xl px-3.5 py-2 text-xs font-bold text-white"
          >
            <option value="Classic ATS">Template: Classic Fortune 500 ATS</option>
            <option value="Modern Minimalist">Template: Modern Tech Minimalist</option>
            <option value="Executive">Template: Executive Leadership</option>
          </select>
          <button
            onClick={handleExportPdf}
            className="px-4 py-2 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-blue-500/20 hover:scale-105 transition-all"
          >
            <FiDownload className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Editor */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 max-h-[750px] overflow-y-auto pr-2">
          <h3 className="text-base font-extrabold text-white border-b border-slate-800 pb-2">Resume Data Form</h3>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider">Contact Details</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Full Name"
                className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 text-white"
              />
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Professional Title"
                className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 text-white"
              />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Email"
                className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 text-white"
              />
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Phone"
                className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 text-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider">Executive Summary</h4>
            <textarea
              rows={3}
              value={formData.summary}
              onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
            />
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider">Skills (Comma Separated)</h4>
            <input
              type="text"
              value={formData.skills.join(', ')}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value.split(',').map(s => s.trim()) })}
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider">Experience</h4>
              <button
                type="button"
                onClick={() => setFormData({
                  ...formData,
                  experience: [...formData.experience, { title: '', company: '', startDate: '', endDate: '', description: '' }]
                })}
                className="text-[11px] text-blue-400 hover:underline flex items-center gap-1 font-bold"
              >
                <FiPlus /> Add Entry
              </button>
            </div>
            {formData.experience.map((exp, i) => (
              <div key={i} className="p-3.5 rounded-2xl glass-card border border-slate-800 space-y-2 text-xs">
                <input
                  type="text"
                  value={exp.title}
                  onChange={(e) => {
                    const newExp = [...formData.experience];
                    newExp[i].title = e.target.value;
                    setFormData({ ...formData, experience: newExp });
                  }}
                  placeholder="Job Title"
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-2 text-white"
                />
                <input
                  type="text"
                  value={exp.company}
                  onChange={(e) => {
                    const newExp = [...formData.experience];
                    newExp[i].company = e.target.value;
                    setFormData({ ...formData, experience: newExp });
                  }}
                  placeholder="Company"
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-2 text-white"
                />
                <textarea
                  rows={2}
                  value={exp.description}
                  onChange={(e) => {
                    const newExp = [...formData.experience];
                    newExp[i].description = e.target.value;
                    setFormData({ ...formData, experience: newExp });
                  }}
                  placeholder="Achievements & Key Bullet Points..."
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-2 text-white"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Live Document Preview Sheet */}
        <div className="glass-panel p-8 rounded-3xl border border-slate-800 bg-slate-950 text-slate-100 max-h-[750px] overflow-y-auto space-y-4 font-sans text-xs shadow-2xl">
          <div className="border-b border-slate-800 pb-4 text-center">
            <h2 className="text-xl font-black text-white uppercase tracking-tight">{formData.name}</h2>
            <p className="text-xs text-blue-400 font-bold mt-0.5">{formData.title}</p>
            <p className="text-[11px] text-slate-400 mt-1">
              {formData.email} • {formData.phone} • {formData.linkedIn} • {formData.github}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-300 uppercase border-b border-slate-800 pb-1 mb-1.5">Executive Summary</h3>
            <p className="text-slate-300 leading-relaxed text-[11px]">{formData.summary}</p>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-300 uppercase border-b border-slate-800 pb-1 mb-1.5">Technical Skills</h3>
            <p className="text-slate-300 text-[11px]">{formData.skills.join(' • ')}</p>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-300 uppercase border-b border-slate-800 pb-1 mb-2">Professional Experience</h3>
            {formData.experience.map((exp, i) => (
              <div key={i} className="mb-3 space-y-1">
                <div className="flex justify-between font-bold text-white">
                  <span>{exp.title} | {exp.company}</span>
                  <span className="text-slate-400 font-normal">{exp.startDate} - {exp.endDate || 'Present'}</span>
                </div>
                <p className="text-slate-300 text-[11px]">{exp.description}</p>
              </div>
            ))}
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-300 uppercase border-b border-slate-800 pb-1 mb-2">Education</h3>
            {formData.education.map((edu, i) => (
              <div key={i} className="flex justify-between font-medium text-slate-200">
                <span>{edu.degree} - {edu.institution}</span>
                <span className="text-slate-400">{edu.year}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
