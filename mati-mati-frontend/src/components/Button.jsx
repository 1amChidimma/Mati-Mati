function Button({ 
  children,
  label,
  icon, 
  variant = "primary",
  active = false,
  type = "button",
  onClick,  
}) {
  const baseClasses =
  "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-300 active:scale-95 focus:outline-none hover:shadow-[0_0_20px_rgba(250,204,21,0.55)]";
  
  const variants = {
    primary:
      "w-full rounded-2xl bg-blue-600 px-5 py-4 text-white hover:bg-blue-700",

    mic:
      "h-24 w-24 rounded-full bg-blue-600 text-4xl text-white hover:bg-blue-700 shadow-sm",

    pill:
      "rounded-full bg-blue-600 px-5 py-3 text-white hover:bg-blue-700",

    language: active
      ? "rounded-full bg-blue-600 px-4 py-2 text-white"
      : "rounded-full bg-transparent px-4 py-2 text-slate-500 hover:bg-slate-100",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      className={`${baseClasses} ${variants[variant]}`}
    >
      {icon && <span>{icon}</span>}
      {label || children}
    </button>
  );
}

export default Button;