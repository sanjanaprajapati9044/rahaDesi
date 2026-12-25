import { Link } from 'react-router-dom'

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-3" aria-label="RAHA DESI – home">
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-gold font-serif text-lg ${
          light ? 'bg-brand text-gold-light' : 'bg-forest text-gold-light'
        }`}
        aria-hidden="true"
      >
        RD
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-serif text-xl tracking-[0.18em] ${light ? 'text-ivory' : 'text-forest'}`}>RAHA DESI</span>
        <span className="mt-1 font-serif text-sm text-gold">राहा देशी</span>
      </span>
    </Link>
  )
}
