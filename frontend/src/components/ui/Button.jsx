const VARIANT_CLASSES = {
  primary: 'bg-navy-900 text-white hover:bg-navy-800 border-transparent',
  secondary: 'bg-white text-navy-900 border-slate-300 hover:bg-slate-50',
  accent: 'bg-teal-700 text-white hover:bg-teal-800 border-transparent',
  ghost: 'bg-transparent text-navy-900 border-transparent hover:bg-navy-50',
  danger: 'bg-red-700 text-white hover:bg-red-800 border-transparent',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base',
};

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  className = '',
  ...props
}) => {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-md border font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
