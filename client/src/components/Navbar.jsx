import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useDarkMode } from '../context/DarkModeContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { isDarkMode, setIsDarkMode } = useDarkMode();

  return (
    <nav className={`px-6 py-4 flex items-center justify-between border-b ${isDarkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'}`}>

      <Link to="/" className="flex items-center gap-2">
        <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center text-white font-bold">GN</div>
        <span className={`font-extrabold text-xl tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>GIU NEXUS</span>
      </Link>

      <div className="hidden md:flex items-center gap-6 font-medium">
        <Link to="/" className="text-blue-600">Home</Link>
        <Link to="/jobs" className={`hover:text-blue-600 transition-colors ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Jobs</Link>
        <Link to="/recommended-jobs" className={`hover:text-blue-600 transition-colors ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Recommended</Link>
        <Link to="#" className={`hover:text-blue-600 transition-colors ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>About</Link>
        <Link to="#" className={`hover:text-blue-600 transition-colors ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Contact</Link>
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
              <div className="w-10 h-10 rounded-full bg-blue-100 border-2 border-blue-600 flex items-center justify-center text-blue-700 font-bold overflow-hidden cursor-pointer">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="user" className="w-full h-full object-cover" />
              </div>
            </Link>
            <button onClick={logout} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-semibold">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className={`hover:text-blue-600 transition font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Login
            </Link>
            <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-semibold">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;