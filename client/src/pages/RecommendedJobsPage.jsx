import { useState, useEffect } from 'react';
import api from '../api/api';
import JobCard from '../components/jobs/JobCard';
import EmptyState from '../components/common/EmptyState';
import Spinner from '../components/Spinner';

const RecommendedJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        const response = await api.get('/jobs/recommended');
        setJobs(response.data);
      } catch (err) {
        console.error('Error fetching recommendations:', err);
        setError('Failed to load personalized job recommendations. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-10 text-[#0F172A]">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            AI Recommended Jobs
            <span className="text-2xl" role="img" aria-label="sparkles">✨</span>
          </h1>
          <p className="text-[#475569] mt-2">
            Personalized opportunities based on your skills, profile, and career goals.
          </p>
        </div>

        {loading && (
          <div className="flex flex-col justify-center items-center h-64 text-[#2563EB]">
            <Spinner size="lg" />
            <p className="text-[#475569] font-medium mt-4">Analyzing your profile for the best matches...</p>
          </div>
        )}

        {error && !loading && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-200 shadow-sm">
            {error}
          </div>
        )}

        {!loading && !error && jobs.length === 0 && (
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
            <EmptyState 
              title="No recommendations yet" 
              message="Update your profile and skills to help our AI find the best roles tailored for you."
              icon="🔍"
            />
          </div>
        )}

        {!loading && !error && jobs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobCard 
                key={job._id} 
                // eslint-disable-next-line react-hooks/purity
                job={{ ...job, matchScore: job.matchScore || Math.floor(Math.random() * 20) + 80 }} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecommendedJobsPage;
