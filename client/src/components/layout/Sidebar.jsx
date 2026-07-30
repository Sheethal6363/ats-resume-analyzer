import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FiGrid, 
  FiFileText, 
  FiBarChart2, 
  FiTarget, 
  FiEdit3, 
  FiMail, 
  FiCompass, 
  FiMic, 
  FiGithub, 
  FiLayers, 
  FiBriefcase,
  FiZap
} from 'react-icons/fi';

const navSections = [
  {
    title: 'Core ATS Suite',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: FiGrid },
      { name: 'My Resumes', path: '/resumes', icon: FiFileText },
      { name: 'ATS Audit', path: '/analyzer', icon: FiBarChart2 },
      { name: 'JD Matcher', path: '/job-match', icon: FiTarget },
      { name: 'Bullet Rewriter', path: '/improver', icon: FiEdit3 },
    ]
  },
  {
    title: 'Career Acceleration',
    items: [
      { name: 'Cover Letter', path: '/cover-letter', icon: FiMail },
      { name: 'AI Career Coach', path: '/career-coach', icon: FiCompass },
      { name: 'Mock Interview', path: '/mock-interview', icon: FiMic },
      { name: 'GitHub & LinkedIn', path: '/portfolio', icon: FiGithub },
    ]
  },
  {
    title: 'Job Management',
    items: [
      { name: 'Resume Builder', path: '/builder', icon: FiLayers },
      { name: 'Job Application Tracker', path: '/job-tracker', icon: FiBriefcase },
    ]
  }
];

const Sidebar = () => {
  return (
    <aside className="w-64 glass-panel border-r border-slate-800/80 min-h-[calc(100vh-60px)] p-4 hidden md:flex flex-col justify-between shrink-0">
      <div className="space-y-5">
        {navSections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            <div className="px-3 text-[10px] font-extrabold text-slate-400 tracking-wider uppercase">
              {section.title}
            </div>
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2 rounded-xl font-medium text-xs transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 font-bold'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0 text-current" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </div>

      <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-950/40 via-indigo-950/30 to-purple-950/40 border border-blue-500/20 text-center space-y-1.5">
        <div className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold bg-blue-500/20 text-blue-300 rounded-full border border-blue-500/30">
          <FiZap className="w-3 h-3" /> Gemini 2.5 Flash
        </div>
        <h4 className="text-xs font-bold text-white">99.4% Parsing Precision</h4>
        <p className="text-[10px] text-slate-400">Fortune 500 ATS Benchmark</p>
      </div>
    </aside>
  );
};

export default Sidebar;
