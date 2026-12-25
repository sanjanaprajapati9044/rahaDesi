import { CheckCircle2, AlertCircle, X } from 'lucide-react'

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null
  const isError = toast.type === 'error'

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl border px-4 py-3 shadow-xl transition-all ${
        isError
          ? 'border-red-300 bg-red-50 text-red-900'
          : 'border-gold/50 bg-forest text-ivory'
      }`}
    >
      {isError ? (
        <AlertCircle className="size-5 shrink-0 text-red-600" />
      ) : (
        <CheckCircle2 className="size-5 shrink-0 text-gold" />
      )}
      <p className="text-sm font-medium">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-2 rounded-full p-1 opacity-70 hover:opacity-100"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}
