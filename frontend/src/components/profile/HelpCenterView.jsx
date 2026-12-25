import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ChevronDown, MessageCircle, Phone } from 'lucide-react'
import { contact } from '../../data/site.js'

const HELP_FAQS = [
  {
    q: 'How long does delivery take?',
    a: 'Orders across India are dispatched within 24–48 hours and delivered in 3–6 working days.',
  },
  {
    q: 'Are RAHA DESI products 100% chemical-free?',
    a: 'Yes! Our Raab, Desi Gud, and Dry Fruits Gud are slow-cooked without any artificial preservatives or chemical clarifiers.',
  },
  {
    q: 'How can I change or cancel my order?',
    a: 'Reach out to us on WhatsApp or call our support number within 12 hours of placing the order.',
  },
]

export default function HelpCenterView({ onBack }) {
  const [openFaq, setOpenFaq] = useState(0)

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
          <h2 className="font-serif text-2xl text-forest">Help Center</h2>
          <p className="text-xs text-forest/65 sm:text-sm">FAQs, WhatsApp support, phone &amp; order help</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:mt-5">
        {HELP_FAQS.map((faq, idx) => (
          <div key={faq.q} className="rounded-2xl border border-gold/25 bg-ivory px-4 py-3">
            <button
              type="button"
              onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
              className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold text-forest"
            >
              {faq.q}
              <ChevronDown
                className={`size-4 shrink-0 text-gold transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
              />
            </button>
            {openFaq === idx && <p className="mt-2 text-xs text-forest/75 sm:text-sm">{faq.a}</p>}
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2.5 border-t border-gold/20 pt-4">
        <a
          href={contact.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-xs font-bold text-forest hover:bg-gold-light"
        >
          <MessageCircle className="size-4" /> WhatsApp Support
        </a>
        <a
          href={contact.phoneHref}
          className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-ivory px-4 py-2 text-xs font-semibold text-brand hover:bg-cream"
        >
          <Phone className="size-4" /> {contact.phone}
        </a>
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-ivory hover:bg-forest"
        >
          Contact Us Form
        </Link>
      </div>
    </div>
  )
}
