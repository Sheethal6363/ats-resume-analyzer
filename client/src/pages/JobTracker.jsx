import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiBriefcase, FiPlus, FiTrash2, FiCalendar, FiDollarSign, FiClock, FiX } from 'react-icons/fi';

const statusColumns = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];

const JobTracker = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    company: '',
    position: '',
    status: 'Applied',
    salary: '',
    location: '',
    notes: ''
  });

  const fetchApps = async () => {
    setLoading(true);
    try {
      const res = await api.get('/applications');
      if (res.data.success && res.data.data) {
        setApplications(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.company || !formData.position) return;

    try {
      const res = await api.post('/applications', formData);
      if (res.data.success) {
        toast.success('Job application tracked!');
        setShowModal(false);
        setFormData({ company: '', position: '', status: 'Applied', salary: '', location: '', notes: '' });
        fetchApps();
      }
    } catch (err) {
      toast.error('Failed to save application');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/applications/${id}`, { status: newStatus });
      toast.success(`Moved to ${newStatus}`);
      fetchApps();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this application?')) return;
    try {
      await api.delete(`/applications/${id}`);
      toast.success('Application deleted');
      fetchApps();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Job Application Kanban Tracker</h1>
          <p className="text-xs text-slate-400">Track interviews, offers, wishlist targets, and upcoming schedule reminders</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-xl shadow-blue-500/20 self-start hover:scale-105 transition-all"
        >
          <FiPlus className="w-4 h-4" /> Add Application
        </button>
      </div>

      {/* Kanban Board Grid */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto pb-4">
        {statusColumns.map((col) => {
          const colApps = applications.filter((a) => a.status === col);
          return (
            <div key={col} className="glass-panel p-4 rounded-3xl border border-slate-800 space-y-3 min-w-[220px]">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-black text-white uppercase tracking-wider">{col}</span>
                <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-slate-800 text-blue-400 border border-slate-700">
                  {colApps.length}
                </span>
              </div>

              <div className="space-y-3 min-h-[320px]">
                {colApps.map((app) => (
                  <div key={app._id} className="p-4 rounded-2xl glass-card border border-slate-800 space-y-2 text-xs hover:border-blue-500/40 transition-all">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-extrabold text-white text-sm">{app.company}</h4>
                        <p className="text-[11px] text-blue-400 font-bold">{app.position}</p>
                      </div>
                      <button onClick={() => handleDelete(app._id)} className="text-slate-500 hover:text-rose-400">
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {app.salary && (
                      <div className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
                        <FiDollarSign className="w-3 h-3" /> {app.salary}
                      </div>
                    )}

                    {app.notes && (
                      <p className="text-[10px] text-slate-400 italic line-clamp-2">{app.notes}</p>
                    )}

                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app._id, e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded-xl text-[10px] font-bold text-slate-300 px-2 py-1 focus:outline-none"
                      >
                        {statusColumns.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-extrabold text-white">Track Application</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-2xl px-3.5 py-2 text-white"
                  placeholder="e.g. Google"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Job Position</label>
                <input
                  type="text"
                  required
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-2xl px-3.5 py-2 text-white"
                  placeholder="e.g. Senior Software Engineer"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Column Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700/80 rounded-2xl px-3.5 py-2 text-white font-bold"
                  >
                    {statusColumns.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Salary Bracket</label>
                  <input
                    type="text"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700/80 rounded-2xl px-3.5 py-2 text-white"
                    placeholder="$160,000 / yr"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Notes & Next Steps</label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-2xl p-3 text-white"
                  placeholder="Interview round details..."
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 font-bold text-white text-xs shadow-lg shadow-blue-500/20"
              >
                Save Application
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobTracker;
