import { useState } from 'react'
import { Star } from 'lucide-react'

const STAR_LABELS = {
  1: 'Needs Improvement',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Pure Desi Excellence',
}

export default function StarRating({
  rating = 0,
  size = 'sm',
  interactive = false,
  onChange,
  showLabel = false,
}) {
  const [hovered, setHovered] = useState(0)
  const displayValue = interactive && hovered > 0 ? hovered : Number(rating) || 0
  const sizeClass = size === 'lg' ? 'size-7' : size === 'md' ? 'size-5' : 'size-4'

  if (!interactive) {
    return (
      <div className="inline-flex items-center gap-0.5" aria-label={`${displayValue} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(displayValue)
          return (
            <Star
              key={star}
              className={`${sizeClass} ${filled ? 'fill-gold text-gold' : 'fill-transparent text-gold/35'}`}
              aria-hidden="true"
            />
          )
        })}
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        className="inline-flex items-center gap-1"
        role="radiogroup"
        aria-label="Select star rating"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= displayValue
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={Number(rating) === star}
              aria-label={`${star} ${star === 1 ? 'Star' : 'Stars'}`}
              onMouseEnter={() => setHovered(star)}
              onClick={() => onChange?.(star)}
              className="rounded-lg p-1 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-gold"
            >
              <Star
                className={`${sizeClass} transition-colors ${
                  active ? 'fill-gold text-gold' : 'fill-transparent text-forest/25 hover:text-gold/60'
                }`}
              />
            </button>
          )
        })}
      </div>
      {showLabel && displayValue > 0 && (
        <span className="rounded-full bg-gold/15 px-3 py-0.5 text-xs font-semibold text-forest">
          {STAR_LABELS[displayValue]}
        </span>
      )}
    </div>
  )
}
