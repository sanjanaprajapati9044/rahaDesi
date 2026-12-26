import { Images } from 'lucide-react'

export default function HomepageBanners() {
  return (
    <section className="rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <Images className="size-5" />
          </span>
          <div>
            <h2 className="font-serif text-2xl font-semibold text-forest">Homepage Banners</h2>
            <p className="text-sm text-ink/65">
              Promotional announcement strips and festive featured banners (Ready for API expansion).
            </p>
          </div>
        </div>
        <span className="rounded-full border border-gold/35 bg-ivory px-3 py-1 text-xs font-semibold text-brand">
          Website Content Submenu
        </span>
      </div>
    </section>
  )
}
