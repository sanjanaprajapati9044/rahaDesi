import { motion } from 'framer-motion'
import { Flame, PackageCheck, Sprout } from 'lucide-react'
import PageBanner from '../components/PageBanner.jsx'
import BrandStory from '../components/BrandStory.jsx'
import WhyChooseUs from '../components/WhyChooseUs.jsx'
import TrustBenefits from '../components/TrustBenefits.jsx'
import SectionHeading from '../components/SectionHeading.jsx'

const steps = [
  {
    icon: Sprout,
    step: '01',
    title: 'Fresh Harvested Sugarcane',
    text: 'ताज़े और चुने हुए गन्ने का शुद्ध रस, बिना किसी रासायनिक ब्लीच या प्रिजर्वेटिव के।',
  },
  {
    icon: Flame,
    step: '02',
    title: 'Slow Iron-Pan Cooking',
    text: 'कड़ाही में धीमी आँच पर पारंपरिक तरीके से पकाया जाता है ताकि पोषण और स्वाद बना रहे।',
  },
  {
    icon: PackageCheck,
    step: '03',
    title: 'Hygienically Packed',
    text: 'साफ़-सुथरी और एयरटाइट पैकिंग में आपके घर तक पहुँचाया जाता है।',
  },
]

export default function About() {
  return (
    <main id="main">
      <PageBanner
        eyebrow="Our Heritage"
        title="About RAHA DESI"
        subtitle="राहा देशी – सेहत आपका संकल्प हमारा। गाँव की असली मिठास को आधुनिक शुद्धता के साथ हर परिवार तक पहुँचाने का प्रयास।"
      />

      <BrandStory />

      <section className="bg-ivory py-20 lg:py-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:px-6">
          <SectionHeading
            eyebrow="Our Process"
            title="How We Make Pure Desi Gud"
            subtitle="गन्ने के खेत से लेकर आपकी रसोई तक – हर कदम पर शुद्धता और पारंपरिक देखभाल।"
          />
          <div className="grid gap-8 md:grid-cols-3">
            {steps.map(({ icon: Icon, step, title, text }, i) => (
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
            ))}
          </div>
        </div>
      </section>

      <WhyChooseUs />
      <TrustBenefits />
    </main>
  )
}
