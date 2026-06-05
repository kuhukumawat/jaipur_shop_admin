import { useEffect, useState, useCallback } from 'react'
import { inventoryAPI } from '../lib/api'
import { toast } from 'sonner'
import { Boxes, AlertTriangle, TrendingUp, TrendingDown, X } from 'lucide-react'
import { useForm } from 'react-hook-form'

function AdjustModal({ product, onClose, onSuccess }) {
  const { register, handleSubmit, formState: { errors } } = useForm()
  const [loading, setLoading] = useState(false)

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await inventoryAPI.adjustStock({
        productId: product._id,
        quantity: parseInt(data.quantity),
        type: data.type,
        reason: data.reason,
      })
      toast.success('Stock adjusted successfully')
      onSuccess()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900">Adjust Stock</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="mb-4 p-3 bg-gray-50 rounded-xl">
          <p className="text-sm font-medium text-gray-900">{product.name}</p>
          <p className="text-xs text-gray-500 mt-0.5">Current stock: <span className="font-semibold text-gray-800">{product.stock}</span></p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Adjustment Type</label>
            <select
              {...register('type', { required: true })}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
            >
              <option value="add">Add Stock (+)</option>
              <option value="remove">Remove Stock (−)</option>
              <option value="set">Set Exact Value</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Quantity</label>
            <input
              type="number"
              {...register('quantity', { required: 'Quantity required', min: { value: 1, message: 'Min 1' } })}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              placeholder="Enter quantity"
            />
            {errors.quantity?.message && <p className="mt-1 text-xs text-red-600">{String(errors.quantity.message)}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Reason</label>
            <input
              {...register('reason')}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              placeholder="e.g. New stock received, damage, etc."
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
            >
              {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />}
              {loading ? 'Adjusting...' : 'Apply Adjustment'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function InventoryPage() {
  const [overview, setOverview] = useState([])
  const [lowStock, setLowStock] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [adjustProduct, setAdjustProduct] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [ovRes, lowRes, txRes] = await Promise.all([
        inventoryAPI.getOverview(),
        inventoryAPI.getLowStock(),
        inventoryAPI.getTransactions({ limit: 20 }),
      ])
      setOverview(ovRes.data.data || [])
      setLowStock(lowRes.data.data || [])
      setTransactions(txRes.data.data?.transactions || [])
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const handleAdjustSuccess = () => {
    setAdjustProduct(null)
    fetchData()
  }

  const totalValue = overview.reduce((sum, p) => sum + (p.stock * p.price), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage and track your stock levels</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Boxes className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Products</p>
              <p className="text-xl font-bold text-gray-900">{overview.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Low Stock Items</p>
              <p className="text-xl font-bold text-gray-900">{lowStock.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-emerald-500" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Inventory Value</p>
              <p className="text-xl font-bold text-gray-900">₹{totalValue.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {['overview', 'low-stock', 'transactions'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'overview' ? 'All Products' : tab === 'low-stock' ? `Low Stock (${lowStock.length})` : 'Transactions'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="text-left px-4 py-3 font-medium text-gray-500">Product</th>
                      <th className="text-right px-4 py-3 font-medium text-gray-500">Price</th>
                      <th className="text-right px-4 py-3 font-medium text-gray-500">Stock</th>
                      <th className="text-right px-4 py-3 font-medium text-gray-500">Min Stock</th>
                      <th className="text-right px-4 py-3 font-medium text-gray-500">Value</th>
                      <th className="text-right px-4 py-3 font-medium text-gray-500">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {overview.map((p) => (
                      <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-900">{p.name}</p>
                        </td>
                        <td className="px-4 py-3 text-right text-gray-600">₹{p.price?.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3 text-right">
                          <span className={`font-semibold ${p.stock <= (p.minStock || 10) ? 'text-red-600' : 'text-gray-900'}`}>
                            {p.stock}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-gray-400">{p.minStock || 10}</td>
                        <td className="px-4 py-3 text-right text-gray-600">₹{(p.stock * p.price)?.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setAdjustProduct(p)}
                            className="px-3 py-1.5 text-xs font-medium bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                          >
                            Adjust
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'low-stock' && (
            <div className="bg-white rounded-2xl border border-amber-100 shadow-sm overflow-hidden">
              {lowStock.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                  <AlertTriangle className="h-10 w-10 mb-2 opacity-30" />
                  <p className="text-sm">All products have sufficient stock</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-amber-50 border-b border-amber-100">
                      <tr>
                        <th className="text-left px-4 py-3 font-medium text-amber-800">Product</th>
                        <th className="text-right px-4 py-3 font-medium text-amber-800">Current Stock</th>
                        <th className="text-right px-4 py-3 font-medium text-amber-800">Min Required</th>
                        <th className="text-right px-4 py-3 font-medium text-amber-800">Shortage</th>
                        <th className="text-right px-4 py-3 font-medium text-amber-800">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-amber-50">
                      {lowStock.map((p) => (
                        <tr key={p._id} className="hover:bg-amber-50/50 transition-colors">
                          <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                          <td className="px-4 py-3 text-right text-red-600 font-semibold">{p.stock}</td>
                          <td className="px-4 py-3 text-right text-gray-500">{p.minStock || 10}</td>
                          <td className="px-4 py-3 text-right text-amber-700 font-medium">
                            {Math.max(0, (p.minStock || 10) - p.stock)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => setAdjustProduct(p)}
                              className="px-3 py-1.5 text-xs font-medium bg-amber-100 text-amber-700 hover:bg-amber-200 rounded-lg transition-colors"
                            >
                              Restock
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {transactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                  <Boxes className="h-10 w-10 mb-2 opacity-30" />
                  <p className="text-sm">No transactions yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="text-left px-4 py-3 font-medium text-gray-500">Product</th>
                        <th className="text-center px-4 py-3 font-medium text-gray-500">Type</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-500">Before</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-500">Change</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-500">After</th>
                        <th className="text-left px-4 py-3 font-medium text-gray-500">Reason</th>
                        <th className="text-left px-4 py-3 font-medium text-gray-500">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {transactions.map((tx) => (
                        <tr key={tx._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 font-medium text-gray-900">
                            {tx.product?.name || '—'}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                              tx.type === 'add' ? 'bg-emerald-50 text-emerald-700' :
                              tx.type === 'remove' ? 'bg-red-50 text-red-700' :
                              tx.type === 'sale' ? 'bg-blue-50 text-blue-700' :
                              'bg-gray-100 text-gray-600'
                            }`}>
                              {tx.type === 'add' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                              {tx.type}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right text-gray-500">{tx.beforeStock}</td>
                          <td className="px-4 py-3 text-right font-semibold">
                            <span className={tx.quantity >= 0 && tx.type !== 'remove' && tx.type !== 'sale' ? 'text-emerald-600' : 'text-red-600'}>
                              {tx.type === 'add' ? '+' : '-'}{Math.abs(tx.quantity)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-gray-900">{tx.afterStock}</td>
                          <td className="px-4 py-3 text-gray-500 text-xs">{tx.reason || '—'}</td>
                          <td className="px-4 py-3 text-xs text-gray-400">
                            {new Date(tx.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {adjustProduct && (
        <AdjustModal
          product={adjustProduct}
          onClose={() => setAdjustProduct(null)}
          onSuccess={handleAdjustSuccess}
        />
      )}
    </div>
  )
}
