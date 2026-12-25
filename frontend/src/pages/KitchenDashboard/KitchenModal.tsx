import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import './KitchenModal.css'

interface KitchenModalProps {
  title: string
  section: string
  onClose: () => void
  children: ReactNode
}

export default function KitchenModal({
  title,
  section,
  onClose,
  children
}: KitchenModalProps) {
  return (
    <div className="km-backdrop" onMouseDown={onClose}>
      <section
        className="km-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="km-modal-title"
        onMouseDown={event => event.stopPropagation()}
      >
        <header className="km-modal-heading">
          <div>
            <span>{section}</span>
            <h2 id="km-modal-title">{title}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog">
            <X size={20} />
          </button>
        </header>
        {children}
      </section>
    </div>
  )
}
