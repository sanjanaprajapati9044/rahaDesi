import { useEffect, useRef } from 'react'

// Closes on Escape, locks body scroll, and moves focus into the dialog while it is open.
export function useDialog(isOpen, onClose) {
  const ref = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    const previouslyFocused = document.activeElement
    const onKey = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    const frame = requestAnimationFrame(() => {
      ref.current?.querySelector('[data-autofocus], button, input, a')?.focus()
    })
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previouslyFocused?.focus?.()
    }
  }, [isOpen, onClose])

  return ref
}
