import Navbar from "../components/Navbar";

const DashboardLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="flex">
        <aside className="w-64 bg-white border-r border-border min-h-screen p-lg">
          Dashboard Sidebar
        </aside>

        <main className="flex-1 p-xl">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;