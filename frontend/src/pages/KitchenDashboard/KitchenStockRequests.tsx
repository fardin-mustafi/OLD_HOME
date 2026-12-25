import { useState, type FormEvent } from 'react'
import { ShoppingBasket, Plus, Clock, Eye, Check, X, PackageCheck } from 'lucide-react'
import KitchenModal from './KitchenModal'
import {
  initialInventory,
  initialRequests,
  INVENTORY_STORAGE_KEY,
  REQUESTS_STORAGE_KEY,
  type InventoryItem,
  type RequestStatus,
  type StockRequest,
  useKitchenData
} from './kitchenData'
import './KitchenStockRequests.css'

type RequestForm = Pick<StockRequest, 'item' | 'quantity' | 'unit' | 'reason'>

const emptyForm: RequestForm = { item: '', quantity: 1, unit: 'kg', reason: '' }

export default function KitchenStockRequests({ admin = false }: { admin?: boolean }) {
  const [requests, setRequests] = useKitchenData(REQUESTS_STORAGE_KEY, initialRequests)
  const [inventory, setInventory] = useKitchenData(INVENTORY_STORAGE_KEY, initialInventory)
  const [showForm, setShowForm] = useState(false)
  const [viewing, setViewing] = useState<StockRequest | null>(null)
  const [rejecting, setRejecting] = useState<StockRequest | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [processingId, setProcessingId] = useState<string | null>(null)
  const [form, setForm] = useState<RequestForm>({ ...emptyForm })

  const createRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const request: StockRequest = {
      id: `request-${Date.now()}`,
      ...form,
      item: form.item.trim(),
      unit: form.unit.trim(),
      reason: form.reason.trim(),
      status: 'Pending',
      createdAt: new Date().toISOString()
    }
    setRequests([request, ...requests])
    setForm({ ...emptyForm })
    setShowForm(false)
  }

  const updateStatus = (request: StockRequest, status: RequestStatus, reason?: string) => {
    setRequests(requests.map(current => current.id === request.id
      ? { ...current, status, ...(reason ? { rejectionReason: reason } : {}) }
      : current))
  }

  const markReceived = (request: StockRequest) => {
    if (request.status !== 'Approved' || processingId === request.id) return
    setProcessingId(request.id)

    const existing = inventory.find(item =>
      item.name.trim().toLowerCase() === request.item.trim().toLowerCase() &&
      item.unit.trim().toLowerCase() === request.unit.trim().toLowerCase()
    )
    const updatedInventory: InventoryItem[] = existing
      ? inventory.map(item => item.id === existing.id
        ? { ...item, quantity: item.quantity + request.quantity }
        : item)
      : [{
          id: `item-${Date.now()}`,
          name: request.item,
          category: 'Other',
          quantity: request.quantity,
          unit: request.unit,
          minimumStock: 0
        }, ...inventory]

    setInventory(updatedInventory)
    updateStatus(request, 'Received')
    setProcessingId(null)
  }

  const rejectRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!rejecting || !rejectionReason.trim()) return
    updateStatus(rejecting, 'Rejected', rejectionReason.trim())
    setRejecting(null)
    setRejectionReason('')
  }

  return (
    <div className="ks-page">
      <div className="ks-heading">
        <div>
          <span>{admin ? 'MEAL MANAGEMENT' : 'SUPPLY MANAGEMENT'}</span>
          <h1>{admin ? 'Stock Request Approval' : 'Food Stock & Requests'}</h1>
          <p>{admin ? 'Review requests and record received stock.' : 'Request ingredients and track approvals.'}</p>
        </div>
        {!admin && <button type="button" onClick={() => setShowForm(true)}><Plus size={16} />New Request</button>}
      </div>
      <section className="ks-card">
        <div className="ks-card-head">
          <div><ShoppingBasket size={20} /><h3>{admin ? 'Request History' : 'Stock Requests'}</h3></div>
          <b>{requests.filter(request => request.status === 'Pending').length} Pending</b>
        </div>
        {requests.length > 0 ? requests.map(request => (
          <article className="ks-row" key={request.id}>
            <div className="ks-icon"><Clock size={18} /></div>
            <div className="ks-row-info">
              <strong>{request.item}</strong>
              <span>{request.quantity} {request.unit} | {new Date(request.createdAt).toLocaleDateString()}</span>
            </div>
            <b className={`ks-status ${request.status.toLowerCase()}`}>{request.status}</b>
            <button type="button" className="ks-details" onClick={() => setViewing(request)}><Eye size={14} />Details</button>
            {admin && (
              <div className="ks-request-actions">
                {request.status === 'Pending' && (
                  <>
                    <button type="button" onClick={() => updateStatus(request, 'Approved')} aria-label={`Approve ${request.item} request`}><Check size={14} />Approve</button>
                    <button type="button" className="reject" onClick={() => { setRejecting(request); setRejectionReason('') }} aria-label={`Reject ${request.item} request`}><X size={14} />Reject</button>
                  </>
                )}
                {request.status === 'Approved' && (
                  <button type="button" onClick={() => markReceived(request)} disabled={processingId === request.id}>
                    <PackageCheck size={14} />{processingId === request.id ? 'Saving...' : 'Mark Received'}
                  </button>
                )}
              </div>
            )}
          </article>
        )) : <p className="ks-empty">No stock requests have been submitted.</p>}
      </section>

      {showForm && (
        <KitchenModal title="New Stock Request" section="FOOD STOCK" onClose={() => setShowForm(false)}>
          <form onSubmit={createRequest}>
            <div className="km-form-grid">
              <label>Food Item *<input required value={form.item} onChange={event => setForm({ ...form, item: event.target.value })} placeholder="Enter item name" /></label>
              <label>Requested Quantity *<input required type="number" min="0.01" step="any" value={form.quantity} onChange={event => setForm({ ...form, quantity: Number(event.target.value) })} /></label>
              <label>Unit *<input required value={form.unit} onChange={event => setForm({ ...form, unit: event.target.value })} placeholder="e.g. kg, litres, pcs" /></label>
              <label className="km-full-field">Reason *<textarea required value={form.reason} onChange={event => setForm({ ...form, reason: event.target.value })} placeholder="Why is this stock needed?" /></label>
            </div>
            <div className="km-modal-actions"><button type="button" className="km-cancel" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="km-submit"><Plus size={16} />Submit Request</button></div>
          </form>
        </KitchenModal>
      )}

      {viewing && (
        <KitchenModal title="Stock Request Details" section="REQUEST HISTORY" onClose={() => setViewing(null)}>
          <div className="km-view-grid">
            <div className="km-view-item"><span>Food Item</span><strong>{viewing.item}</strong></div>
            <div className="km-view-item"><span>Quantity</span><strong>{viewing.quantity} {viewing.unit}</strong></div>
            <div className="km-view-item"><span>Status</span><strong>{viewing.status}</strong></div>
            <div className="km-view-item"><span>Submitted</span><strong>{new Date(viewing.createdAt).toLocaleString()}</strong></div>
            <div className="km-view-item km-full-field"><span>Reason</span><strong>{viewing.reason}</strong></div>
            {viewing.rejectionReason && <div className="km-view-item km-full-field"><span>Rejection Reason</span><strong>{viewing.rejectionReason}</strong></div>}
          </div>
          <div className="km-modal-actions"><button type="button" className="km-cancel" onClick={() => setViewing(null)}>Close</button></div>
        </KitchenModal>
      )}

      {rejecting && (
        <KitchenModal title="Reject Stock Request" section="REQUEST REVIEW" onClose={() => setRejecting(null)}>
          <form onSubmit={rejectRequest}>
            <div className="km-form-grid">
              <label className="km-full-field">Reason for rejection *
                <textarea required value={rejectionReason} onChange={event => setRejectionReason(event.target.value)} placeholder="Explain why this request is being rejected" />
              </label>
            </div>
            <div className="km-modal-actions"><button type="button" className="km-cancel" onClick={() => setRejecting(null)}>Cancel</button><button type="submit" className="km-submit">Confirm Rejection</button></div>
          </form>
        </KitchenModal>
      )}
    </div>
  )
}
