import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import SectionHeading from './SectionHeading.jsx'
import Button from './Button.jsx'

export default function BrandStory() {
  const navigate = useNavigate()
  return (
    <section id="story" className="bg-cream py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative mx-auto w-full max-w-md"
        >
          <div className="arch absolute -inset-3 border border-gold" aria-hidden="true" />
          <div className="arch aspect-[4/5] overflow-hidden border-4 border-ivory shadow-[0_40px_80px_-40px_rgb(4_61_44/0.6)]">
            <img
              src="/images/heritage.png"
              alt="Jaggery being prepared the traditional way in a large iron pan"
              width={832}
              height={1040}
              loading="lazy"
              className="size-full object-cover"
            />
          </div>
        </motion.div>

        <div className="flex flex-col gap-6">
          <SectionHeading align="left" eyebrow="Our Story" title="देसी परंपरा, हर घर तक" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="flex flex-col gap-4 text-base text-forest/80 sm:text-lg"
          >
            <p className="text-pretty">
              RAHA DESI की शुरुआत एक सीधी सी सोच से हुई – गाँव की वो असली मिठास, जो दादी-नानी के हाथों के गुड़ और राब में
              होती थी, उसे फिर से हर घर तक पहुँचाना।
            </p>
            <p className="text-pretty">
              We work with traditional methods – fresh sugarcane juice, slow cooking in iron pans and no chemical
              shortcuts – so every bite carries the warmth of Indian heritage.
            </p>
            <blockquote className="border-l-2 border-gold pl-4 font-serif text-xl text-brand">
              “सेहत आपका संकल्प हमारा”
            </blockquote>
          </motion.div>
          <div>
            <Button variant="green" onClick={() => navigate('/products')}>
              Taste the Tradition
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
