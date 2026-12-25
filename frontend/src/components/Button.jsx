const variants = {
  gold: 'bg-gold text-forest hover:bg-gold-light shadow-[0_10px_24px_-10px_rgb(201_163_74/0.8)]',
  outline: 'border border-gold text-gold-light hover:bg-gold hover:text-forest',
  green: 'bg-brand text-ivory hover:bg-forest',
  'outline-dark': 'border border-brand text-brand hover:bg-brand hover:text-ivory',
}

export default function Button({ variant = 'gold', className = '', children, ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold tracking-wide transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
