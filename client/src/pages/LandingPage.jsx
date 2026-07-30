import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ScoreMeter from '../components/common/ScoreMeter';
import { 
  FiZap, 
  FiCheckCircle, 
  FiShield, 
  FiBarChart2, 
  FiAward, 
  FiArrowRight,
  FiTarget,
  FiEdit3,
  FiMic,
  FiFileText
} from 'react-icons/fi';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-blue-600 bg-mesh-gradient overflow-hidden">
      {/* Elevated Glassmorphic Navbar */}
      <nav className="glass-panel border-b border-slate-800/80 px-8 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
            <FiZap className="w-5 h-5 animate-pulse text-white" />
          </div>
          <span className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            Resume<span className="text-gradient">IQ</span> AI
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 font-bold uppercase tracking-wider">
              AI 2.5 Flash
            </span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link to="/login" className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white transition-colors">
            Sign In
          </Link>
          <Link
            to="/dashboard"
            className="px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:scale-105 rounded-xl shadow-xl shadow-blue-500/25 transition-all"
          >
            Launch Dashboard
          </Link>
        </div>
      </nav>

      {/* Futuristic Hero Section */}
      <main className="container mx-auto px-6 py-16 flex-1 flex flex-col items-center text-center relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-4xl space-y-6 z-10"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 text-xs font-extrabold uppercase tracking-widest shadow-lg shadow-blue-500/10">
            <FiZap className="w-4 h-4 text-blue-400" /> Powered by Google Gemini 2.5 Flash SDK
          </div>

          <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white leading-none">
            Pass Fortune 500 ATS Filters with <br className="hidden md:block" />
            <span className="text-gradient">AI Precision & 6-Metric Scoring</span>
          </h1>

          <p className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed font-medium">
            ResumeIQ AI parses, scores, and rewrites your resume using Fortune 500 HR recruiter algorithms. Match Job Descriptions, practice technical mock interviews, and land top developer offers.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              to="/dashboard"
              className="px-8 py-4 text-sm font-extrabold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:scale-105 rounded-2xl shadow-2xl shadow-blue-500/30 flex items-center gap-2.5 transition-all duration-300"
            >
              Analyze Your Resume Free <FiArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/login"
              className="px-8 py-4 text-sm font-extrabold text-slate-200 hover:text-white glass-card rounded-2xl border border-slate-700/80 hover:bg-slate-800/80 transition-all hover:scale-105"
            >
              Sign In Demo Account
            </Link>
          </div>
        </motion.div>

        {/* Live Interactive Score Gauge Showcase */}
        <div className="mt-16 w-full max-w-5xl glass-panel p-8 rounded-3xl border border-slate-800 shadow-2xl relative grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-800/80 pb-6 md:pb-0 pr-0 md:pr-6">
            <ScoreMeter score={94} label="Fortune 500 Rank" size={180} strokeWidth={15} />
            <p className="text-xs text-emerald-400 font-bold mt-2">Top 2% Recruiter Match</p>
          </div>

          <div className="md:col-span-2 text-left space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider">
                Recruiter Diagnostic Output
              </span>
              <span className="text-xs text-slate-400 font-semibold">Senior Full Stack Software Engineer</span>
            </div>

            <h3 className="text-lg font-bold text-white">
              "Strong Candidate — 94% ATS Compliance for Google, Stripe & Meta Tech Screens"
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Grammar</div>
                <div className="text-base font-black text-emerald-400 mt-0.5">98%</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Formatting</div>
                <div className="text-base font-black text-blue-400 mt-0.5">92%</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Keywords</div>
                <div className="text-base font-black text-purple-400 mt-0.5">95%</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Tone</div>
                <div className="text-base font-black text-indigo-400 mt-0.5">96%</div>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl w-full mt-16">
          <div className="glass-card p-6 rounded-3xl border border-slate-800 text-left space-y-3 hover:border-blue-500/40 transition-all">
            <div className="h-12 w-12 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
              <FiBarChart2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-extrabold text-white">6-Metric ATS Audit</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Evaluates Grammar, Readability, Keyword Density, Formatting, and Professionalism.
            </p>
          </div>

          <div className="glass-card p-6 rounded-3xl border border-slate-800 text-left space-y-3 hover:border-purple-500/40 transition-all">
            <div className="h-12 w-12 rounded-2xl bg-purple-500/15 text-purple-400 flex items-center justify-center">
              <FiTarget className="w-6 h-6" />
            </div>
            <h3 className="text-base font-extrabold text-white">Job Description Matcher</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Paste target JDs to extract missing technologies, keyword gaps, and match %.
            </p>
          </div>

          <div className="glass-card p-6 rounded-3xl border border-slate-800 text-left space-y-3 hover:border-indigo-500/40 transition-all">
            <div className="h-12 w-12 rounded-2xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
              <FiEdit3 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-extrabold text-white">STAR Bullet Rewriter</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Transform passive experience lines into STAR metrics with high-impact action verbs.
            </p>
          </div>

          <div className="glass-card p-6 rounded-3xl border border-slate-800 text-left space-y-3 hover:border-emerald-500/40 transition-all">
            <div className="h-12 w-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <FiMic className="w-6 h-6" />
            </div>
            <h3 className="text-base font-extrabold text-white">AI Mock Interviewer</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Practice HR, Technical, and Behavioral questions tailored to your exact tech stack.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        © 2026 ResumeIQ AI Platform. Built with Google Gemini 2.5 Flash SDK.
      </footer>
    </div>
  );
};

export default LandingPage;
