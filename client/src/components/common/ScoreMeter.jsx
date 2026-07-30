import React from 'react';
import { motion } from 'framer-motion';

const ScoreMeter = ({ score = 0, label = 'ATS Score', size = 160, strokeWidth = 14 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let gradientId = `grad_${label.replace(/\s+/g, '_')}_${size}`;
  let stopColor1 = '#3b82f6';
  let stopColor2 = '#a855f7';
  let badge = 'Good Match';
  let badgeBg = 'bg-blue-500/10 text-blue-400 border-blue-500/20';

  if (score >= 85) {
    stopColor1 = '#10b981';
    stopColor2 = '#34d399';
    badge = 'Excellent (Top 5%)';
    badgeBg = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
  } else if (score >= 70) {
    stopColor1 = '#3b82f6';
    stopColor2 = '#60a5fa';
    badge = 'Strong ATS Match';
    badgeBg = 'bg-blue-500/15 text-blue-400 border-blue-500/30';
  } else if (score >= 50) {
    stopColor1 = '#f59e0b';
    stopColor2 = '#fbbf24';
    badge = 'Needs Optimization';
    badgeBg = 'bg-amber-500/15 text-amber-400 border-amber-500/30';
  } else {
    stopColor1 = '#ef4444';
    stopColor2 = '#f87171';
    badge = 'Low ATS Rank';
    badgeBg = 'bg-rose-500/15 text-rose-400 border-rose-500/30';
  }

  return (
    <div className="flex flex-col items-center justify-center p-3">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={stopColor1} />
              <stop offset="100%" stopColor={stopColor2} />
            </linearGradient>
            <filter id={`glow_${gradientId}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Background circle track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(255, 255, 255, 0.06)"
            strokeWidth={strokeWidth}
            fill="transparent"
          />

          {/* Animated SVG score ring with glow */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            strokeLinecap="round"
            fill="transparent"
            filter={`url(#glow_${gradientId})`}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <motion.span
            className="text-4xl font-black text-white tracking-tight drop-shadow-md"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            {score}
          </motion.span>
          <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mt-0.5">{label}</span>
        </div>
      </div>

      <div className={`mt-3 px-3.5 py-1 text-xs font-extrabold rounded-full border shadow-sm ${badgeBg}`}>
        {badge}
      </div>
    </div>
  );
};

export default ScoreMeter;
