import React, { useState, useEffect, useRef } from 'react';
import { useResume } from '../context/ResumeContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import ScoreMeter from '../components/common/ScoreMeter';
import { 
  FiCheckCircle, 
  FiAlertCircle, 
  FiZap, 
  FiAward,
  FiFileText,
  FiEdit3,
  FiKey,
  FiUploadCloud,
  FiFilePlus,
  FiX
} from 'react-icons/fi';

const Analyzer = () => {
  const { currentResume, setCurrentResume, fetchResumes } = useResume();
  const [activeTab, setActiveTab] = useState('upload'); // 'upload', 'active', 'paste'
  const [selectedFile, setSelectedFile] = useState(null);
  const [manualText, setManualText] = useState('');
  const [userApiKey, setUserApiKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size exceeds 5 MB limit');
        return;
      }
      setSelectedFile(file);
    }
  };

  const runAnalysis = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      let payload = {
        apiKey: userApiKey.trim() || undefined
      };

      // If user selected a new file in upload tab
      if (activeTab === 'upload' && selectedFile) {
        const formData = new FormData();
        formData.append('resume', selectedFile);
        const uploadRes = await api.post('/resume/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (uploadRes.data.success && uploadRes.data.data) {
          fetchResumes();
          setCurrentResume(uploadRes.data.data);
          payload.resumeId = uploadRes.data.data._id;
          payload.parsedData = uploadRes.data.data.parsedData;
          payload.rawText = uploadRes.data.data.rawText;
        }
      } else if (activeTab === 'paste' && manualText.trim()) {
        payload.rawText = manualText;
      } else if (currentResume) {
        payload.resumeId = currentResume._id;
        payload.parsedData = currentResume.parsedData;
        payload.rawText = currentResume.rawText;
      }

      const res = await api.post('/resume/analyze', payload);
      if (res.data.success && res.data.data) {
        setAnalysisData(res.data.data);
        toast.success('Resume ATS Audit completed successfully!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to run AI analysis');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentResume && !analysisData) {
      runAnalysis();
    }
  }, [currentResume]);

  const scores = analysisData?.scores || {
    atsScore: 88,
    grammarScore: 94,
    formattingScore: 86,
    readabilityScore: 90,
    keywordScore: 84,
    professionalismScore: 92
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">AI ATS Resume Diagnostic Suite</h1>
          <p className="text-xs text-slate-400">Fortune 500 ATS Benchmark & HR Recruiter Diagnostic Engine</p>
        </div>
      </div>

      {/* Input Selection Tabs & File/Submit Controls */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'upload'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'glass-card text-slate-400 hover:text-white'
              }`}
            >
              <FiUploadCloud className="w-4 h-4" /> Upload Document (.pdf, .docx)
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('active')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'active'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'glass-card text-slate-400 hover:text-white'
              }`}
            >
              <FiFileText className="w-4 h-4" /> Active ({currentResume?.title || 'Selected'})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('paste')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'paste'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'glass-card text-slate-400 hover:text-white'
              }`}
            >
              <FiEdit3 className="w-4 h-4" /> Paste Text
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <FiKey className="text-amber-400" />
            <input
              type="password"
              value={userApiKey}
              onChange={(e) => setUserApiKey(e.target.value)}
              placeholder="Optional: Gemini API Key"
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 w-48"
            />
          </div>
        </div>

        {/* Form controls depending on selected tab */}
        <form onSubmit={runAnalysis} className="space-y-4">
          {activeTab === 'upload' && (
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-5 py-3 rounded-2xl glass-card border border-slate-700/80 hover:border-blue-500 text-slate-200 hover:text-white text-xs font-bold flex items-center gap-2 transition-all hover:scale-105"
              >
                <FiFilePlus className="w-4 h-4 text-blue-400" /> Choose Resume File
              </button>

              {selectedFile ? (
                <div className="flex-1 px-4 py-2.5 rounded-2xl bg-blue-950/40 border border-blue-500/40 flex items-center justify-between text-xs text-blue-200">
                  <span className="font-semibold truncate">📄 {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                  <button
                    type="button"
                    onClick={() => { setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                    className="text-slate-400 hover:text-rose-400 ml-2"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <span className="text-xs text-slate-400 italic flex-1">
                  {currentResume ? `Current active resume: ${currentResume.title}` : 'Select a PDF, DOCX, or TXT file to analyze'}
                </span>
              )}
            </div>
          )}

          {activeTab === 'paste' && (
            <div className="space-y-2">
              <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider">Paste Resume Content</label>
              <textarea
                rows={5}
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder="Paste full text of any resume here..."
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 text-xs text-white focus:outline-none focus:border-blue-500 font-mono leading-relaxed"
              />
            </div>
          )}

          {activeTab === 'active' && (
            <div className="p-3 rounded-2xl bg-blue-950/30 border border-blue-500/20 text-xs text-blue-300 flex items-center justify-between">
              <span>Ready to analyze active resume: <strong>{currentResume?.title || 'No active resume selected'}</strong></span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 font-extrabold text-white text-xs shadow-xl shadow-blue-500/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
          >
            <FiZap className="w-4 h-4 animate-pulse" /> {loading ? 'Analyzing with Gemini AI...' : 'Submit & Run AI Resume Audit'}
          </button>
        </form>
      </div>

      {/* Main Score Summary Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col items-center justify-center text-center">
          <ScoreMeter score={scores.atsScore} label="Overall ATS Rank" size={175} strokeWidth={14} />
        </div>

        <div className="md:col-span-2 glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold px-3 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider">
                Recruiter Verdict
              </span>
              <span className="text-xs text-slate-400">{analysisData?.careerLevel || 'Mid-Senior Level'}</span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1">
              {analysisData?.finalVerdict || 'Strong Candidate - High Likelihood of ATS Screen Pass'}
            </h2>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              {analysisData?.summary || 'Your resume demonstrates high technical competence. Optimizing for missing keywords will push your rank into the top tier.'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t border-slate-800 text-center">
            <div className="p-2.5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="text-[10px] font-bold text-slate-400 uppercase">Grammar</div>
              <div className="text-base font-black text-emerald-400 mt-0.5">{scores.grammarScore}%</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="text-[10px] font-bold text-slate-400 uppercase">Formatting</div>
              <div className="text-base font-black text-blue-400 mt-0.5">{scores.formattingScore}%</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="text-[10px] font-bold text-slate-400 uppercase">Readability</div>
              <div className="text-base font-black text-purple-400 mt-0.5">{scores.readabilityScore}%</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="text-[10px] font-bold text-slate-400 uppercase">Keywords</div>
              <div className="text-base font-black text-amber-400 mt-0.5">{scores.keywordScore}%</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="text-[10px] font-bold text-slate-400 uppercase">Tone</div>
              <div className="text-base font-black text-indigo-400 mt-0.5">{scores.professionalismScore}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Strengths & Weaknesses Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <FiCheckCircle className="w-5 h-5 text-emerald-400" /> Key Strengths Found in Resume Text
          </h3>
          <ul className="space-y-2.5 text-xs text-slate-300">
            {(analysisData?.strengths || [
              'Quantifiable STAR metrics present in experience section',
              'Strong relevance for target developer job requirements'
            ]).map((s, i) => (
              <li key={i} className="flex items-start gap-2.5 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                <FiCheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <FiAlertCircle className="w-5 h-5 text-amber-400" /> Key Optimization Areas
          </h3>
          <ul className="space-y-2.5 text-xs text-slate-300">
            {(analysisData?.weaknesses || [
              'Lacks cloud deployment keywords (AWS, Docker, CI/CD)',
              'Project descriptions can include user traffic adoption metrics'
            ]).map((w, i) => (
              <li key={i} className="flex items-start gap-2.5 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                <FiAlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Missing Skills & Recommended Action Verbs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
          <h3 className="text-base font-extrabold text-white">Missing Critical Keywords</h3>
          <div className="flex flex-wrap gap-2">
            {(analysisData?.missingSkills || ['TypeScript', 'Docker', 'GraphQL', 'AWS', 'Jest']).map((skill, i) => (
              <span key={i} className="px-3.5 py-1.5 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/30 text-xs font-bold">
                + {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
          <h3 className="text-base font-extrabold text-white">High-Impact Action Verbs</h3>
          <div className="flex flex-wrap gap-2">
            {(analysisData?.actionVerbSuggestions || ['Architected', 'Spearheaded', 'Optimized', 'Automated', 'Delivered']).map((verb, i) => (
              <span key={i} className="px-3.5 py-1.5 rounded-xl bg-blue-500/15 text-blue-300 border border-blue-500/30 text-xs font-bold">
                {verb}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Line-by-Line Grammar & Phrasing Diff */}
      {analysisData?.grammarCorrections && analysisData.grammarCorrections.length > 0 && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-base font-extrabold text-white">Grammar & Phrasing Diagnostics</h3>
          <div className="space-y-3">
            {analysisData.grammarCorrections.map((item, i) => (
              <div key={i} className="p-4 rounded-2xl glass-card border border-slate-800 text-xs space-y-2">
                <div className="text-rose-400 font-mono bg-rose-950/30 p-3 rounded-xl border border-rose-500/20">
                  <span className="font-bold uppercase tracking-wider text-[10px] text-rose-300 block mb-0.5">Original Sentence from Text</span>
                  "{item.original}"
                </div>
                <div className="text-emerald-400 font-mono bg-emerald-950/30 p-3 rounded-xl border border-emerald-500/20">
                  <span className="font-bold uppercase tracking-wider text-[10px] text-emerald-300 block mb-0.5">AI Recommended Rewrite</span>
                  "{item.correction}"
                </div>
                <p className="text-[11px] text-slate-400 italic">Reason: {item.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Analyzer;
