import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white border-b border-border px-8 py-4 flex items-center justify-between">
      <Link
        to="/"
        className="text-2xl font-bold text-primary"
      >
        GIU Nexus
      </Link>

      <div className="flex items-center gap-4">
        <Link to="/jobs">Jobs</Link>

        {user ? (
          <>
            <Link to="/profile">
              {user?.name || "Profile"}
            </Link>

            <button
              onClick={logout}
              className="bg-primary text-white px-4 py-2 rounded-xl hover:bg-primaryHover transition"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>

            <Link to="/register">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
