import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useDarkMode } from "../context/DarkModeContext";
const Navbar = () => {
  
  const { user, logout } = useAuth();
  const { isDarkMode, setIsDarkMode } = useDarkMode();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className={`px-6 py-4 flex items-center justify-between border-b ${isDarkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'}`}>

      <Link to="/" className="flex items-center gap-2">
        <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-white font-bold text-sm">GN</div>
        <span className={`font-extrabold text-xl tracking-tight ${isDarkMode ? 'text-white' : 'text-textPrimary'}`}>
          GIU NEXUS
        </span>
      </Link>

      <div className="hidden md:flex items-center gap-6 font-medium">
        <Link to="/" className={`hover:text-primary transition-colors ${isDarkMode ? 'text-gray-300' : 'text-textSecondary'}`}>Home</Link>
        <Link to="/jobs" className={`hover:text-primary transition-colors ${isDarkMode ? 'text-gray-300' : 'text-textSecondary'}`}>Jobs</Link>
        {user?.role === 'student' && (
          <Link to="/recommended-jobs" className={`hover:text-primary transition-colors ${isDarkMode ? 'text-gray-300' : 'text-textSecondary'}`}>Recommended</Link>
        )}
        {user?.role === 'recruiter' && (
          <>
            <Link to="/recruiter/dashboard" className={`hover:text-primary transition-colors ${isDarkMode ? 'text-gray-300' : 'text-textSecondary'}`}>Recruiter Dashboard</Link>
            <Link to="/recruiter/jobs" className={`hover:text-primary transition-colors ${isDarkMode ? 'text-gray-300' : 'text-textSecondary'}`}>My Jobs</Link>
            <Link to="/recruiter/jobs" className={`hover:text-primary transition-colors ${isDarkMode ? 'text-gray-300' : 'text-textSecondary'}`}>Applicants</Link>
            <Link to="/recruiter/jobs/create" className={`hover:text-primary transition-colors ${isDarkMode ? 'text-gray-300' : 'text-textSecondary'}`}>Create Job</Link>
          </>
        )}
        {user?.role === 'admin' && (
          <>
            <Link to="/admin/dashboard" className={`hover:text-primary transition-colors ${isDarkMode ? 'text-gray-300' : 'text-textSecondary'}`}>Admin Dashboard</Link>
            <Link to="/admin/recruiters" className={`hover:text-primary transition-colors ${isDarkMode ? 'text-gray-300' : 'text-textSecondary'}`}>Recruiters</Link>
          </>
        )}
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition"
        >
          {isDarkMode ? '☀️' : '🌙'}
        </button>

        {user ? (
          <>
            <Link to="/profile">
              <div className="w-10 h-10 rounded-full bg-primaryLight border-2 border-primary flex items-center justify-center text-primary font-bold overflow-hidden cursor-pointer">
                <img
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                  alt="user"
                  className="w-full h-full object-cover"
                />
              </div>
            </Link>
            <button
              onClick={handleLogout}
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primaryHover transition font-semibold text-sm"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className={`hover:text-primary transition font-medium text-sm ${isDarkMode ? 'text-gray-300' : 'text-textSecondary'}`}
            >
              Login
            </Link>
            <Link
              to="/register"
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primaryHover transition font-semibold text-sm"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
