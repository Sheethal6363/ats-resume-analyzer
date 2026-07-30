import React, { useState } from 'react';
import { useResume } from '../context/ResumeContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiMic, FiAward, FiCheckCircle, FiAlertCircle, FiZap, FiPlay } from 'react-icons/fi';

const MockInterview = () => {
  const { currentResume } = useResume();
  const [category, setCategory] = useState('Technical');
  const [targetRole, setTargetRole] = useState('Full Stack Engineer');
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState(null);

  const startInterview = async () => {
    setLoading(true);
    setEvaluation(null);
    try {
      const res = await api.post('/interview/questions', {
        category,
        role: targetRole,
        resumeId: currentResume?._id
      });
      if (res.data.success && res.data.data) {
        setQuestions(res.data.data);
        setActiveQuestionIdx(0);
        setUserAnswer('');
        toast.success(`Generated 5 ${category} interview questions!`);
      }
    } catch (err) {
      toast.error('Failed to generate interview questions');
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async (e) => {
    e.preventDefault();
    if (!userAnswer.trim()) {
      toast.error('Please enter your answer before submitting.');
      return;
    }

    const currentQ = questions[activeQuestionIdx];
    setEvaluating(true);
    try {
      const res = await api.post('/interview/evaluate', {
        question: currentQ.question,
        userAnswer
      });

      if (res.data.success && res.data.data) {
        setEvaluation(res.data.data);
        toast.success('Answer evaluated with Gemini AI!');
      }
    } catch (err) {
      toast.error('Evaluation failed');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight">AI Mock Interview Simulator & Scorecard</h1>
        <p className="text-xs text-slate-400">Simulate HR, Technical, and Behavioral interview rounds with instant multi-dimensional evaluation</p>
      </div>

      {/* Round Category Control Bar */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-1">Interview Round</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
            >
              <option value="Technical">Technical & System Architecture</option>
              <option value="HR">HR & Culture Fit</option>
              <option value="Behavioral">Behavioral (STAR Framework)</option>
              <option value="Coding">Coding & Algorithm Concepts</option>
              <option value="Project">Project Architecture Deep Dive</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-1">Target Role</label>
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
              onClick={startInterview}
              disabled={loading}
              className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 font-bold text-white text-xs shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all hover:scale-105"
            >
              <FiPlay className="w-4 h-4" /> {loading ? 'Preparing Questions...' : 'Start Mock Interview Round'}
            </button>
          </div>
        </div>
      </div>

      {/* Simulator Component */}
      {questions.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {questions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setActiveQuestionIdx(idx);
                  setEvaluation(null);
                  setUserAnswer('');
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  activeQuestionIdx === idx
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'glass-card text-slate-400 hover:text-white'
                }`}
              >
                Question #{idx + 1}
              </button>
            ))}
          </div>

          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="px-3 py-1 rounded-full bg-blue-500/15 text-blue-400 text-xs font-bold uppercase tracking-wider">
                {questions[activeQuestionIdx].type || category} Round
              </span>
              <span className="text-xs text-slate-400 font-semibold">Question {activeQuestionIdx + 1} of {questions.length}</span>
            </div>

            <h3 className="text-lg font-extrabold text-white leading-snug">
              "{questions[activeQuestionIdx].question}"
            </h3>

            {questions[activeQuestionIdx].expectedTopics && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-semibold">Key Topics:</span>
                {questions[activeQuestionIdx].expectedTopics.map((t, i) => (
                  <span key={i} className="px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono text-[11px]">{t}</span>
                ))}
              </div>
            )}

            <form onSubmit={submitAnswer} className="space-y-3">
              <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider">Your Spoken or Written Answer</label>
              <textarea
                rows={5}
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Structure your answer using the STAR method (Situation, Task, Action, Result)..."
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 text-xs text-white focus:outline-none focus:border-blue-500 font-sans leading-relaxed"
              />
              <button
                type="submit"
                disabled={evaluating}
                className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-500/20 flex items-center gap-2 transition-all"
              >
                <FiZap className="w-4 h-4" /> {evaluating ? 'Evaluating Answer...' : 'Submit Answer for AI Rating'}
              </button>
            </form>
          </div>

          {/* AI Scorecard */}
          {evaluation && (
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <FiAward className="w-5 h-5 text-amber-400" /> Multi-Dimensional Evaluation Scorecard
                </h3>
                <span className="text-lg font-black text-emerald-400 bg-emerald-500/10 px-3.5 py-1 rounded-full border border-emerald-500/20">
                  {evaluation.overallRating} / 10 Rating
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="p-3.5 rounded-2xl glass-card border border-slate-800">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Confidence</div>
                  <div className="text-xl font-black text-blue-400 mt-1">{evaluation.confidenceScore}%</div>
                </div>
                <div className="p-3.5 rounded-2xl glass-card border border-slate-800">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Technical Accuracy</div>
                  <div className="text-xl font-black text-emerald-400 mt-1">{evaluation.technicalAccuracyScore}%</div>
                </div>
                <div className="p-3.5 rounded-2xl glass-card border border-slate-800">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Communication</div>
                  <div className="text-xl font-black text-purple-400 mt-1">{evaluation.communicationScore}%</div>
                </div>
                <div className="p-3.5 rounded-2xl glass-card border border-slate-800">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Grammar</div>
                  <div className="text-xl font-black text-amber-400 mt-1">{evaluation.grammarScore}%</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl glass-card border border-emerald-500/20 space-y-2">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FiCheckCircle className="w-4 h-4" /> Strong Elements
                  </h4>
                  <ul className="text-xs text-slate-300 space-y-1">
                    {(evaluation.strengths || ['Good technical depth']).map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl glass-card border border-amber-500/20 space-y-2">
                  <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FiAlertCircle className="w-4 h-4" /> Key Improvements
                  </h4>
                  <ul className="text-xs text-slate-300 space-y-1">
                    {(evaluation.improvements || ['Include quantifiable impact numbers']).map((imp, i) => (
                      <li key={i}>• {imp}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {evaluation.suggestedAnswer && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">STAR Model Benchmark Answer</h4>
                  <p className="text-xs text-slate-300 bg-slate-950 p-4 rounded-2xl border border-slate-800 font-mono leading-relaxed">
                    "{evaluation.suggestedAnswer}"
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MockInterview;
