import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { orderAPI, invoiceAPI } from '../../lib/api'
import { toast } from 'sonner'
import { ArrowLeft, Printer, Package } from 'lucide-react'

const STATUS_COLORS = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  processing: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  shipped: 'bg-purple-50 text-purple-700 border-purple-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
}

const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded']

export default function OrderDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [updatingPayment, setUpdatingPayment] = useState(false)

  useEffect(() => {
    orderAPI.getById(id)
      .then(res => setOrder(res.data.data))
      .catch(err => { toast.error(err.message); navigate('/orders') })
      .finally(() => setLoading(false))
  }, [id])

  const handleStatusChange = async (newStatus) => {
    setUpdatingStatus(true)
    try {
      const res = await orderAPI.updateStatus(id, newStatus)
      setOrder(res.data.data)
      toast.success('Status updated')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handlePaymentChange = async (newPayment) => {
    setUpdatingPayment(true)
    try {
      const res = await orderAPI.updatePayment(id, newPayment)
      setOrder(res.data.data)
      toast.success('Payment status updated')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setUpdatingPayment(false)
    }
  }

  const openInvoice = () => {
    window.open(invoiceAPI.previewUrl(id), '_blank')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    )
  }

  if (!order) return null

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <ArrowLeft className="h-5 w-5 text-gray-500" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Order {order.invoiceNumber}</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {new Date(order.createdAt).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
        <button
          onClick={openInvoice}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <Printer className="h-4 w-4" />
          Invoice
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: items + address */}
        <div className="lg:col-span-2 space-y-4">
          {/* Items */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Order Items</h2>
            <div className="space-y-3">
              {order.items?.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  {item.product?.images?.[0] ? (
                    <img
                      src={`http://localhost:5000/uploads/${item.product.images[0]}`}
                      alt={item.name}
                      className="h-14 w-14 rounded-xl object-cover border border-gray-100"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                      <Package className="h-6 w-6 text-gray-300" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{item.name}</p>
                    <p className="text-xs text-gray-400">Qty: {item.quantity} × ₹{item.price?.toLocaleString('en-IN')}</p>
                  </div>
                  <p className="font-semibold text-gray-900 text-sm">
                    ₹{(item.quantity * item.price)?.toLocaleString('en-IN')}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span>₹{order.subtotal?.toLocaleString('en-IN') || order.totalAmount?.toLocaleString('en-IN')}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount</span>
                  <span>-₹{order.discount?.toLocaleString('en-IN')}</span>
                </div>
              )}
              {order.shippingCharge > 0 && (
                <div className="flex justify-between text-gray-500">
                  <span>Shipping</span>
                  <span>₹{order.shippingCharge?.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100">
                <span>Total</span>
                <span>₹{order.totalAmount?.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          {order.shippingAddress && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">Shipping Address</h2>
              <div className="text-sm text-gray-600 space-y-0.5">
                <p className="font-medium text-gray-900">{order.shippingAddress.name}</p>
                <p>{order.shippingAddress.street}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
                <p>{order.shippingAddress.country}</p>
                {order.shippingAddress.phone && <p>📞 {order.shippingAddress.phone}</p>}
              </div>
            </div>
          )}
        </div>

        {/* Right: status controls */}
        <div className="space-y-4">
          {/* Customer */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">Customer</h2>
            <div className="text-sm">
              <p className="font-medium text-gray-900">{order.user?.name}</p>
              <p className="text-gray-400 text-xs mt-0.5">{order.user?.email}</p>
              {order.user?.phone && <p className="text-gray-400 text-xs">{order.user?.phone}</p>}
            </div>
          </div>

          {/* Order Status */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-3">
            <h2 className="text-sm font-semibold text-gray-900">Order Status</h2>
            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold border capitalize ${STATUS_COLORS[order.status] || ''}`}>
              {order.status}
            </span>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Update Status</label>
              <select
                value={order.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={updatingStatus}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white disabled:opacity-50"
              >
                {ORDER_STATUSES.map(s => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Payment Status */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-3">
            <h2 className="text-sm font-semibold text-gray-900">Payment</h2>
            <div className="text-sm text-gray-600">
              <p><span className="text-gray-400">Method:</span> {order.paymentMethod || 'COD'}</p>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Payment Status</label>
              <select
                value={order.paymentStatus}
                onChange={(e) => handlePaymentChange(e.target.value)}
                disabled={updatingPayment}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white disabled:opacity-50"
              >
                {PAYMENT_STATUSES.map(s => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
