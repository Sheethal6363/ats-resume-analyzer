import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const ResumeContext = createContext();

export const ResumeProvider = ({ children }) => {
  const [resumes, setResumes] = useState([]);
  const [currentResume, setCurrentResume] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchResumes = async () => {
    setLoading(true);
    try {
      const res = await api.get('/resume');
      if (res.data.success && res.data.data) {
        setResumes(res.data.data);
        if (res.data.data.length > 0 && !currentResume) {
          setCurrentResume(res.data.data[0]);
        }
      }
    } catch (err) {
      console.warn('[Fetch Resumes notice]: Using fallback state.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  return (
    <ResumeContext.Provider value={{
      resumes,
      setResumes,
      currentResume,
      setCurrentResume,
      analysis,
      setAnalysis,
      loading,
      fetchResumes
    }}>
      {children}
    </ResumeContext.Provider>
  );
};

export const useResume = () => useContext(ResumeContext);
