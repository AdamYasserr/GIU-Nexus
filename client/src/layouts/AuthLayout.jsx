const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="bg-white shadow-card rounded-lg p-xl w-full max-w-md">
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;