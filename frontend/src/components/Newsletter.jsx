import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send } from 'lucide-react'
import { subscribeNewsletter } from '../services/api.js'
import { useShop } from '../context/ShopContext.jsx'
import Button from './Button.jsx'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState({ state: 'idle', message: '' })
  const { notify } = useShop()

  const handleSubmit = async (event) => {
    event.preventDefault()
    const value = email.trim()
    if (!EMAIL_PATTERN.test(value)) {
      setStatus({ state: 'error', message: 'Please enter a valid email address.' })
      return
    }
    setStatus({ state: 'loading', message: '' })
    try {
      const data = await subscribeNewsletter(value)
      setStatus({ state: 'success', message: data.message || 'धन्यवाद! You are subscribed.' })
      setEmail('')
      notify('Subscribed to RAHA DESI updates')
    } catch (error) {
      setStatus({
        state: 'error',
        message: error.response?.data?.message || 'Could not subscribe right now. Please try again.',
      })
    }
  }

  return (
    <section className="relative overflow-hidden bg-brand py-20">
      <div className="jaali pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative mx-auto flex max-w-2xl flex-col items-center gap-6 px-4 text-center sm:px-6"
      >
        <p className="ornament text-xs font-semibold uppercase tracking-[0.3em]">Newsletter</p>
        <h2 className="text-balance text-3xl text-ivory sm:text-4xl">Get Updates &amp; Offers</h2>
        <p className="text-pretty text-cream/80">नए उत्पाद, त्योहारों के ऑफ़र और देसी रेसिपी – सीधे आपके इनबॉक्स में।</p>
        <form onSubmit={handleSubmit} noValidate className="flex w-full flex-col gap-3 sm:flex-row">
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={status.state === 'error'}
            aria-describedby="newsletter-status"
            className="h-12 flex-1 rounded-full border border-gold/50 bg-forest/50 px-6 text-ivory placeholder:text-cream/50 focus:border-gold focus:outline-none"
          />
          <Button type="submit" disabled={status.state === 'loading'} className="h-12">
            {status.state === 'loading' ? 'Subscribing…' : 'Subscribe'}
            <Send className="size-4" aria-hidden="true" />
          </Button>
        </form>
        <p
          id="newsletter-status"
          role="status"
          className={`min-h-6 text-sm ${status.state === 'error' ? 'text-gold-light' : 'text-cream'}`}
        >
          {status.message}
        </p>
      </motion.div>
    </section>
  )
}
