import React, { useState } from 'react';
import { useResume } from '../context/ResumeContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiMail, FiDownload, FiZap, FiCopy, FiCheck } from 'react-icons/fi';

const CoverLetterPage = () => {
  const { currentResume } = useResume();
  const [company, setCompany] = useState('Google');
  const [role, setRole] = useState('Senior Full Stack Developer');
  const [tone, setTone] = useState('Professional');
  const [jobDescription, setJobDescription] = useState(
    'Seeking an experienced developer to drive scalable Web Applications, design microservices, and collaborate across global engineering hubs.'
  );
  const [loading, setLoading] = useState(false);
  const [coverLetterContent, setCoverLetterContent] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!company || !role) {
      toast.error('Please specify Company and Role.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/cover-letter', {
        company,
        role,
        tone,
        jobDescription,
        resumeId: currentResume?._id,
        parsedData: currentResume?.parsedData
      });

      if (res.data.success && res.data.data) {
        setCoverLetterContent(res.data.data.content);
        toast.success('Cover letter generated!');
      }
    } catch (err) {
      toast.error('Failed to generate cover letter');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!coverLetterContent) return;
    try {
      const response = await api.post(
        '/cover-letter/export',
        { title: `Cover Letter - ${company}`, content: coverLetterContent, company, role },
        { responseType: 'blob' }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Cover_Letter_${company.replace(/\s+/g, '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      toast.success('PDF Cover Letter downloaded!');
    } catch (err) {
      toast.error('Failed to export PDF');
    }
  };

  const handleCopy = () => {
    if (!coverLetterContent) return;
    navigator.clipboard.writeText(coverLetterContent);
    setCopied(true);
    toast.success('Copied cover letter!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight">AI Cover Letter Generator & PDF Exporter</h1>
        <p className="text-xs text-slate-400">Generate targeted cover letters tailored to candidate experience, company culture, and selected tone</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Control Form */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-1">Target Company</label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                placeholder="Google"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-1">Target Role Position</label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                placeholder="Senior Full Stack Engineer"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-1">Writing Tone</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Professional">Professional (Fortune 500 / Corporate)</option>
                <option value="Friendly">Friendly (Tech Startup / Scaleup)</option>
                <option value="Executive">Executive (Staff / Engineering Leadership)</option>
                <option value="Creative">Creative (Product & Design Driven)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-1">Job Description Snippet</label>
              <textarea
                rows={4}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl p-3.5 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:scale-[1.01] font-bold text-white text-sm shadow-xl shadow-pink-500/25 flex items-center justify-center gap-2 transition-all"
            >
              <FiZap className="w-4 h-4" /> {loading ? 'Generating with Gemini AI...' : 'Generate Cover Letter'}
            </button>
          </form>
        </div>

        {/* Live Paper Document Sheet Preview */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <FiMail className="w-5 h-5 text-pink-400" /> Document Preview Sheet
            </h3>
            {coverLetterContent && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors border border-slate-700"
                >
                  {copied ? <FiCheck className="w-4 h-4 text-emerald-400" /> : <FiCopy className="w-4 h-4" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  onClick={handleDownloadPdf}
                  className="px-3.5 py-1.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-pink-500/20"
                >
                  <FiDownload className="w-4 h-4" /> Export PDF
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 min-h-[380px] bg-slate-950 rounded-2xl border border-slate-800/80 p-6 overflow-y-auto font-sans text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
            {coverLetterContent || (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 space-y-2 py-16">
                <FiMail className="w-12 h-12 text-slate-700" />
                <p className="text-sm font-semibold">Fill out the target company & role details on the left and click "Generate Cover Letter".</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoverLetterPage;
