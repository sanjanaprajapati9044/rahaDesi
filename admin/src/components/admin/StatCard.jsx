import { motion } from 'framer-motion'
import {
  AlertTriangle,
  Clock,
  IndianRupee,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react'

const ICON_MAP = {
  IndianRupee,
  ShoppingBag,
  Users,
  Package,
  Clock,
  AlertTriangle,
}

const TONE_STYLES = {
  positive: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconBg: 'bg-brand/10 text-brand',
  },
  neutral: {
    badge: 'bg-cream text-forest border-gold/30',
    iconBg: 'bg-gold/15 text-forest',
  },
  warning: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    iconBg: 'bg-amber-100 text-amber-700',
  },
  danger: {
    badge: 'bg-red-50 text-red-700 border-red-200',
    iconBg: 'bg-red-100 text-red-700',
  },
}

export default function StatCard({ stat, index = 0 }) {
  const Icon = ICON_MAP[stat.icon] || Package
  const style = TONE_STYLES[stat.tone] || TONE_STYLES.neutral

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.28, ease: 'easeOut' }}
      whileHover={{ y: -2 }}
      className="flex flex-col justify-between gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs transition-shadow hover:border-gold/50 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink/55">{stat.title}</p>
          <p className="mt-1.5 font-serif text-2xl font-semibold text-forest sm:text-3xl">{stat.value}</p>
        </div>
        <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${style.iconBg}`}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gold/15 pt-3">
        <span className="text-xs text-ink/55">{stat.subtitle}</span>
        {stat.growth && (
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
          >
            {stat.tone === 'positive' && <TrendingUp className="size-3" aria-hidden="true" />}
            {stat.growth}
          </span>
        )}
      </div>
    </motion.article>
  )
}
