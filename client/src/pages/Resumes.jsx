import React, { useState, useRef } from 'react';
import { useResume } from '../context/ResumeContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { 
  FiUploadCloud, 
  FiFileText, 
  FiTrash2, 
  FiEdit2, 
  FiClock, 
  FiCheckCircle,
  FiX,
  FiZap,
  FiUser,
  FiMail,
  FiPhone,
  FiFilePlus
} from 'react-icons/fi';

const Resumes = () => {
  const { resumes, currentResume, setCurrentResume, fetchResumes } = useResume();
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [selectedVersions, setSelectedVersions] = useState(null);
  const [showVersionModal, setShowVersionModal] = useState(false);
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

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Please select a PDF, DOCX, or TXT file first.');
      return;
    }

    const formData = new FormData();
    formData.append('resume', selectedFile);

    setUploading(true);
    try {
      const res = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        toast.success('Resume uploaded and parsed successfully!');
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        fetchResumes();
        if (res.data.data) setCurrentResume(res.data.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Resume upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;
    try {
      await api.delete(`/resume/${id}`);
      toast.success('Resume deleted');
      fetchResumes();
    } catch (err) {
      toast.error('Failed to delete resume');
    }
  };

  const handleRename = async (id) => {
    const newTitle = prompt('Enter new resume title:');
    if (!newTitle) return;
    try {
      await api.put(`/resume/${id}/rename`, { title: newTitle });
      toast.success('Resume renamed');
      fetchResumes();
    } catch (err) {
      toast.error('Failed to rename resume');
    }
  };

  const handleViewVersions = async (id) => {
    try {
      const res = await api.get(`/resume/${id}/versions`);
      if (res.data.success) {
        setSelectedVersions(res.data.data);
        setShowVersionModal(true);
      }
    } catch (err) {
      toast.error('Unable to fetch version history');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Resume Management & AI Parser</h1>
          <p className="text-xs text-slate-400">Upload PDF, DOCX, or TXT documents (Max 5MB) for instant Gemini 2.5 Flash extraction</p>
        </div>
      </div>

      {/* Explicit File Selection & Upload Form */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-base font-extrabold text-white flex items-center gap-2">
          <FiUploadCloud className="w-5 h-5 text-blue-400" /> Upload Resume Document
        </h3>

        <form onSubmit={handleUploadSubmit} className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              className="hidden"
              id="resume-file-input"
            />
            
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-5 py-3 rounded-2xl glass-card border border-slate-700/80 hover:border-blue-500 text-slate-200 hover:text-white text-xs font-bold flex items-center gap-2 transition-all hover:scale-105"
            >
              <FiFilePlus className="w-4 h-4 text-blue-400" /> Choose File (.pdf, .docx, .txt)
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
              <span className="text-xs text-slate-400 italic flex-1">No file chosen yet</span>
            )}

            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className={`px-6 py-3 rounded-2xl font-bold text-xs shadow-xl transition-all flex items-center justify-center gap-2 ${
                selectedFile && !uploading
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-500/25 hover:scale-105 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
              }`}
            >
              <FiZap className="w-4 h-4" /> {uploading ? 'Parsing with Gemini AI...' : 'Upload & Parse Resume'}
            </button>
          </div>
        </form>
      </div>

      {/* Saved Resumes Grid */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-base font-extrabold text-white">Your Saved Resumes</h3>

        {resumes.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs">
            No uploaded resumes found. Select a file above and click "Upload & Parse Resume" to get started.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resumes.map((res) => (
              <div
                key={res._id}
                className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${
                  currentResume?._id === res._id
                    ? 'glass-card border-blue-500/60 bg-blue-950/20 glow-border-blue'
                    : 'glass-card border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                    <FiFileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      {res.title}
                      {currentResume?._id === res._id && (
                        <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2.5 py-0.5 rounded-full font-bold border border-blue-500/30">Active</span>
                      )}
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      {res.fileName} • {res.fileType.toUpperCase()} • Version {res.currentVersion || 1}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentResume(res)}
                    className="p-2 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-blue-500/10"
                    title="Set Active"
                  >
                    <FiCheckCircle className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleViewVersions(res._id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10"
                    title="Version History"
                  >
                    <FiClock className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleRename(res._id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-500/10"
                    title="Rename"
                  >
                    <FiEdit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(res._id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                    title="Delete"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Parsed Data Details */}
      {currentResume && currentResume.parsedData && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-extrabold text-white">Extracted Candidate Profile</h3>
              <p className="text-xs text-slate-400">Structured JSON model output from Gemini 2.5 Flash</p>
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1">
              <FiCheckCircle /> Parsed Successfully
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-2">
              <FiUser className="text-blue-400 w-4 h-4 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px]">Candidate Name</span>
                <span className="font-bold text-white text-sm">{currentResume.parsedData.name || 'N/A'}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-2">
              <FiMail className="text-indigo-400 w-4 h-4 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px]">Email</span>
                <span className="font-semibold text-white">{currentResume.parsedData.email || 'N/A'}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-2">
              <FiPhone className="text-purple-400 w-4 h-4 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px]">Phone</span>
                <span className="font-semibold text-white">{currentResume.parsedData.phone || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div>
            <span className="font-bold text-slate-400 text-xs uppercase tracking-wider">Extracted Technical Skills:</span>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {currentResume.parsedData.skills && currentResume.parsedData.skills.map((skill, i) => (
                <span key={i} className="px-3 py-1 rounded-xl bg-blue-500/10 text-blue-300 border border-blue-500/20 text-xs font-semibold">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Version History Modal */}
      {showVersionModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-lg p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <FiClock className="w-5 h-5 text-indigo-400" /> Resume Version History
              </h3>
              <button onClick={() => setShowVersionModal(false)} className="text-slate-400 hover:text-white">
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {selectedVersions && selectedVersions.map((v) => (
                <div key={v._id || v.versionNumber} className="p-3 rounded-xl glass-card border border-slate-800 text-xs flex justify-between items-center">
                  <div>
                    <span className="font-bold text-white">{v.title || `Version ${v.versionNumber}`}</span>
                    <p className="text-[11px] text-slate-400">{v.changeLog || 'Initial upload snapshot'}</p>
                  </div>
                  <span className="text-[10px] text-slate-500">{new Date(v.createdAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Resumes;
