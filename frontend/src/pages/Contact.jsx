import { useEffect, useState } from 'react'
import { Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import Newsletter from '../components/Newsletter.jsx'
import Button from '../components/Button.jsx'
import { contact } from '../data/site.js'
import { useShop } from '../context/ShopContext.jsx'

export default function Contact() {
  const { notify, t } = useShop()
  const [form, setForm] = useState({
    name: '',
    phoneOrEmail: '',
    subject: t.contact.topics[0],
    message: '',
  })
  const [sent, setSent] = useState(false)

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      subject: t.contact.topics.includes(prev.subject) ? prev.subject : t.contact.topics[0],
    }))
  }, [t])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.phoneOrEmail.trim() || !form.message.trim()) {
      notify(t.contact.fillFieldsToast)
      return
    }
    setSent(true)
    notify(t.contact.sentBanner)
    setForm({ name: '', phoneOrEmail: '', subject: t.contact.topics[0], message: '' })
  }

  return (
    <main id="main" className="bg-ivory">
      <section className="py-8 sm:py-12 lg:py-16">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:px-6">
          <div className="hidden flex-col gap-1 lg:flex">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">{t.contact.eyebrow}</p>
            <h1 className="font-serif text-4xl text-forest">{t.contact.title}</h1>
            <p className="mt-1 max-w-2xl text-base text-forest/75">{t.contact.subtitle}</p>
          </div>

          <div className="grid gap-10 lg:grid-cols-5 lg:gap-12">
            <div className="flex flex-col gap-6 lg:col-span-2">
              <div className="flex flex-col gap-2">
                <p className="ornament text-xs font-semibold uppercase tracking-[0.25em]">{t.contact.supportEyebrow}</p>
                <h2 className="text-3xl text-forest sm:text-4xl">{t.contact.supportTitle}</h2>
                <p className="text-forest/75">{t.contact.supportText}</p>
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
                    <span className="block text-xs font-semibold uppercase tracking-wider text-forest/60">
                      {t.contact.phoneLabel}
                    </span>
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
                    <span className="block text-xs font-semibold uppercase tracking-wider text-forest/60">
                      {t.contact.emailLabel}
                    </span>
                    <span className="font-semibold text-forest">{contact.email}</span>
                  </span>
                </a>

                <div className="flex items-center gap-4 rounded-2xl border border-gold/25 bg-cream/70 p-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-gold-light">
                    <MapPin className="size-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-forest/60">
                      {t.contact.originLabel}
                    </span>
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
                <MessageCircle className="size-4" aria-hidden="true" /> {t.contact.whatsappBtn}
              </a>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-5 rounded-[2rem] border border-gold/30 bg-cream p-6 shadow-sm sm:p-10 lg:col-span-3"
            >
              <h2 className="text-2xl text-forest sm:text-3xl">{t.contact.formTitle}</h2>

              {sent && (
                <div className="rounded-2xl border border-brand/30 bg-brand/10 px-4 py-3 text-sm font-medium text-brand">
                  {t.contact.sentBanner}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-sm">
                  <span className="font-semibold text-forest">{t.contact.nameLabel}</span>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder={t.contact.namePlaceholder}
                    className="rounded-xl border border-gold/40 bg-ivory px-4 py-3 text-forest"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-sm">
                  <span className="font-semibold text-forest">{t.contact.phoneOrEmailLabel}</span>
                  <input
                    type="text"
                    required
                    value={form.phoneOrEmail}
                    onChange={(e) => setForm((prev) => ({ ...prev, phoneOrEmail: e.target.value }))}
                    placeholder={t.contact.phoneOrEmailPlaceholder}
                    className="rounded-xl border border-gold/40 bg-ivory px-4 py-3 text-forest"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-semibold text-forest">{t.contact.topicLabel}</span>
                <select
                  value={form.subject}
                  onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
                  className="rounded-xl border border-gold/40 bg-ivory px-4 py-3 text-forest"
                >
                  {t.contact.topics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-semibold text-forest">{t.contact.messageLabel}</span>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                  placeholder={t.contact.messagePlaceholder}
                  className="rounded-xl border border-gold/40 bg-ivory px-4 py-3 text-forest"
                />
              </label>

              <div>
                <Button type="submit" variant="green" className="gap-2">
                  <Send className="size-4" aria-hidden="true" /> {t.contact.sendBtn}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <Newsletter />
    </main>
  )
}
