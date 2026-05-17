const InputField = ({ label, id, ...props }) => {
  return (
    <div className="flex flex-col gap-sm w-full">
      {label && <label htmlFor={id} className="text-small font-medium text-textPrimary">{label}</label>}
      <input 
        id={id} 
        className="w-full px-md py-sm border border-border rounded-sm focus:outline-none focus:ring-2 focus:ring-primaryLight focus:border-primary transition-colors text-body" 
        {...props} 
      />
    </div>
  );
};
export default InputField;
