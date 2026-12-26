import { motion } from 'framer-motion'
import { Flame, HandHeart, Leaf, Sprout } from 'lucide-react'
import SectionHeading from './SectionHeading.jsx'
import { useShop } from '../context/ShopContext.jsx'

const ICONS = [Flame, Leaf, Sprout, HandHeart]

export default function WhyChooseUs() {
  const { t } = useShop()

  return (
    <section className="bg-white py-16 lg:py-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:px-6">
        <SectionHeading eyebrow={t.about.whyEyebrow} title={t.about.whyTitle} subtitle={t.about.whySub} />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.about.reasons.map(({ title, text }, i) => {
            const Icon = ICONS[i] || Flame
            return (
              <motion.li
                key={title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                className="group flex flex-col items-center gap-4 rounded-3xl border border-gold/40 bg-brand p-8 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:bg-forest"
              >
                <span className="arch flex h-20 w-16 items-center justify-center border border-gold bg-forest/50 text-gold transition-transform duration-500 group-hover:-translate-y-1">
                  <Icon className="size-7" aria-hidden="true" />
                </span>
                <h3 className="text-xl text-ivory">{title}</h3>
                <p className="text-sm text-cream/85">{text}</p>
              </motion.li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
