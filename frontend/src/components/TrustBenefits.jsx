import { motion } from 'framer-motion'
import { Headset, ShieldCheck, Truck, Wheat } from 'lucide-react'

const benefits = [
  { icon: Wheat, title: '100% Pure Desi Taste', text: 'शुद्ध, बिना मिलावट' },
  { icon: Truck, title: 'Fast Delivery', text: 'पूरे भारत में तेज़ डिलीवरी' },
  { icon: ShieldCheck, title: 'Secure Payments', text: 'सुरक्षित भुगतान' },
  { icon: Headset, title: 'Customer Support', text: 'हमेशा आपकी सेवा में' },
]

export default function TrustBenefits() {
  return (
    <section aria-label="Why shop with us" className="bg-cream">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:gap-6">
        {benefits.map(({ icon: Icon, title, text }, i) => (
          <motion.li
            key={title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.5 }}
            whileHover={{ y: -4 }}
            className="flex flex-col items-center gap-3 rounded-2xl border border-gold/25 bg-ivory p-5 text-center transition-shadow hover:shadow-[0_16px_40px_-20px_rgb(4_61_44/0.35)] sm:flex-row sm:text-left"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand text-gold-light">
              <Icon className="size-6" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-semibold text-forest sm:text-base">{title}</span>
              <span className="text-sm text-forest/65">{text}</span>
            </span>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}
