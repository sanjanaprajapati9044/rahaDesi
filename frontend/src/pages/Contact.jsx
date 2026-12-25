import { useState } from 'react'
import { Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import PageBanner from '../components/PageBanner.jsx'
import Newsletter from '../components/Newsletter.jsx'
import Button from '../components/Button.jsx'
import { contact } from '../data/site.js'
import { useShop } from '../context/ShopContext.jsx'

const INITIAL_FORM = {
  name: '',
  phoneOrEmail: '',
  subject: 'Product Inquiry',
  message: '',
}

export default function Contact() {
  const { notify } = useShop()
  const [form, setForm] = useState(INITIAL_FORM)
  const [sent, setSent] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.phoneOrEmail.trim() || !form.message.trim()) {
      notify('Please fill in your name, contact info, and message.')
      return
    }
    setSent(true)
    notify('धन्यवाद! Your message has been received. We will reach out soon.')
    setForm(INITIAL_FORM)
  }

  return (
    <main id="main">
      <PageBanner
        eyebrow="Get In Touch"
        title="Contact Us"
        subtitle="थोक ऑर्डर, प्रोडक्ट की जानकारी या किसी भी सहायता के लिए हमसे सीधे बात करें।"
      />

      <section className="bg-ivory py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-5 lg:gap-12">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <div className="flex flex-col gap-2">
              <p className="ornament text-xs font-semibold uppercase tracking-[0.25em]">Direct Support</p>
              <h2 className="text-3xl text-forest sm:text-4xl">We’d Love to Hear From You</h2>
              <p className="text-forest/75">
                Whether you have a question about our Raab, Desi Gud, bulk festive gifting, or order tracking, our team
                is here to help.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <a
                href={contact.phoneHref}
                className="flex items-center gap-4 rounded-2xl border border-gold/25 bg-cream/70 p-4 transition hover:border-gold"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-gold-light">
                  <Phone className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-forest/60">Phone</span>
                  <span className="font-semibold text-forest">{contact.phone}</span>
                </span>
              </a>

              <a
                href={`mailto:${contact.email}`}
                className="flex items-center gap-4 rounded-2xl border border-gold/25 bg-cream/70 p-4 transition hover:border-gold"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-gold-light">
                  <Mail className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-forest/60">Email</span>
                  <span className="font-semibold text-forest">{contact.email}</span>
                </span>
              </a>

              <div className="flex items-center gap-4 rounded-2xl border border-gold/25 bg-cream/70 p-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-gold-light">
                  <MapPin className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-forest/60">Origin</span>
                  <span className="font-semibold text-forest">{contact.address}</span>
                </span>
              </div>
            </div>

            <a
              href={contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-bold text-forest shadow transition hover:bg-gold-light"
            >
              <MessageCircle className="size-4" aria-hidden="true" /> Chat on WhatsApp
            </a>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-5 rounded-[2rem] border border-gold/30 bg-cream p-6 shadow-sm sm:p-10 lg:col-span-3"
          >
            <h2 className="text-2xl text-forest sm:text-3xl">Send Us a Message</h2>

            {sent && (
              <div className="rounded-2xl border border-brand/30 bg-brand/10 px-4 py-3 text-sm font-medium text-brand">
                धन्यवाद! Thank you for reaching out. Our team will get back to you shortly.
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-semibold text-forest">Your Name *</span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter your name"
                  className="rounded-xl border border-gold/40 bg-ivory px-4 py-3 text-forest"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-semibold text-forest">Phone or Email *</span>
                <input
                  type="text"
                  required
                  value={form.phoneOrEmail}
                  onChange={(e) => setForm((prev) => ({ ...prev, phoneOrEmail: e.target.value }))}
                  placeholder="+91... or email@example.com"
                  className="rounded-xl border border-gold/40 bg-ivory px-4 py-3 text-forest"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-semibold text-forest">Topic</span>
              <select
                value={form.subject}
                onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
                className="rounded-xl border border-gold/40 bg-ivory px-4 py-3 text-forest"
              >
                <option value="Product Inquiry">Product Inquiry</option>
                <option value="Bulk / Festive Order">Bulk / Festive Order</option>
                <option value="Order Support">Order Support</option>
                <option value="Feedback">Feedback</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-semibold text-forest">Message *</span>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                placeholder="Write your message here..."
                className="rounded-xl border border-gold/40 bg-ivory px-4 py-3 text-forest"
              />
            </label>

            <div>
              <Button type="submit" variant="green" className="gap-2">
                <Send className="size-4" aria-hidden="true" /> Send Message
              </Button>
            </div>
          </form>
        </div>
      </section>

      <Newsletter />
    </main>
  )
}
