import React, { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import ScoreMeter from '../components/common/ScoreMeter';
import { FiCompass, FiSend, FiDollarSign, FiZap, FiBookOpen } from 'react-icons/fi';

const CareerCoach = () => {
  const [targetCompany, setTargetCompany] = useState('Google');
  const [targetRole, setTargetRole] = useState('Full Stack Engineer');
  const [loading, setLoading] = useState(false);
  const [roadmapData, setRoadmapData] = useState(null);

  // Chat state
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      content: 'Hello! I am your AI Career Coach powered by Gemini 2.5 Flash SDK. Ask me anything like "Am I ready for Google?", "What skills should I learn next?", or "What projects will boost my resume rank?"',
      timestamp: new Date()
    }
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const fetchRoadmap = async () => {
    setLoading(true);
    try {
      const res = await api.post('/career/roadmap', {
        targetRole,
        targetCompany
      });
      if (res.data.success && res.data.data) {
        setRoadmapData(res.data.data);
        toast.success(`Evaluated ${targetCompany} Readiness!`);
      }
    } catch (err) {
      toast.error('Failed to generate career roadmap');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const userText = inputMsg;
    setInputMsg('');
    setMessages(prev => [...prev, { sender: 'user', content: userText, timestamp: new Date() }]);

    setChatLoading(true);
    try {
      const res = await api.post('/career/chat', { message: userText });
      if (res.data.success && res.data.data) {
        setMessages(prev => [...prev, { sender: 'ai', content: res.data.data.reply, timestamp: new Date() }]);
      }
    } catch (err) {
      toast.error('Chat response failed');
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight">AI Career Coach & Target Company Readiness</h1>
        <p className="text-xs text-slate-400">Personalized skill gap matrices, salary predictions, and 24/7 AI career chat advisory</p>
      </div>

      {/* Target Setup Bar */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-1">Target Company</label>
            <input
              type="text"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              placeholder="Google / Stripe / Meta"
            />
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
          <div className="flex items-end">
            <button
              onClick={fetchRoadmap}
              disabled={loading}
              className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 font-bold text-white text-xs shadow-xl shadow-blue-500/20 flex items-center justify-center gap-2 transition-all hover:scale-105"
            >
              <FiZap className="w-4 h-4" /> {loading ? 'Evaluating...' : `Calculate ${targetCompany} Readiness`}
            </button>
          </div>
        </div>
      </div>

      {/* Readiness Meter & Salary Widget */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col items-center justify-center text-center">
          <ScoreMeter score={roadmapData?.readinessScore || 80} label={`${targetCompany} Readiness`} size={175} strokeWidth={14} />
        </div>

        <div className="md:col-span-2 glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold px-3 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30 uppercase tracking-wider">
                Predicted Compensation Brackets
              </span>
              <h3 className="text-2xl font-black text-white mt-1">
                ${(roadmapData?.salaryPrediction?.min || 115000).toLocaleString()} - ${(roadmapData?.salaryPrediction?.max || 160000).toLocaleString()} / yr
              </h3>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <FiDollarSign className="w-6 h-6" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-800">
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="text-[10px] font-bold text-slate-400 uppercase">Primary Skill Gap</div>
              <div className="text-xs font-extrabold text-rose-400 mt-0.5">System Design & Distributed Systems</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="text-[10px] font-bold text-slate-400 uppercase">Market Demand Percentile</div>
              <div className="text-xs font-extrabold text-emerald-400 mt-0.5">Top 3% Sector Growth</div>
            </div>
          </div>
        </div>
      </div>

      {/* Skill Gap Matrix */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-base font-extrabold text-white flex items-center gap-2">
          <FiBookOpen className="w-5 h-5 text-indigo-400" /> Target Role Skill Gap Matrix
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(roadmapData?.skillGapAnalysis || [
            { skill: 'System Design', currentLevel: 'Intermediate', targetLevel: 'Advanced', priority: 'High', recommendedResources: ['Designing Data-Intensive Applications', 'Alex Xu System Design'] },
            { skill: 'Distributed Systems', currentLevel: 'Beginner', targetLevel: 'Intermediate', priority: 'High', recommendedResources: ['AWS Architecture Docs', 'Kafka Stream Patterns'] },
            { skill: 'TypeScript & Testing', currentLevel: 'Intermediate', targetLevel: 'Advanced', priority: 'Medium', recommendedResources: ['Official TS Docs', 'Jest Unit Testing'] }
          ]).map((item, i) => (
            <div key={i} className="p-4 rounded-2xl glass-card border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-white text-xs">{item.skill}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  item.priority === 'High' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                }`}>
                  {item.priority} Priority
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Current: <strong className="text-slate-200">{item.currentLevel}</strong> → Target: <strong className="text-emerald-400">{item.targetLevel}</strong>
              </p>
              <div className="pt-1 text-[11px] text-indigo-300">
                📚 {item.recommendedResources ? item.recommendedResources.join(', ') : 'Online Documentation'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Chat Console */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-base font-extrabold text-white flex items-center gap-2">
          <FiCompass className="w-5 h-5 text-blue-400" /> 24/7 AI Career Coach Console
        </h3>

        <div className="h-72 bg-slate-950 rounded-2xl border border-slate-800 p-4 overflow-y-auto space-y-3">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-md p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                  m.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'glass-card border border-slate-800 text-slate-200 rounded-bl-none'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {chatLoading && (
            <div className="text-xs text-slate-400 italic">AI Coach is typing...</div>
          )}
        </div>

        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            placeholder="Ask AI Coach e.g. 'Am I ready for Google?' or 'What projects should I build?'"
            className="flex-1 bg-slate-900/90 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={chatLoading}
            className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center gap-1.5"
          >
            <FiSend className="w-4 h-4" /> Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default CareerCoach;
