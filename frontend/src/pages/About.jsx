import { motion } from 'framer-motion'
import { Flame, PackageCheck, Sprout } from 'lucide-react'
import BrandStory from '../components/BrandStory.jsx'
import WhyChooseUs from '../components/WhyChooseUs.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { useShop } from '../context/ShopContext.jsx'

const STEP_ICONS = [Sprout, Flame, PackageCheck]

export default function About() {
  const { t } = useShop()

  return (
    <main id="main" className="bg-ivory">
      <BrandStory />

      <section className="bg-ivory py-14 sm:py-20 lg:py-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:px-6">
          <SectionHeading eyebrow={t.about.processEyebrow} title={t.about.processTitle} subtitle={t.about.processSub} />
          <div className="grid gap-8 md:grid-cols-3">
            {t.about.steps.map(({ step, title, text }, i) => {
              const Icon = STEP_ICONS[i] || Sprout
              return (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="flex flex-col gap-4 rounded-3xl border border-gold/25 bg-cream/70 p-8"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-full bg-brand text-gold-light">
                      <Icon className="size-6" aria-hidden="true" />
                    </span>
                    <span className="font-serif text-3xl text-gold">{step}</span>
                  </div>
                  <h3 className="text-2xl text-forest">{title}</h3>
                  <p className="text-sm text-forest/75 sm:text-base">{text}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      <WhyChooseUs />
    </main>
  )
}
