import { Link } from 'react-router-dom'
import { ArrowLeft, Flame, PackageCheck, Sprout } from 'lucide-react'

const PILLARS = [
  {
    icon: Sprout,
    title: '100% Pure Sugarcane',
    text: 'ताज़े और चुने हुए गन्ने का शुद्ध रस, बिना किसी रासायनिक ब्लीच या प्रिजर्वेटिव के।',
  },
  {
    icon: Flame,
    title: 'Slow Iron-Pan Cooking',
    text: 'कड़ाही में धीमी आँच पर पारंपरिक तरीके से पकाया जाता है ताकि असली स्वाद और पोषण बना रहे।',
  },
  {
    icon: PackageCheck,
    title: 'Hygienically Packed',
    text: 'साफ़-सुथरी और एयरटाइट पैकिंग में सीधे आपके घर तक पहुँचाया जाता है।',
  },
]

export default function AboutUsView({ onBack }) {
  return (
    <div className="rounded-[2rem] border border-gold/30 bg-cream/70 p-5 shadow-xs sm:p-8">
      <div className="hidden items-center gap-3 border-b border-gold/25 pb-4 lg:flex">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to profile"
          className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-ivory text-forest transition hover:bg-cream"
        >
          <ArrowLeft className="size-4" />
        </button>
        <div>
          <h2 className="font-serif text-2xl text-forest">About RAHA DESI</h2>
          <p className="text-xs text-forest/65 sm:text-sm">राहा देशी – सेहत आपका संकल्प हमारा</p>
        </div>
      </div>

      <div className="flex flex-col gap-5 lg:mt-5">
        <div className="overflow-hidden rounded-3xl border border-gold/25 bg-ivory">
          <img
            src="/images/heritage.png"
            alt="Traditional jaggery making at RAHA DESI"
            className="aspect-[16/9] w-full object-cover"
          />
          <div className="flex flex-col gap-3 p-5">
            <h3 className="font-serif text-xl text-forest">देसी परंपरा, हर घर तक</h3>
            <p className="text-sm text-forest/80">
              RAHA DESI की शुरुआत एक सीधी सी सोच से हुई – गाँव की वो असली मिठास, जो दादी-नानी के हाथों के गुड़ और राब में
              होती थी, उसे फिर से हर घर तक पहुँचाना।
            </p>
            <p className="text-sm text-forest/75">
              We craft traditional Raab, Desi Gud, and Dry Fruits Gud using fresh sugarcane juice and slow cooking in
              iron pans — zero chemicals, pure Indian heritage.
            </p>
            <blockquote className="border-l-2 border-gold pl-3 font-serif text-base text-brand">
              “सेहत आपका संकल्प हमारा”
            </blockquote>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex flex-col gap-2 rounded-2xl border border-gold/20 bg-ivory p-4">
              <span className="flex size-10 items-center justify-center rounded-xl bg-brand text-gold-light">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h4 className="font-serif text-base text-forest">{title}</h4>
              <p className="text-xs text-forest/70">{text}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            to="/categories"
            className="inline-flex items-center justify-center rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-ivory transition hover:bg-forest sm:text-sm"
          >
            Explore Categories
          </Link>
          <Link
            to="/about"
            className="inline-flex items-center justify-center rounded-full border border-brand/30 bg-ivory px-5 py-2.5 text-xs font-semibold text-brand transition hover:bg-cream sm:text-sm"
          >
            Full About Page
          </Link>
        </div>
      </div>
    </div>
  )
}
