import React, { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import ScoreMeter from '../components/common/ScoreMeter';
import { FiGithub, FiLinkedin, FiZap, FiCopy, FiCheck } from 'react-icons/fi';

const PortfolioAnalyzer = () => {
  const [githubUsername, setGithubUsername] = useState('octocat');
  const [loadingGithub, setLoadingGithub] = useState(false);
  const [githubData, setGithubData] = useState(null);

  const [targetRole, setTargetRole] = useState('Full Stack Engineer');
  const [loadingLinkedin, setLoadingLinkedin] = useState(false);
  const [linkedinData, setLinkedinData] = useState(null);

  const [copiedHeadline, setCopiedHeadline] = useState(false);
  const [copiedAbout, setCopiedAbout] = useState(false);

  const handleAuditGithub = async (e) => {
    e.preventDefault();
    if (!githubUsername.trim()) return;

    setLoadingGithub(true);
    try {
      const res = await api.post('/career/github/analyze', { username: githubUsername });
      if (res.data.success && res.data.data) {
        setGithubData(res.data.data);
        toast.success('GitHub Profile Audit complete!');
      }
    } catch (err) {
      toast.error('GitHub audit failed');
    } finally {
      setLoadingGithub(false);
    }
  };

  const handleOptimizeLinkedin = async (e) => {
    e.preventDefault();
    setLoadingLinkedin(true);
    try {
      const res = await api.post('/career/linkedin/optimize', { targetRole });
      if (res.data.success && res.data.data) {
        setLinkedinData(res.data.data);
        toast.success('LinkedIn profile optimized!');
      }
    } catch (err) {
      toast.error('LinkedIn optimization failed');
    } finally {
      setLoadingLinkedin(false);
    }
  };

  const copyText = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === 'headline') {
      setCopiedHeadline(true);
      setTimeout(() => setCopiedHeadline(false), 2000);
    } else {
      setCopiedAbout(true);
      setTimeout(() => setCopiedAbout(false), 2000);
    }
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight">GitHub & LinkedIn Portfolio Optimizer</h1>
        <p className="text-xs text-slate-400">Audit repository quality, project diversity, and craft recruiter-optimized LinkedIn profiles</p>
      </div>

      {/* GitHub Auditor Section */}
      <div className="space-y-4">
        <h2 className="text-base font-extrabold text-white flex items-center gap-2">
          <FiGithub className="w-5 h-5 text-purple-400" /> GitHub Repository & Code Quality Audit
        </h2>

        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <form onSubmit={handleAuditGithub} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={githubUsername}
              onChange={(e) => setGithubUsername(e.target.value)}
              className="flex-1 bg-slate-900/90 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500 font-mono"
              placeholder="Enter GitHub Username (e.g. torvalds)"
            />
            <button
              type="submit"
              disabled={loadingGithub}
              className="px-6 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm shadow-xl shadow-purple-500/20 flex items-center justify-center gap-2 transition-all hover:scale-105"
            >
              <FiZap className="w-4 h-4" /> {loadingGithub ? 'Auditing...' : 'Audit GitHub Profile'}
            </button>
          </form>

          {githubData && (
            <div className="space-y-6 pt-4 border-t border-slate-800">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex flex-col items-center justify-center">
                  <ScoreMeter score={githubData.overallGithubScore} label="GitHub Score" size={160} strokeWidth={13} />
                </div>

                <div className="md:col-span-2 space-y-3">
                  <div className="flex items-center gap-3">
                    <img src={githubData.avatarUrl} alt="Avatar" className="w-12 h-12 rounded-2xl border border-slate-700" />
                    <div>
                      <h3 className="text-lg font-bold text-white">@{githubData.username}</h3>
                      <p className="text-xs text-slate-400">{githubData.publicReposCount} Public Repositories • {githubData.followersCount} Followers</p>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-slate-400">Top Languages:</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {githubData.topLanguages.map((lang, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-xl bg-purple-500/15 text-purple-300 border border-purple-500/25 text-xs font-mono">
                          {lang}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs space-y-1">
                    <span className="font-bold text-amber-400">Improvement Suggestions:</span>
                    {githubData.suggestions.map((s, i) => (
                      <p key={i} className="text-slate-300">• {s}</p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* LinkedIn Profile Optimizer Section */}
      <div className="space-y-4">
        <h2 className="text-base font-extrabold text-white flex items-center gap-2">
          <FiLinkedin className="w-5 h-5 text-blue-400" /> LinkedIn Profile & SEO Keyword Generator
        </h2>

        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <form onSubmit={handleOptimizeLinkedIn} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="flex-1 bg-slate-900/90 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              placeholder="Target Role (e.g. Senior Full Stack Engineer)"
            />
            <button
              type="submit"
              disabled={loadingLinkedin}
              className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-xl shadow-blue-500/20 flex items-center justify-center gap-2 transition-all hover:scale-105"
            >
              <FiZap className="w-4 h-4" /> {loadingLinkedin ? 'Optimizing...' : 'Generate LinkedIn Profile'}
            </button>
          </form>

          {linkedinData && (
            <div className="space-y-4 pt-4 border-t border-slate-800 text-xs">
              <div className="p-4 rounded-2xl glass-card border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-blue-400 uppercase tracking-wider text-[10px]">Recommended LinkedIn Headline</span>
                  <button
                    onClick={() => copyText(linkedinData.headline, 'headline')}
                    className="px-3 py-1 rounded-xl bg-blue-500/20 text-blue-300 font-bold flex items-center gap-1 border border-blue-500/30"
                  >
                    {copiedHeadline ? <FiCheck /> : <FiCopy />} {copiedHeadline ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <p className="text-white font-bold text-sm">{linkedinData.headline}</p>
              </div>

              <div className="p-4 rounded-2xl glass-card border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-purple-400 uppercase tracking-wider text-[10px]">Recruiter About / Summary Section</span>
                  <button
                    onClick={() => copyText(linkedinData.aboutSection, 'about')}
                    className="px-3 py-1 rounded-xl bg-purple-500/20 text-purple-300 font-bold flex items-center gap-1 border border-purple-500/30"
                  >
                    {copiedAbout ? <FiCheck /> : <FiCopy />} {copiedAbout ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <p className="text-slate-200 leading-relaxed">{linkedinData.aboutSection}</p>
              </div>

              <div>
                <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Search SEO Keywords:</span>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {linkedinData.seoKeywords.map((kw, i) => (
                    <span key={i} className="px-3 py-1 rounded-xl bg-blue-500/15 text-blue-300 border border-blue-500/25 font-semibold">
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PortfolioAnalyzer;
