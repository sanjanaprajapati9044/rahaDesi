import { Link } from 'react-router-dom'
import { ArrowRight, Images, LayoutTemplate, SlidersHorizontal } from 'lucide-react'

const ITEMS = [
  {
    title: 'Hero Slider Management',
    description: 'Manage homepage hero images, headings, buttons, animation settings and slide order.',
    to: '/admin/website-content/hero-slider',
    icon: SlidersHorizontal,
    cta: 'Open Hero Slider Manager',
  },
  {
    title: 'Homepage Banners',
    description: 'Manage promotional banners and seasonal announcement bars.',
    to: '/admin/website-content/banners',
    icon: Images,
    cta: 'Manage Banners',
  },
  {
    title: 'Homepage Sections',
    description: 'Configure homepage section layouts and featured showcases.',
    to: '/admin/website-content/sections',
    icon: LayoutTemplate,
    cta: 'Manage Sections',
  },
]

export default function WebsiteContent() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {ITEMS.map(({ title, description, to, icon: Icon, cta }) => (
        <Link
          key={to}
          to={to}
          className="group flex flex-col justify-between gap-4 rounded-2xl border border-gold/25 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-gold hover:shadow-md"
        >
          <div className="flex flex-col gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <Icon className="size-5" />
            </span>
            <h2 className="font-serif text-xl font-semibold text-forest">{title}</h2>
            <p className="text-sm text-ink/70">{description}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-brand group-hover:underline">
            {cta} <ArrowRight className="size-4" />
          </span>
        </Link>
      ))}
    </div>
  )
}
