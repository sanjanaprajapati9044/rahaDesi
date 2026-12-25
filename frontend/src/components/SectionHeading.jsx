import { motion } from 'framer-motion'

export default function SectionHeading({ eyebrow, title, subtitle, light = false, align = 'center' }) {
  const alignment = align === 'center' ? 'items-center text-center mx-auto' : 'items-start text-left'
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`flex max-w-2xl flex-col gap-3 ${alignment}`}
    >
      {eyebrow && <p className="ornament text-xs font-semibold uppercase tracking-[0.25em]">{eyebrow}</p>}
      <h2 className={`text-balance text-3xl sm:text-4xl lg:text-5xl ${light ? 'text-ivory' : 'text-forest'}`}>{title}</h2>
      {subtitle && (
        <p className={`text-pretty text-base sm:text-lg ${light ? 'text-cream/80' : 'text-forest/70'}`}>{subtitle}</p>
      )}
    </motion.div>
  )
}
