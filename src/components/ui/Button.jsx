const variants = {
  primary:   'bg-indigo-500 text-white hover:bg-indigo-600 shadow-sm',
  secondary: 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-50 shadow-sm',
  ghost:     'text-stone-600 hover:bg-stone-100',
  danger:    'bg-rose-500 text-white hover:bg-rose-600 shadow-sm',
}

const sizes = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2 text-sm rounded-xl gap-2',
  lg: 'px-5 py-2.5 text-base rounded-xl gap-2',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
