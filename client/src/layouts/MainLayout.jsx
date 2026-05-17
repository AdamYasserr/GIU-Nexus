import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useDarkMode } from '../context/DarkModeContext';

const MainLayout = ({ children }) => {
  const { isDarkMode } = useDarkMode();

  return (
    <div className={`min-h-screen w-full flex flex-col ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <Navbar />
      <main className="flex-1 w-full">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;