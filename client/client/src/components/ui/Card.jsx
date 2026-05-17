const Card = ({ children, className = "" }) => {
  return (
    <div className={`bg-surface rounded-lg shadow-card hover:shadow-hover transition-shadow duration-200 border border-border ${className}`}>
      {children}
    </div>
  );
};
export default Card;
