import React, { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiEdit3, FiCopy, FiCheck, FiZap, FiArrowRight } from 'react-icons/fi';

const Improver = () => {
  const [sectionName, setSectionName] = useState('Experience');
  const [targetRole, setTargetRole] = useState('Full Stack Software Engineer');
  const [currentContent, setCurrentContent] = useState(
    'Built web applications using React and Node.js. Responsible for fixing bugs, writing REST endpoints, and maintaining the database.'
  );
  const [loading, setLoading] = useState(false);
  const [improvedResult, setImprovedResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleImprove = async (e) => {
    e.preventDefault();
    if (!currentContent.trim()) {
      toast.error('Please enter content to improve.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/resume/improve', {
        sectionName,
        targetRole,
        currentContent
      });

      if (res.data.success && res.data.data) {
        setImprovedResult(res.data.data);
        toast.success('Generated ATS high-impact content!');
      }
    } catch (err) {
      toast.error('Failed to improve section content');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!improvedResult?.improvedContent) return;
    navigator.clipboard.writeText(improvedResult.improvedContent);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight">AI Resume Section & STAR Bullet Rewriter</h1>
        <p className="text-xs text-slate-400">Rewrite bullet points using high-impact STAR/CAR action verbs and quantifiable metrics</p>
      </div>

      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <form onSubmit={handleImprove} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-1">Resume Section</label>
              <select
                value={sectionName}
                onChange={(e) => setSectionName(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Experience">Professional Experience</option>
                <option value="Summary">Executive Summary / Objective</option>
                <option value="Projects">Technical Projects</option>
                <option value="Achievements">Achievements & Awards</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-1">Target Role Focus</label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                placeholder="Full Stack Engineer"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-1">Current Section Content</label>
            <textarea
              rows={4}
              value={currentContent}
              onChange={(e) => setCurrentContent(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono leading-relaxed"
              placeholder="Enter current bullet points or section text..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:scale-[1.01] font-bold text-white text-sm shadow-xl shadow-blue-500/25 flex items-center justify-center gap-2 transition-all"
          >
            <FiZap className="w-4 h-4" /> {loading ? 'Rewriting with Gemini AI...' : 'Generate STAR/CAR High-Impact ATS Content'}
          </button>
        </form>
      </div>

      {/* Side by Side Diff Display */}
      {improvedResult && (
        <div className="space-y-4">
          <h3 className="text-base font-extrabold text-white">Before vs After Comparison</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Before */}
            <div className="glass-panel p-6 rounded-3xl border border-rose-500/30 bg-rose-950/10 space-y-3">
              <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold uppercase tracking-wider">
                Before (Original Phrasing)
              </span>
              <p className="text-xs text-slate-300 font-mono leading-relaxed bg-slate-900/90 p-4 rounded-2xl border border-slate-800">
                "{improvedResult.originalContent}"
              </p>
            </div>

            {/* After */}
            <div className="glass-panel p-6 rounded-3xl border border-emerald-500/30 bg-emerald-950/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                  After (AI Optimized)
                </span>
                <button
                  onClick={copyToClipboard}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5 transition-colors border border-emerald-500/30"
                >
                  {copied ? <FiCheck className="w-4 h-4" /> : <FiCopy className="w-4 h-4" />}
                  {copied ? 'Copied!' : 'Copy Text'}
                </button>
              </div>
              <p className="text-xs text-emerald-200 font-mono leading-relaxed bg-slate-900/90 p-4 rounded-2xl border border-emerald-500/20">
                "{improvedResult.improvedContent}"
              </p>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Applied STAR/CAR Enhancements</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(improvedResult.keyChanges || [
                'Added quantifiable metrics (35% increase)',
                'Replaced passive verbs with Spearheaded & Architected',
                'Optimized keyword density for Full Stack Engineer roles'
              ]).map((change, i) => (
                <div key={i} className="p-3.5 rounded-2xl glass-card border border-slate-800 text-xs text-slate-300 flex items-center gap-2.5">
                  <FiZap className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{change}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Improver;
