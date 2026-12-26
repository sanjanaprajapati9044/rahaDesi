import { Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext.jsx'

export default function Logo({ light = false }) {
  const { language } = useShop()

  return (
    <Link to="/" className="flex items-center gap-2.5 sm:gap-3" aria-label="RAHA DESI – home">
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-gold font-serif text-sm sm:size-10 sm:text-base ${
          light ? 'bg-brand text-gold-light' : 'bg-forest text-gold-light'
        }`}
        aria-hidden="true"
      >
        RD
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={`font-serif text-base tracking-[0.14em] sm:text-xl sm:tracking-[0.16em] ${
            light ? 'text-ivory' : 'text-forest'
          }`}
        >
          {language === 'Hindi' ? 'राहा देशी' : 'RAHA DESI'}
        </span>
        {language !== 'English' && (
          <span className="font-serif text-xs text-gold sm:text-sm">
            {language === 'Hindi' ? 'RAHA DESI' : 'राहा देशी'}
          </span>
        )}
      </span>
    </Link>
  )
}
