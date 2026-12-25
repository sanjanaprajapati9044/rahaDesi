export function scrollToSection(id) {
  const target = document.getElementById(id.replace('#', ''))
  if (!target) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(null, '', `#${target.id}`)
}
