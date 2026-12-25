import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import { useShop } from '../context/ShopContext.jsx'

export default function Toast() {
  const { toast } = useShop()

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 lg:bottom-6" role="status" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.p
            key={toast.id}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24 }}
            className="flex items-center gap-2 rounded-full border border-gold/40 bg-forest px-5 py-3 text-sm font-medium text-ivory shadow-xl"
          >
            <CheckCircle2 className="size-4 text-gold" aria-hidden="true" />
            {toast.message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
