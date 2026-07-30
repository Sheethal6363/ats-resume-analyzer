import React, { useState } from 'react';
import { useResume } from '../context/ResumeContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import ScoreMeter from '../components/common/ScoreMeter';
import { FiTarget, FiCheckCircle, FiXCircle, FiBookOpen, FiZap } from 'react-icons/fi';

const JobMatch = () => {
  const { currentResume } = useResume();
  const [jobTitle, setJobTitle] = useState('Senior Full Stack Engineer');
  const [company, setCompany] = useState('Stripe');
  const [jobDescription, setJobDescription] = useState(
    `We are looking for a Senior Full Stack Engineer proficient in React, Node.js, Express, MongoDB, TypeScript, and AWS. You will build high-availability payment APIs, design microservices, and lead frontend performance optimizations.`
  );
  const [loading, setLoading] = useState(false);
  const [matchResult, setMatchResult] = useState(null);

  const handleCompare = async (e) => {
    e.preventDefault();
    if (!jobDescription.trim()) {
      toast.error('Please enter a valid job description.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/job/match', {
        resumeId: currentResume?._id,
        jobTitle,
        company,
        jobDescription,
        parsedData: currentResume?.parsedData
      });

      if (res.data.success && res.data.data) {
        setMatchResult(res.data.data);
        toast.success('Job Description Match completed!');
      }
    } catch (err) {
      toast.error('Failed to compare Job Description');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight">Job Description Matcher & ATS Keyword Audit</h1>
        <p className="text-xs text-slate-400">Paste any target Job Description to compare tech stack coverage and missing ATS keywords</p>
      </div>

      {/* Input Form */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <form onSubmit={handleCompare} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-1">Target Job Title</label>
              <input
                type="text"
                required
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                placeholder="Senior Software Engineer"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-1">Company Target</label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                placeholder="Google / Stripe"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-1">Paste Job Description Requirements</label>
            <textarea
              rows={5}
              required
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 text-xs text-white focus:outline-none focus:border-blue-500 font-mono leading-relaxed"
              placeholder="Paste full job description requirements here..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:scale-[1.01] font-bold text-white text-sm shadow-xl shadow-purple-500/25 flex items-center justify-center gap-2 transition-all"
          >
            <FiZap className="w-4 h-4" /> {loading ? 'Matching with Gemini AI...' : 'Calculate Match % & ATS Tech Stack Coverage'}
          </button>
        </form>
      </div>

      {/* Match Results */}
      {matchResult && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col items-center justify-center text-center">
              <ScoreMeter score={matchResult.matchPercentage || 84} label="Role Match %" size={175} strokeWidth={14} />
            </div>

            <div className="md:col-span-2 glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold px-3 py-0.5 rounded-full bg-purple-500/15 text-purple-400 border border-purple-500/30 uppercase tracking-wider">
                  Target Role Compatibility
                </span>
                <h2 className="text-xl font-bold text-white mt-1">
                  {matchResult.roleFit || 'Strong Alignment with Senior Full Stack Role'}
                </h2>
                <p className="text-xs text-slate-300 mt-2">
                  Targeting {jobTitle} at {company}. Your technical skillset matches {matchResult.matchPercentage || 84}% of mandatory requirements.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-800">
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Keyword Score</div>
                  <div className="text-xl font-black text-blue-400 mt-0.5">{matchResult.keywordMatchScore || 85}%</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">ATS Compatibility</div>
                  <div className="text-xl font-black text-emerald-400 mt-0.5">{matchResult.atsCompatibilityScore || 88}%</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <FiCheckCircle className="w-5 h-5 text-emerald-400" /> Matched Technologies
              </h3>
              <div className="flex flex-wrap gap-2">
                {(matchResult.matchingSkills || ['React', 'JavaScript', 'Node.js', 'Express', 'MongoDB']).map((s, i) => (
                  <span key={i} className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
                    ✓ {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <FiXCircle className="w-5 h-5 text-rose-400" /> Missing Job Requirements
              </h3>
              <div className="flex flex-wrap gap-2">
                {(matchResult.missingSkills || ['TypeScript', 'AWS', 'Docker']).map((s, i) => (
                  <span key={i} className="px-3.5 py-1.5 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/30 text-xs font-semibold">
                    ✕ {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <FiBookOpen className="w-5 h-5 text-indigo-400" /> Targeted Learning Path & Optimization Tips
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              {(matchResult.learningSuggestions || [
                'Add TypeScript to existing React project descriptions to satisfy enterprise requirements',
                'Mention hands-on experience deploying Express services to AWS or Docker containers'
              ]).map((tip, i) => (
                <li key={i} className="p-3.5 rounded-2xl glass-card border border-slate-800 flex items-start gap-3">
                  <span className="text-indigo-400 font-extrabold shrink-0">#{i + 1}</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobMatch;
