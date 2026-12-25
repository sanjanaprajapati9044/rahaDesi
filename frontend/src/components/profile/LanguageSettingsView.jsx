import { ArrowLeft, Check } from 'lucide-react'

const LANGUAGES = [
  { id: 'Hindi + English', label: 'Hindi + English', sub: 'बोलचाल की भाषा · Recommended' },
  { id: 'Hindi', label: 'हिन्दी (Hindi)', sub: 'देवनागरी लिपि' },
  { id: 'English', label: 'English', sub: 'Standard English' },
]

export default function LanguageSettingsView({ value, onSelect, onBack }) {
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
          <h2 className="font-serif text-2xl text-forest">Choose Language</h2>
          <p className="text-xs text-forest/65 sm:text-sm">Select your preferred app &amp; support language</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:mt-5">
        {LANGUAGES.map((lang) => {
          const selected = value === lang.id
          return (
            <button
              key={lang.id}
              type="button"
              onClick={() => onSelect(lang.id, `Language set to ${lang.label}`)}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition ${
                selected
                  ? 'border-forest bg-forest text-ivory shadow-xs'
                  : 'border-gold/30 bg-ivory text-forest hover:border-gold'
              }`}
            >
              <div>
                <p className="text-sm font-semibold">{lang.label}</p>
                <p className={`text-xs ${selected ? 'text-gold-light' : 'text-forest/60'}`}>{lang.sub}</p>
              </div>
              {selected && (
                <span className="flex size-6 items-center justify-center rounded-full bg-gold text-forest">
                  <Check className="size-4" />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
