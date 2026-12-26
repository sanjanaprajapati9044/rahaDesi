import { Link } from 'react-router-dom'
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import Logo from './Logo.jsx'
import { contact, socials } from '../data/site.js'
import { getLocalizedProduct } from '../data/translations.js'
import { useShop } from '../context/ShopContext.jsx'

export default function Footer() {
  const { openQuickView, products, language, t } = useShop()
  const year = new Date().getFullYear()

  const navLinks = [
    { label: t.nav.home, to: '/' },
    { label: t.nav.product, to: '/products' },
    { label: t.nav.about, to: '/about' },
    { label: t.nav.contact, to: '/contact' },
  ]

  return (
    <footer id="contact" className="hidden bg-forest text-cream/80 lg:block">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="flex flex-col gap-5">
          <Logo light />
          <p className="text-sm">{t.footer.tagline}</p>
          <ul className="flex flex-wrap gap-2">
            {socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex rounded-full border border-gold/40 px-3 py-1 text-xs font-medium text-gold-light transition-colors hover:bg-gold hover:text-forest"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Quick links" className="flex flex-col gap-4">
          <h2 className="font-serif text-lg text-gold-light">{t.footer.quickLinks}</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="gold-underline hover:text-ivory">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-4">
          <h2 className="font-serif text-lg text-gold-light">{t.footer.products}</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {products.map((product) => (
              <li key={product.id}>
                <button
                  type="button"
                  onClick={() => openQuickView(product.id)}
                  className="gold-underline text-left hover:text-ivory"
                >
                  {getLocalizedProduct(product, language).displayName}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          <h2 className="font-serif text-lg text-gold-light">{t.footer.contactUs}</h2>
          <ul className="flex flex-col gap-3 text-sm">
            <li>
              <a href={contact.phoneHref} className="flex items-center gap-3 hover:text-ivory">
                <Phone className="size-4 text-gold" aria-hidden="true" /> {contact.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${contact.email}`} className="flex items-center gap-3 hover:text-ivory">
                <Mail className="size-4 text-gold" aria-hidden="true" /> {contact.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="size-4 text-gold" aria-hidden="true" /> {contact.address}
            </li>
            <li>
              <a
                href={contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 font-semibold text-forest transition-colors hover:bg-gold-light"
              >
                <MessageCircle className="size-4" aria-hidden="true" /> {t.contact.whatsappBtn}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gold/20">
        <p className="mx-auto max-w-7xl px-4 py-6 text-center text-xs text-cream/60 sm:px-6">
          © {year} {t.footer.rights}
        </p>
      </div>
    </footer>
  )
}
