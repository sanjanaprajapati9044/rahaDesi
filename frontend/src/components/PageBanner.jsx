import { motion } from 'framer-motion'

export default function PageBanner({ eyebrow, title, subtitle }) {
  return (
    <section className="relative overflow-hidden bg-forest py-16 text-ivory sm:py-20">
      <div className="jaali pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent"
        aria-hidden="true"
      />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative mx-auto flex max-w-4xl flex-col items-center gap-4 px-4 text-center sm:px-6"
      >
        {eyebrow && <p className="ornament text-xs font-semibold uppercase tracking-[0.28em]">{eyebrow}</p>}
        <h1 className="text-balance text-4xl sm:text-5xl lg:text-6xl">{title}</h1>
        {subtitle && <p className="max-w-2xl text-pretty text-base text-cream/80 sm:text-lg">{subtitle}</p>}
      </motion.div>
    </section>
  )
}
