'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

export default function MyTransactionsPage() {
  const { user } = useUser()
  const router = useRouter()
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'renter' | 'owner'>('renter')
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  const handleDownloadInvoice = async (transactionId: string) => {
    setDownloadingId(transactionId)
    
    try {
      const response = await fetch(`http://localhost:8001/api/download-rental-invoice?transaction_id=${transactionId}`)
      
      if (!response.ok) {
        throw new Error('Failed to download invoice')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `FarmWise_Rental_Invoice_${transactionId}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      showMessage('success', 'Invoice downloaded successfully!')
    } catch (error) {
      console.error('Error downloading invoice:', error)
      showMessage('error', 'Failed to download invoice. Please try again.')
    } finally {
      setDownloadingId(null)
    }
  }

  useEffect(() => {
    if (user) {
      fetchTransactions()
    }
  }, [user])

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }

  const fetchTransactions = async () => {
    if (!user) return

    try {
      console.log('Fetching transactions for user:', user.id)
      const response = await fetch(`http://localhost:8004/api/transactions/user/${user.id}`)
      const data = await response.json()
      
      console.log('Transactions response:', data)
      
      if (data.success) {
        setTransactions(data.transactions || [])
        console.log('Loaded transactions:', data.transactions?.length || 0)
      } else {
        showMessage('error', 'Failed to load transactions')
      }
    } catch (error) {
      console.error('Error fetching transactions:', error)
      showMessage('error', 'Failed to load transactions')
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const colors: any = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      confirmed: 'bg-blue-100 text-blue-800 border-blue-300',
      completed: 'bg-green-100 text-green-800 border-green-300',
      cancelled: 'bg-red-100 text-red-800 border-red-300'
    }

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${colors[status] || colors.pending}`}>
        {String(status).charAt(0).toUpperCase() + String(status).slice(1)}
      </span>
    )
  }

  const asRenter = transactions.filter(t => t.userRole === 'renter')
  const asOwner = transactions.filter(t => t.userRole === 'owner')

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl">
        <div className="bg-white rounded-lg shadow-lg border border-yellow-500/20 p-8 text-center">
          <h2 className="text-2xl font-bold mb-2">Authentication Required</h2>
          <p className="text-gray-600">Please sign in to view your transactions</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading transactions...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-600 to-green-600 bg-clip-text text-transparent mb-2">
            My Transactions
          </h1>
          <p className="text-gray-600">View and manage your rental bookings</p>
        </div>

        {/* Back Button */}
        <div className="mb-6">
          <button
            onClick={() => router.push('/market-rentals')}
            className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 rounded-lg transition-colors shadow-sm"
          >
            <i className="fas fa-arrow-left"></i>
            <span>Back to Market Rentals</span>
          </button>
        </div>

        {/* Success/Error Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
            {message.text}
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('renter')}
                className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
                  activeTab === 'renter'
                    ? 'border-b-2 border-yellow-600 text-yellow-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                🛒 As Renter ({asRenter.length})
              </button>
              <button
                onClick={() => setActiveTab('owner')}
                className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
                  activeTab === 'owner'
                    ? 'border-b-2 border-green-600 text-green-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                📦 As Owner ({asOwner.length})
              </button>
            </div>
          </div>

          {/* AS RENTER Tab */}
          {activeTab === 'renter' && (
            <div className="p-6">
              {asRenter.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-6xl mb-4">🛒</div>
                  <p className="text-gray-600 text-lg mb-2">No rental bookings yet</p>
                  <p className="text-gray-500 text-sm mb-4">Browse equipment and make your first booking!</p>
                  <button
                    onClick={() => window.location.href = '/market-rentals/browse'}
                    className="px-6 py-2 bg-gradient-to-r from-yellow-600 to-green-600 text-white rounded-lg hover:from-yellow-700 hover:to-green-700 transition-colors"
                  >
                    Browse Equipment
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {asRenter.map((transaction) => (
                    <div key={String(transaction._id)} className="border border-yellow-500/20 rounded-lg p-6 hover:shadow-md transition-shadow bg-white">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold mb-2">{String(transaction.equipmentName || 'Equipment')}</h3>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium border border-gray-300">
                              {String(transaction.category || 'N/A')}
                            </span>
                            {getStatusBadge(transaction.status)}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDownloadInvoice(String(transaction._id))}
                            disabled={downloadingId === String(transaction._id)}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                            title="Download Invoice"
                          >
                            {downloadingId === String(transaction._id) ? (
                              <>
                                <i className="fas fa-spinner fa-spin mr-1"></i>
                                Downloading...
                              </>
                            ) : (
                              <>
                                <i className="fas fa-file-pdf mr-1"></i>
                                Invoice
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setSelectedTransaction(transaction)
                              setShowDetailsModal(true)
                            }}
                            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            View Details
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500 text-xs mb-1">Owner</p>
                          <p className="font-medium">{String(transaction.ownerName || 'N/A')}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs mb-1">Duration</p>
                          <p className="font-medium">{Number(transaction.totalDays) || 0} day(s)</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs mb-1">Total Price</p>
                          <p className="font-medium text-green-600">₹{Number(transaction.totalPrice) || 0}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs mb-1">Booked On</p>
                          <p className="font-medium">{new Date(transaction.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* AS OWNER Tab */}
          {activeTab === 'owner' && (
            <div className="p-6">
              {asOwner.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-6xl mb-4">📦</div>
                  <p className="text-gray-600 text-lg mb-2">No booking requests yet</p>
                  <p className="text-gray-500 text-sm mb-4">Post your equipment to start receiving bookings!</p>
                  <button
                    onClick={() => window.location.href = '/market-rentals/post'}
                    className="px-6 py-2 bg-gradient-to-r from-yellow-600 to-green-600 text-white rounded-lg hover:from-yellow-700 hover:to-green-700 transition-colors"
                  >
                    Post Equipment
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {asOwner.map((transaction) => (
                    <div key={String(transaction._id)} className="border border-yellow-500/20 rounded-lg p-6 hover:shadow-md transition-shadow bg-white">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold mb-2">{String(transaction.equipmentName || 'Equipment')}</h3>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium border border-gray-300">
                              {String(transaction.category || 'N/A')}
                            </span>
                            {getStatusBadge(transaction.status)}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDownloadInvoice(String(transaction._id))}
                            disabled={downloadingId === String(transaction._id)}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                            title="Download Invoice"
                          >
                            {downloadingId === String(transaction._id) ? (
                              <>
                                <i className="fas fa-spinner fa-spin mr-1"></i>
                                Downloading...
                              </>
                            ) : (
                              <>
                                <i className="fas fa-file-pdf mr-1"></i>
                                Invoice
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setSelectedTransaction(transaction)
                              setShowDetailsModal(true)
                            }}
                            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            View Details
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500 text-xs mb-1">Renter</p>
                          <p className="font-medium">{String(transaction.renterName || 'N/A')}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs mb-1">Duration</p>
                          <p className="font-medium">{Number(transaction.totalDays) || 0} day(s)</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs mb-1">Total Price</p>
                          <p className="font-medium text-green-600">₹{Number(transaction.totalPrice) || 0}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs mb-1">Requested On</p>
                          <p className="font-medium">{new Date(transaction.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Transaction Details Modal */}
        {showDetailsModal && selectedTransaction && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Transaction Details</h2>
                    <p className="text-gray-600 text-sm">Complete information about this rental booking</p>
                  </div>
                  <button
                    onClick={() => setShowDetailsModal(false)}
                    className="text-gray-400 hover:text-gray-600 text-2xl"
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Equipment</p>
                    <p className="font-medium">{String(selectedTransaction.equipmentName || 'N/A')}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Category</p>
                    <p className="font-medium">{String(selectedTransaction.category || 'N/A')}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Status</p>
                    {getStatusBadge(selectedTransaction.status)}
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Payment Status</p>
                    <p className="font-medium">{String(selectedTransaction.paymentStatus || 'Pending')}</p>
                  </div>
                </div>

                {/* Rental Period */}
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">Rental Period</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-gray-500 text-sm mb-1">Start Date</p>
                      <p className="font-medium">{new Date(selectedTransaction.startDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm mb-1">End Date</p>
                      <p className="font-medium">{new Date(selectedTransaction.endDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm mb-1">Total Days</p>
                      <p className="font-medium">{Number(selectedTransaction.totalDays) || 0} day(s)</p>
                    </div>
                  </div>
                </div>

                {/* Pricing */}
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">Pricing</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-gray-500 text-sm mb-1">Price per Day</p>
                      <p className="font-medium">₹{Number(selectedTransaction.pricePerDay) || 0}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm mb-1">Total Price</p>
                      <p className="font-medium text-green-600 text-xl">₹{Number(selectedTransaction.totalPrice) || 0}</p>
                    </div>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">
                    {selectedTransaction.userRole === 'renter' ? 'Owner Contact' : 'Renter Contact'}
                  </h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">👤</span>
                      <span>
                        {selectedTransaction.userRole === 'renter' 
                          ? String(selectedTransaction.ownerName || 'N/A')
                          : String(selectedTransaction.renterName || 'N/A')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">📧</span>
                      <span>
                        {selectedTransaction.userRole === 'renter' 
                          ? String(selectedTransaction.ownerEmail || 'N/A')
                          : String(selectedTransaction.renterEmail || 'N/A')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">📞</span>
                      <span>
                        {selectedTransaction.userRole === 'renter' 
                          ? String(selectedTransaction.ownerPhone || 'N/A')
                          : String(selectedTransaction.renterPhone || 'N/A')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {selectedTransaction.notes && (
                  <div className="border-t pt-4">
                    <p className="text-gray-500 text-sm mb-1">Notes</p>
                    <p className="text-sm">{String(selectedTransaction.notes)}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
