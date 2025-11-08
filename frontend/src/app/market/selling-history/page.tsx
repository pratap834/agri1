'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

interface TransactionRecord {
  _id?: string  // Transaction ID for invoice download
  crop: string
  quantity: number
  totalPrice: number
  pricePerKg: number
  buyerName: string
  sellerName: string
  date: string
  type: 'bought'
  typeLabel: string
  amountClass: string
  icon: string
}

export default function SellingHistoryPage() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  
  const [history, setHistory] = useState<TransactionRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  const handleDownloadInvoice = async (transactionId: string) => {
    if (!transactionId) {
      alert('Transaction ID not available')
      return
    }

    setDownloadingId(transactionId)
    
    try {
      const response = await fetch(`http://localhost:8001/api/download-crop-invoice?transaction_id=${transactionId}`)
      
      if (!response.ok) {
        throw new Error('Failed to download invoice')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `FarmWise_Crop_Invoice_${transactionId}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Error downloading invoice:', error)
      alert('Failed to download invoice. Please try again.')
    } finally {
      setDownloadingId(null)
    }
  }

  useEffect(() => {
    if (isLoaded && user) {
      fetchSellingHistory()
    }
  }, [isLoaded, user])

  const fetchSellingHistory = async () => {
    if (!user) return

    try {
      setLoading(true)
      setError(null) // Clear previous errors
      
      console.log('🔄 Fetching transaction history for user:', user.id)
      
      const response = await fetch(`http://localhost:8001/api/market/selling-history/${user.id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache'  // Force fresh data
        }
      })
      
      const data = await response.json()
      console.log('📊 Transaction history response:', data)

      if (data.success) {
        setHistory(data.data || [])
        setSummary(data.summary || {})
        console.log(`✅ Loaded ${data.data?.length || 0} transactions`)
      } else {
        setError(data.message || 'Failed to fetch transaction history')
      }
    } catch (error) {
      console.error('❌ Error fetching transaction history:', error)
      setError('Failed to load transaction history')
    } finally {
      setLoading(false)
    }
  }

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2d5016]"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center text-white hover:text-emerald-400 mb-4 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-lg transition-all hover:bg-white/20"
          >
            <i className="fas fa-arrow-left mr-2"></i> Back
          </button>
          <h1 className="text-4xl font-bold text-white mb-2">
            <i className="fas fa-exchange-alt mr-3"></i>Transaction History
          </h1>
          <p className="text-gray-300">Track your crop transactions - both sales and purchases</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/20 border border-red-400/30 backdrop-blur-sm text-red-200">
            <i className="fas fa-exclamation-circle mr-2"></i>
            {error}
          </div>
        )}

        {/* Summary Cards */}
        {summary && history.length > 0 && (
          <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Total Spent */}
            <div className="bg-gradient-to-r from-red-500 to-red-700 rounded-2xl shadow-lg p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90 mb-1">Total Spent</p>
                  <p className="text-3xl font-bold">₹{summary.totalBought.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                  <p className="text-sm opacity-75 mt-2">{summary.totalTransactions} purchases</p>
                </div>
                <i className="fas fa-shopping-cart text-4xl opacity-30"></i>
              </div>
            </div>

            {/* Total Transactions */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-700 rounded-2xl shadow-lg p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90 mb-1">Total Transactions</p>
                  <p className="text-3xl font-bold">{summary.totalTransactions}</p>
                  <p className="text-sm opacity-75 mt-2">Completed purchases</p>
                </div>
                <i className="fas fa-receipt text-4xl opacity-30"></i>
              </div>
            </div>
          </div>
        )}

        {/* History Table */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-white">
              <i className="fas fa-list mr-2"></i>Transaction History
            </h2>
            <button
              onClick={fetchSellingHistory}
              className="px-4 py-2 bg-[#2d5016] text-white rounded-lg hover:bg-[#4a7c59] transition-colors"
            >
              <i className="fas fa-sync mr-2"></i>Refresh
            </button>
          </div>

          {history.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <i className="fas fa-inbox text-6xl mb-4"></i>
              <p className="text-lg">No transaction history found</p>
              <p className="text-sm mt-2">Start buying or selling crops to see your transaction history here</p>
              <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => router.push('/market/trade-crops')}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-lg hover:from-[#1a2f0a] hover:to-[#365a42] transition-all"
                >
                  <i className="fas fa-seedling mr-2"></i>Sell Crops
                </button>
                <button
                  onClick={() => router.push('/market')}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:from-blue-700 hover:to-blue-600 transition-all"
                >
                  <i className="fas fa-shopping-cart mr-2"></i>Buy Crops
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white">
                    <th className="border border-gray-300 p-4 text-left">
                      <i className="fas fa-seedling mr-2"></i>Crop
                    </th>
                    <th className="border border-gray-300 p-4 text-left">
                      <i className="fas fa-weight-hanging mr-2"></i>Quantity (KG)
                    </th>
                    <th className="border border-gray-300 p-4 text-left">
                      <i className="fas fa-rupee-sign mr-2"></i>Total Amount (Rs)
                    </th>
                    <th className="border border-white-300 p-4 text-left">
                      <i className="fas fa-user mr-2"></i>Buyer
                    </th>
                    <th className="border border-white-300 p-4 text-left">
                      <i className="fas fa-user-tie mr-2"></i>Seller
                    </th>
                    <th className="border border-gray-300 p-4 text-left">
                      <i className="fas fa-calendar mr-2"></i>Date
                    </th>
                    <th className="border border-gray-300 p-4 text-center">
                      <i className="fas fa-file-download mr-2"></i>Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((record, index) => (
                    <tr 
                      key={index}
                      className="hover:bg-white/10 transition-colors"
                    >
                      {/* Crop Column */}
                      <td className="border border-gray-300 p-4 font-medium text-white capitalize">
                        {record.crop}
                      </td>
                      
                      {/* Quantity Column */}
                      <td className="border border-gray-300 p-4 text-white">
                        {record.quantity} kg
                      </td>
                      
                      {/* Amount Column */}
                      <td className="border border-gray-300 p-4">
                        <div>
                          <p className="font-semibold text-red-400">
                            ₹{record.totalPrice.toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-400">
                            @ ₹{record.pricePerKg.toFixed(2)}/kg
                          </p>
                        </div>
                      </td>
                      
                      {/* Buyer Column */}
                      <td className="border border-gray-300 p-4 text-white">
                        <div className="flex items-center gap-2">
                          <i className="fas fa-user-circle text-blue-400"></i>
                          <span>{record.buyerName}</span>
                        </div>
                      </td>
                      
                      {/* Seller Column */}
                      <td className="border border-gray-300 p-4 text-white">
                        <div className="flex items-center gap-2">
                          <i className="fas fa-store text-green-400"></i>
                          <span>{record.sellerName}</span>
                        </div>
                      </td>
                      
                      {/* Date Column */}
                      <td className="border border-gray-300 p-4 text-gray-300">
                        {new Date(record.date).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      
                      {/* Actions Column */}
                      <td className="border border-gray-300 p-4 text-center">
                        {record._id ? (
                          <button
                            onClick={() => handleDownloadInvoice(record._id!)}
                            disabled={downloadingId === record._id}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-lg text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Download Invoice"
                          >
                            {downloadingId === record._id ? (
                              <>
                                <i className="fas fa-spinner fa-spin mr-2"></i>
                                Downloading...
                              </>
                            ) : (
                              <>
                                <i className="fas fa-file-pdf mr-2"></i>
                                Invoice
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="text-gray-500 text-sm">N/A</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Additional Stats */}
          {history.length > 0 && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-r from-blue-400 to-blue-600 p-4 rounded-lg text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-90">Total Transactions</p>
                    <p className="text-3xl font-bold">{history.length}</p>
                  </div>
                  <i className="fas fa-exchange-alt text-4xl opacity-50"></i>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-purple-400 to-purple-600 p-4 rounded-lg text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-90">Total Quantity Traded</p>
                    <p className="text-3xl font-bold">
                      {history.reduce((sum, r) => sum + r.quantity, 0).toLocaleString()}
                    </p>
                    <p className="text-xs opacity-75">kg</p>
                  </div>
                  <i className="fas fa-box text-4xl opacity-50"></i>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-orange-400 to-orange-600 p-4 rounded-lg text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-90">Avg Price/KG</p>
                    <p className="text-3xl font-bold">
                      ₹{history.length > 0 ? (history.reduce((sum, r) => sum + r.pricePerKg, 0) / history.length).toFixed(2) : '0.00'}
                    </p>
                  </div>
                  <i className="fas fa-chart-line text-4xl opacity-50"></i>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

