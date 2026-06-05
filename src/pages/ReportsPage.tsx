import { useState } from 'react'
import { reportAPI } from '../lib/api'
import { toast } from 'sonner'
import { FileSpreadsheet, Download, Package, ShoppingCart, Calendar } from 'lucide-react'

function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  window.URL.revokeObjectURL(url)
}

export default function ReportsPage() {
  const [loadingInventory, setLoadingInventory] = useState(false)
  const [loadingOrders, setLoadingOrders] = useState(false)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const downloadInventory = async () => {
    setLoadingInventory(true)
    try {
      const res = await reportAPI.downloadInventoryExcel()
      downloadBlob(res.data, `inventory-report-${new Date().toISOString().split('T')[0]}.xlsx`)
      toast.success('Inventory report downloaded')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoadingInventory(false)
    }
  }

  const downloadOrders = async () => {
    setLoadingOrders(true)
    try {
      const params: { from?: string; to?: string } = {}
      if (dateFrom) params.from = dateFrom
      if (dateTo) params.to = dateTo
      const res = await reportAPI.downloadOrdersExcel(params)
      downloadBlob(res.data, `orders-report-${new Date().toISOString().split('T')[0]}.xlsx`)
      toast.success('Orders report downloaded')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoadingOrders(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="text-sm text-gray-500 mt-0.5">Download Excel reports for inventory and orders</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {/* Inventory Report */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
              <Package className="h-6 w-6 text-indigo-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-base font-semibold text-gray-900">Inventory Report</h2>
              <p className="text-sm text-gray-500 mt-1">
                Export a complete snapshot of your current inventory — all products with stock levels,
                prices, and values.
              </p>
              <div className="mt-4 flex items-center gap-3 text-xs text-gray-400">
                <div className="flex items-center gap-1.5">
                  <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
                  Excel (.xlsx)
                </div>
                <span>•</span>
                <span>Current snapshot</span>
              </div>
            </div>
            <button
              onClick={downloadInventory}
              disabled={loadingInventory}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2.5 rounded-xl transition-colors disabled:opacity-50 text-sm shrink-0"
            >
              {loadingInventory ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              {loadingInventory ? 'Generating...' : 'Download'}
            </button>
          </div>
        </div>

        {/* Orders Report */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
              <ShoppingCart className="h-6 w-6 text-emerald-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-base font-semibold text-gray-900">Orders Report</h2>
              <p className="text-sm text-gray-500 mt-1">
                Export all orders with customer details, items, amounts, and payment status.
                Filter by date range for a specific period.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1.5 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    From Date
                  </label>
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1.5 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    To Date
                  </label>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
              </div>

              <div className="mt-3 flex items-center gap-3 text-xs text-gray-400">
                <div className="flex items-center gap-1.5">
                  <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
                  Excel (.xlsx)
                </div>
                <span>•</span>
                <span>{dateFrom || dateTo ? 'Filtered by date' : 'All time'}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={downloadOrders}
              disabled={loadingOrders}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-xl transition-colors disabled:opacity-50 text-sm"
            >
              {loadingOrders ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              {loadingOrders ? 'Generating...' : 'Download Orders Report'}
            </button>
          </div>
        </div>

        {/* Info box */}
        <div className="bg-indigo-50 rounded-2xl border border-indigo-100 p-5">
          <div className="flex items-start gap-3">
            <FileSpreadsheet className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-indigo-900">About Reports</p>
              <p className="text-xs text-indigo-600 mt-1 leading-relaxed">
                All reports are generated in Excel format (.xlsx) with professional styling,
                formatted headers, and auto-sized columns. Reports are generated in real-time
                from live data.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
