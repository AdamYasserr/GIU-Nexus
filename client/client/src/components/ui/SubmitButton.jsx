const SubmitButton = ({ children, isLoading, className = "", ...props }) => {
  return (
    <button 
      className={`bg-primary text-white px-lg py-sm rounded-sm font-medium hover:bg-primaryHover transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed ${className}`}
      disabled={isLoading} 
      {...props}
    >
      {isLoading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span> : null}
      {children}
    </button>
  );
};
export default SubmitButton;
