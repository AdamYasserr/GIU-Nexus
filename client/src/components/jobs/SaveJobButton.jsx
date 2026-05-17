import { useState } from 'react';
import api from '../../services/api';

export default function SaveJobButton({ jobId, isSaved = false }) {
  const [saved, setSaved] = useState(isSaved);
  const [loading, setLoading] = useState(false);

  const toggleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (loading) return;
    
    try {
      setLoading(true);
      await api.post(`/jobs/${jobId}/save`);
      setSaved(!saved);
    } catch (err) {
      console.error('Error saving job:', err);
      // In a full app, you might show a toast here
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={toggleSave}
      disabled={loading}
      className={`p-2 rounded-full transition-colors ${
        saved 
          ? 'text-blue-600 bg-blue-50 hover:bg-blue-100' 
          : 'text-gray-400 hover:text-blue-600 hover:bg-gray-100'
      } disabled:opacity-50`}
      title={saved ? "Unsave Job" : "Save Job"}
    >
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className="h-5 w-5" 
        fill={saved ? "currentColor" : "none"} 
        viewBox="0 0 24 24" 
        stroke="currentColor" 
        strokeWidth={saved ? "0" : "2"}
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" 
        />
      </svg>
    </button>
  );
}
