import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';


// Helper to determine match color
const getMatchColor = (score) => {
  if (score >= 90) return 'bg-green-100 text-green-700';
  if (score >= 80) return 'bg-yellow-100 text-yellow-700';
  return 'bg-orange-100 text-orange-700';
};

const HomePage = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalJobs: 0, totalRecruiters: 0, totalSeekers: 0 });
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/stats');
        setStats(res.data);
      } catch (err) {
        console.error('Error fetching stats:', err);
      }
    };

    const fetchJobs = async () => {
      try {
        // Fallback to basic open jobs if recommended endpoint requires user to be logged in
        // and we are on the public home page. Let's try getting public jobs first, simulating recommended for now.
        const res = await api.get('/jobs?limit=4'); 
        // We'll mimic the recommended score logic for display purposes if not present
        const jobsArray = res.data?.data || res.data?.jobs || res.data || [];
        const jobsWithFakeScores = Array.isArray(jobsArray) ? jobsArray.map(job => ({
          ...job,
          matchScore: Math.floor(Math.random() * 25) + 75
        })) : [];
        setRecommendedJobs(jobsWithFakeScores);
      } catch (err) {
        console.error('Error fetching jobs:', err);
      } finally {
        setJobsLoading(false);
      }
    };

    fetchStats();
    fetchJobs();
  }, []);


  return (
    <div className={`min-h-screen font-sans ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      
      {/* MOCK NAVBAR FOR HOMEPAGE PREVIEW */}
      <nav className={`px-6 py-4 flex items-center justify-between border-b ${isDarkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'}`}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center text-white font-bold">GN</div>
          <span className="font-extrabold text-xl tracking-tight">GIU NEXUS</span>
        </div>
        
        <div className="hidden md:flex items-center gap-6 font-medium">
          <Link to="/" className="text-blue-600">Home</Link>
          <Link to="/jobs" className="hover:text-blue-600 transition-colors">Jobs</Link>
          <Link to="/recommended" className="hover:text-blue-600 transition-colors">Recommended</Link>
          <Link to="#" className="hover:text-blue-600 transition-colors">About</Link>
          <Link to="#" className="hover:text-blue-600 transition-colors">Contact</Link>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
            {isDarkMode ? '☀️' : '🌙'}
          </button>
          <div className="w-10 h-10 rounded-full bg-blue-100 border-2 border-blue-600 flex items-center justify-center text-blue-700 font-bold overflow-hidden cursor-pointer">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="user" className="w-full h-full object-cover" />
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className={`px-6 py-20 border-b ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-12">
          
          {/* Left: Text */}
          <div className="flex-1 text-center lg:text-left">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              Find Your Dream Job with <span className="text-blue-600">AI-Powered</span> Matching
            </h1>
            <p className={`text-lg mb-10 max-w-2xl mx-auto lg:mx-0 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Discover thousands of job opportunities tailored specifically to your skills. Let our advanced AI do the heavy lifting to match you with top tech companies.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
              <Link to="/jobs" className="w-full sm:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all shadow-lg hover:shadow-blue-600/30">
                Browse Jobs
              </Link>
              <Link to="/recommended" className={`w-full sm:w-auto px-8 py-3 font-semibold rounded-lg transition-all border ${isDarkMode ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' : 'bg-white border-gray-300 hover:bg-gray-50'}`}>
                Recommended for You
              </Link>
            </div>
          </div>

          {/* Right: Floating decorative card visual */}
          <div className="flex-1 relative hidden md:block">
            <div className="absolute inset-0 bg-blue-400 opacity-20 blur-3xl rounded-full"></div>
            <div className={`relative z-10 p-6 rounded-2xl shadow-2xl border ${isDarkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-100'} max-w-sm mx-auto transform hover:-translate-y-2 transition-transform duration-500`}>
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center text-xl font-black">
                  T
                </div>
                <div className="w-14 h-14 rounded-full border-4 border-green-400 flex items-center justify-center font-bold text-green-500 flex-col leading-none bg-green-50">
                  <span className="text-[10px] text-gray-500 font-medium">Match</span>
                  92%
                </div>
              </div>
              
              <h3 className="text-xl font-bold mb-1">Senior Frontend Engineer</h3>
              <p className="text-gray-500 text-sm mb-4">TechNova &bull; Remote</p>
              
              <div className="flex gap-2 mb-6">
                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded text-xs font-semibold">React</span>
                <span className="px-3 py-1 bg-yellow-50 text-yellow-600 rounded text-xs font-semibold">JavaScript</span>
                <span className="px-3 py-1 bg-green-50 text-green-600 rounded text-xs font-semibold">Tailwind</span>
              </div>
              
              <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                <span className="font-bold">$120k - $150k</span>
                <span className="text-xs text-gray-400">Posted 1d ago</span>
              </div>
            </div>
            
            {/* Floating skill badges */}
            <div className="absolute top-10 left-10 p-2 bg-white rounded-lg shadow-lg border border-gray-100 animate-bounce" style={{ animationDelay: '0s', animationDuration: '3s' }}>
              <span className="text-sm font-bold text-blue-500">Node.js</span>
            </div>
            <div className="absolute bottom-10 right-0 p-2 bg-white rounded-lg shadow-lg border border-gray-100 animate-bounce" style={{ animationDelay: '1.5s', animationDuration: '4s' }}>
              <span className="text-sm font-bold text-orange-500">MongoDB</span>
            </div>
          </div>

        </div>
      </section>

      {/* Stats Bar */}
      <section className={`py-12 border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-200'}`}>
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-gray-200 dark:divide-gray-800">
          <div>
            <h4 className="text-4xl font-black text-blue-600 mb-2">{stats.totalUsers || 0}</h4>
            <p className="text-gray-500 font-medium tracking-wide uppercase text-sm">Total Users</p>
          </div>
          <div>
            <h4 className="text-4xl font-black text-blue-600 mb-2">{stats.totalJobs || 0}</h4>
            <p className="text-gray-500 font-medium tracking-wide uppercase text-sm">Active Jobs</p>
          </div>
          <div>
            <h4 className="text-4xl font-black text-blue-600 mb-2">{stats.totalRecruiters || 0}</h4>
            <p className="text-gray-500 font-medium tracking-wide uppercase text-sm">Recruiters</p>
          </div>
          <div>
            <h4 className="text-4xl font-black text-blue-600 mb-2">{stats.totalSeekers || 0}</h4>
            <p className="text-gray-500 font-medium tracking-wide uppercase text-sm">Job Seekers</p>
          </div>
        </div>
      </section>

      {/* Recommended For You Section */}
      <main className="max-w-6xl mx-auto px-6 py-16">
        
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            Recommended for You
            <span className="text-xl">✨</span>
          </h2>
          <Link to="/recommended" className="text-blue-600 hover:text-blue-800 font-medium">View all &rarr;</Link>
        </div>
        
        {jobsLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className={`p-6 rounded-xl border animate-pulse ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg mb-4"></div>
                <div className="w-3/4 h-5 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                <div className="w-1/2 h-4 bg-gray-200 dark:bg-gray-700 rounded mb-6"></div>
                <div className="w-full h-8 bg-gray-200 dark:bg-gray-700 rounded-md"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {recommendedJobs.length > 0 ? recommendedJobs.map((job) => (
              <div key={job._id || job.id} className={`p-6 rounded-xl border shadow-sm hover:shadow-xl transition-shadow group flex flex-col justify-between ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 rounded bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-lg">
                      {job.company?.[0] || 'C'}
                    </div>
                    {job.matchScore && (
                      <span className={`text-xs px-2 py-1 rounded-full font-bold ${getMatchColor(job.matchScore)}`}>
                        {job.matchScore}% Match
                      </span>
                    )}
                  </div>
                  
                  <h3 className="text-lg font-bold group-hover:text-blue-600 transition-colors line-clamp-1 mb-1" title={job.title}>
                    {job.title}
                  </h3>
                  <p className="text-gray-500 text-sm mb-4 line-clamp-1">{job.company} &bull; {job.location}</p>
                  
                  <div className="flex flex-wrap gap-2 mb-6">
                    {/* Render requirements as tag pills (fallback to type/category if none) */}
                    {(job.requirements && job.requirements.length > 0) ? (
                      job.requirements.slice(0, 2).map((req, i) => (
                        <span key={i} className={`px-2 py-1 rounded text-xs font-semibold ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>{req}</span>
                      ))
                    ) : (
                      <>
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>{job.type}</span>
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>{job.category}</span>
                      </>
                    )}
                  </div>
                </div>
                
                <div className={`mt-auto pt-4 border-t flex items-center justify-between ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                  <span className="font-semibold">{job.salary ? `$${job.salary.toLocaleString()}` : 'Unspecified'}</span>
                  <span className="text-xs text-gray-400">
                    {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : 'Recent'}
                  </span>
                </div>
                
              </div>
            )) : (
              <p className="text-gray-500 col-span-4 text-center py-10">No recommended jobs found. Check back later!</p>
            )}
          </div>
        )}
      </main>
      
    </div>
  );
};

export default HomePage;
