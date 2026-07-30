import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ScoreMeter from '../components/common/ScoreMeter';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { 
  FiUpload, 
  FiTarget, 
  FiEdit3, 
  FiMic, 
  FiMail, 
  FiTrendingUp, 
  FiCheckCircle, 
  FiZap,
  FiArrowRight,
  FiAward,
  FiBriefcase,
  FiCompass,
  FiLayers
} from 'react-icons/fi';

const atsTrendData = [
  { version: 'v1.0 (Raw)', score: 62 },
  { version: 'v1.1 (Keywords)', score: 74 },
  { version: 'v1.2 (Formatting)', score: 81 },
  { version: 'v1.3 (AI Rewrite)', score: 88 },
  { version: 'v1.4 (JD Match)', score: 94 },
];

const skillDistData = [
  { subject: 'Frontend', score: 92 },
  { subject: 'Backend', score: 88 },
  { subject: 'Database', score: 82 },
  { subject: 'DevOps', score: 65 },
  { subject: 'Testing', score: 70 },
  { subject: 'System Design', score: 78 },
];

const keywordDensityData = [
  { keyword: 'React.js', count: 8, fill: '#3b82f6' },
  { keyword: 'Node.js', count: 6, fill: '#8b5cf6' },
  { keyword: 'REST API', count: 5, fill: '#ec4899' },
  { keyword: 'MongoDB', count: 4, fill: '#10b981' },
  { keyword: 'TypeScript', count: 3, fill: '#f59e0b' },
];

const toolkitCards = [
  {
    title: 'ATS Audit Engine',
    desc: '6-metric line-by-line ATS diagnosis',
    icon: FiTrendingUp,
    path: '/analyzer',
    color: 'from-blue-600 to-indigo-600',
    iconColor: 'text-blue-400',
    badge: 'Core Audit'
  },
  {
    title: 'Job Description Matcher',
    desc: 'Compare resume vs target job descriptions',
    icon: FiTarget,
    path: '/job-match',
    color: 'from-purple-600 to-pink-600',
    iconColor: 'text-purple-400',
    badge: 'Match %'
  },
  {
    title: 'STAR Bullet Rewriter',
    desc: 'Rewrite bullet points with action verbs',
    icon: FiEdit3,
    path: '/improver',
    color: 'from-indigo-600 to-cyan-600',
    iconColor: 'text-indigo-400',
    badge: 'AI Diff'
  },
  {
    title: 'AI Mock Interviewer',
    desc: 'Simulate HR & Technical question rounds',
    icon: FiMic,
    path: '/mock-interview',
    color: 'from-emerald-600 to-teal-600',
    iconColor: 'text-emerald-400',
    badge: 'Simulator'
  },
  {
    title: 'Cover Letter Writer',
    desc: 'Generate multi-tone targeted cover letters',
    icon: FiMail,
    path: '/cover-letter',
    color: 'from-pink-600 to-rose-600',
    iconColor: 'text-pink-400',
    badge: 'PDF Export'
  },
  {
    title: 'AI Career Coach',
    desc: 'Readiness scores & 24/7 AI Chatbot',
    icon: FiCompass,
    path: '/career-coach',
    color: 'from-amber-600 to-orange-600',
    iconColor: 'text-amber-400',
    badge: 'Advisory'
  },
  {
    title: 'Portfolio & LinkedIn',
    desc: 'Audit GitHub repos & LinkedIn profile',
    icon: FiAward,
    path: '/portfolio',
    color: 'from-cyan-600 to-blue-600',
    iconColor: 'text-cyan-400',
    badge: 'SEO Rank'
  },
  {
    title: 'ATS Resume Builder',
    desc: 'WYSIWYG editor & instant PDF exporter',
    icon: FiLayers,
    path: '/builder',
    color: 'from-violet-600 to-purple-600',
    iconColor: 'text-violet-400',
    badge: 'Builder'
  },
];

const Dashboard = () => {
  return (
    <div className="space-y-6 pb-12 bg-mesh-gradient">
      {/* Hero Banner with Mesh Glow */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800/80 bg-gradient-to-r from-blue-950/60 via-indigo-950/40 to-purple-950/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2 z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 text-xs font-bold uppercase tracking-wider">
            <FiZap className="w-3.5 h-3.5 text-blue-400" /> Active Engine • Gemini 2.5 Flash SDK
          </span>
          <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
            Welcome Back, <span className="text-gradient">Alex</span> 👋
          </h1>
          <p className="text-xs md:text-sm text-slate-300 max-w-xl leading-relaxed">
            Your current resume achieves an <strong className="text-emerald-400 font-bold">88% ATS Score</strong>. Target candidate readiness is in the top 5% for Senior Full Stack roles.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 z-10">
          <Link
            to="/resumes"
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-xl shadow-blue-500/25 flex items-center gap-2 transition-all hover:scale-105"
          >
            <FiUpload className="w-4 h-4" /> Upload Resume
          </Link>
          <Link
            to="/job-match"
            className="px-5 py-3 rounded-2xl glass-card border border-slate-700/80 hover:bg-slate-800/80 text-slate-200 font-bold text-xs flex items-center gap-2 transition-all hover:scale-105"
          >
            <FiTarget className="w-4 h-4 text-purple-400" /> Match Job Description
          </Link>
        </div>
      </div>

      {/* Top Gauges & Key Performance Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel p-4 rounded-3xl border border-slate-800 flex flex-col items-center justify-center text-center">
          <ScoreMeter score={88} label="Fortune 500 ATS Rank" size={155} strokeWidth={13} />
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Resume Health</span>
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400"><FiCheckCircle className="w-4 h-4" /></span>
          </div>
          <div>
            <div className="text-3xl font-black text-white tracking-tight">92%</div>
            <p className="text-[11px] text-slate-400 mt-1">0 Syntax or formatting errors</p>
          </div>
          <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full" style={{ width: '92%' }}></div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Interview Readiness</span>
            <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400"><FiMic className="w-4 h-4" /></span>
          </div>
          <div>
            <div className="text-3xl font-black text-white tracking-tight">85%</div>
            <p className="text-[11px] text-slate-400 mt-1">Ready for Google & Stripe tech screens</p>
          </div>
          <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full" style={{ width: '85%' }}></div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Profile Completion</span>
            <span className="p-2 rounded-xl bg-purple-500/10 text-purple-400"><FiTrendingUp className="w-4 h-4" /></span>
          </div>
          <div>
            <div className="text-3xl font-black text-white tracking-tight">95%</div>
            <p className="text-[11px] text-slate-400 mt-1">GitHub & LinkedIn profiles verified</p>
          </div>
          <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full" style={{ width: '95%' }}></div>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ATS Score Improvement Gradient Area Chart */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-white">ATS Optimization Growth</h3>
              <p className="text-xs text-slate-400">Score progress across resume versions</p>
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">+32% Improvement</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={atsTrendData}>
                <defs>
                  <linearGradient id="areaGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="version" stroke="#64748b" fontSize={10} />
                <YAxis domain={[50, 100]} stroke="#64748b" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '14px', color: '#fff', fontSize: '12px' }} />
                <Area type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#areaGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skill Competency Radar Spider Chart */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-white">Skill Competency Radar</h3>
              <p className="text-xs text-slate-400">Parsed technical proficiency matrix</p>
            </div>
            <span className="text-xs font-bold text-purple-400 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full">Full Stack</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={skillDistData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={10} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                <Radar name="Skills" dataKey="score" stroke="#a855f7" fill="#a855f7" fillOpacity={0.4} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Toolkit Grid */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest px-1">AI Career Toolkit</h3>
          <span className="text-[11px] text-blue-400 font-semibold">8 AI Modules Active</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {toolkitCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <Link
                key={idx}
                to={card.path}
                className="glass-card p-5 rounded-2xl border border-slate-800 hover:border-blue-500/40 flex flex-col justify-between space-y-3 group"
              >
                <div className="flex items-center justify-between">
                  <div className={`h-10 w-10 rounded-xl bg-slate-900 ${card.iconColor} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-slate-900 text-slate-300 border border-slate-800">
                    {card.badge}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-white group-hover:text-blue-400 transition-colors">{card.title}</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">{card.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
