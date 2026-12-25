import { motion } from 'framer-motion'
import { Quote, Star } from 'lucide-react'
import { testimonials } from '../data/site.js'
import SectionHeading from './SectionHeading.jsx'

export default function Testimonials() {
  return (
    <section className="bg-cream py-20 lg:py-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:px-6">
        <SectionHeading eyebrow="Testimonials" title="What Our Customers Say" subtitle="Sample reviews – real customer feedback coming soon." />
        <ul className="-mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {testimonials.map((review, i) => (
            <motion.li
              key={review.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="flex w-[80vw] shrink-0 snap-center flex-col gap-4 rounded-3xl border border-gold/25 bg-ivory p-6 sm:w-auto"
            >
              <Quote className="size-8 text-gold" aria-hidden="true" />
              <div className="flex gap-1" role="img" aria-label={`Rated ${review.rating} out of 5`}>
                {Array.from({ length: 5 }, (_, s) => (
                  <Star
                    key={s}
                    className={`size-4 ${s < review.rating ? 'fill-gold text-gold' : 'text-gold/30'}`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="flex-1 text-pretty text-forest/80">{review.text}</p>
              <div className="border-t border-cream pt-4">
                <p className="font-semibold text-forest">{review.name}</p>
                <p className="text-sm text-forest/60">{review.location}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
