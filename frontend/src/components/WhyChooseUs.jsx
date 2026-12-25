import { motion } from 'framer-motion'
import { Flame, HandHeart, Leaf, Sprout } from 'lucide-react'
import SectionHeading from './SectionHeading.jsx'

const reasons = [
  { icon: Flame, title: 'Traditional Taste', text: 'धीमी आँच पर पारंपरिक तरीके से तैयार, वही पुराना स्वाद।' },
  { icon: Leaf, title: 'Natural Ingredients', text: 'शुद्ध गन्ने का रस, बिना किसी केमिकल या मिलावट के।' },
  { icon: Sprout, title: 'Healthy Choice', text: 'चीनी का देसी और सेहतमंद विकल्प, रोज़ के खाने के लिए।' },
  { icon: HandHeart, title: 'Made with Care', text: 'हर बैच को प्यार और साफ़-सफ़ाई के साथ तैयार किया जाता है।' },
]

export default function WhyChooseUs() {
  return (
    <section className="relative overflow-hidden bg-brand py-20 lg:py-28">
      <div className="jaali pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-14 px-4 sm:px-6">
        <SectionHeading
          light
          eyebrow="Why RAHA DESI"
          title="Why Choose RAHA DESI"
          subtitle="सेहत आपका संकल्प हमारा – हर उत्पाद में परंपरा और शुद्धता का वादा।"
        />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map(({ icon: Icon, title, text }, i) => (
            <motion.li
              key={title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              className="group flex flex-col items-center gap-4 rounded-3xl border border-gold/30 bg-forest/40 p-8 text-center transition-colors duration-300 hover:border-gold hover:bg-forest/70"
            >
              <span className="arch flex h-20 w-16 items-center justify-center border border-gold text-gold transition-transform duration-500 group-hover:-translate-y-1">
                <Icon className="size-7" aria-hidden="true" />
              </span>
              <h3 className="text-xl text-ivory">{title}</h3>
              <p className="text-sm text-cream/75">{text}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
