'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter, useSearchParams } from 'next/navigation'

interface CropListing {
  tradeId: string
  farmerName: string
  farmerId: string
  quantity: number
  pricePerKg: number
  msp: number
  listedOn: string
}

interface CropDetails {
  crop: string
  totalQuantity: number
  availableListings: number
  priceRange: {
    min: number
    max: number
    avg: number
  }
  listings: CropListing[]
}

export default function CropDetailsPage() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  const searchParams = useSearchParams()
  const cropName = searchParams.get('crop')
  
  const [details, setDetails] = useState<CropDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [buyingTradeId, setBuyingTradeId] = useState<string | null>(null)

  useEffect(() => {
    if (cropName) {
      fetchCropDetails()
    }
  }, [cropName])

  const fetchCropDetails = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch(`http://localhost:8001/api/market/crop-details/${cropName}`)
      const data = await response.json()

      if (data.success) {
        setDetails(data)
      } else {
        setError(data.message || 'Failed to fetch crop details')
      }
    } catch (error) {
      console.error('Error fetching crop details:', error)
      setError('Failed to load crop details')
    } finally {
      setLoading(false)
    }
  }

  const handleBuyFromSeller = async (listing: CropListing) => {
    if (!user) {
      alert('Please sign in to purchase crops')
      return
    }

    const quantity = prompt(`How many kg would you like to buy? (Available: ${listing.quantity} kg)`)
    if (!quantity) return

    const qtyNum = parseFloat(quantity)
    if (isNaN(qtyNum) || qtyNum <= 0) {
      alert('Please enter a valid quantity')
      return
    }

    if (qtyNum > listing.quantity) {
      alert(`Cannot buy more than available quantity (${listing.quantity} kg)`)
      return
    }

    try {
      setBuyingTradeId(listing.tradeId)
      
      const response = await fetch('http://localhost:8001/api/market/buy-crop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          cropName: cropName,
          quantity: qtyNum,
          buyerName: user.fullName || user.username,
          buyerEmail: user.primaryEmailAddress?.emailAddress
        })
      })

      const data = await response.json()

      if (data.success) {
        alert(`Purchase successful! Total cost: Rs. ${data.data.totalCost}`)
        fetchCropDetails() // Refresh the listings
      } else {
        alert(`Purchase failed: ${data.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error buying crop:', error)
      alert('Failed to complete purchase')
    } finally {
      setBuyingTradeId(null)
    }
  }

  if (!cropName) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">No crop specified</p>
          <button
            onClick={() => router.push('/market/view')}
            className="px-6 py-3 bg-[#2d5016] text-white rounded-lg hover:bg-[#4a7c59]"
          >
            Go to Market View
          </button>
        </div>
      </div>
    )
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
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/')}
            className="flex items-center text-white hover:text-emerald-400 mb-4 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-lg transition-all hover:bg-white/20"
          >
            <i className="fas fa-arrow-left mr-2"></i> Back to Dashboard
          </button>
          <h1 className="text-4xl font-bold text-white mb-2 capitalize">
            <i className="fas fa-leaf mr-3"></i>{cropName} - Market Details
          </h1>
          <p className="text-gray-300">View sellers and purchase directly from farmers</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-100 text-red-800">
            <i className="fas fa-exclamation-circle mr-2"></i>
            {error}
          </div>
        )}

        {details && (
          <>
            {/* Market Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-300">Total Available</h3>
                  <i className="fas fa-boxes text-2xl text-blue-400"></i>
                </div>
                <p className="text-3xl font-bold text-white">
                  {details.totalQuantity.toLocaleString()}
                </p>
                <p className="text-sm text-gray-400">kg</p>
              </div>

              <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-300">Total Sellers</h3>
                  <i className="fas fa-users text-2xl text-emerald-400"></i>
                </div>
                <p className="text-3xl font-bold text-white">
                  {details.availableListings}
                </p>
                <p className="text-sm text-gray-400">farmers</p>
              </div>

              <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-300">Min Price</h3>
                  <i className="fas fa-arrow-down text-2xl text-orange-400"></i>
                </div>
                <p className="text-3xl font-bold text-white">
                  ₹{details.priceRange.min}
                </p>
                <p className="text-sm text-gray-400">per kg</p>
              </div>

              <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-300">Avg Price</h3>
                  <i className="fas fa-chart-line text-2xl text-purple-400"></i>
                </div>
                <p className="text-3xl font-bold text-white">
                  ₹{details.priceRange.avg}
                </p>
                <p className="text-sm text-gray-400">per kg</p>
              </div>
            </div>

            {/* Sellers List */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
              <h2 className="text-2xl font-semibold text-white mb-6">
                <i className="fas fa-store mr-2"></i>Available Sellers
              </h2>

              {details.listings.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <i className="fas fa-box-open text-6xl mb-4"></i>
                  <p className="text-lg">No sellers available for this crop</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {details.listings.map((listing) => (
                    <div
                      key={listing.tradeId}
                      className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6 hover:border-emerald-400/50 transition-all hover:shadow-lg hover:shadow-emerald-500/20"
                    >
                      {/* Seller Info */}
                      <div className="mb-4 pb-4 border-b border-white/20">
                        <div className="flex items-center mb-2">
                          <i className="fas fa-user-circle text-3xl text-emerald-400 mr-3"></i>
                          <div>
                            <h3 className="font-bold text-lg text-white">
                              {listing.farmerName}
                            </h3>
                            <p className="text-xs text-gray-400">
                              Farmer ID: {listing.farmerId.substring(0, 8)}...
                            </p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-300 mt-2">
                          <i className="fas fa-calendar-alt mr-2"></i>
                          Listed on: {listing.listedOn}
                        </p>
                      </div>

                      {/* Crop Details */}
                      <div className="space-y-3 mb-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-300">
                            <i className="fas fa-weight-hanging mr-2"></i>Quantity
                          </span>
                          <span className="font-bold text-white">
                            {listing.quantity} kg
                          </span>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-300">
                            <i className="fas fa-rupee-sign mr-2"></i>Price per kg
                          </span>
                          <span className="font-bold text-emerald-400">
                            ₹{listing.pricePerKg}
                          </span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-300">
                            <i className="fas fa-tag mr-2"></i>MSP
                          </span>
                          <span className="font-bold text-blue-400">
                            ₹{listing.msp}
                          </span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-300">
                            <i className="fas fa-calculator mr-2"></i>Total Value
                          </span>
                          <span className="font-bold text-purple-400">
                            ₹{(listing.quantity * listing.pricePerKg).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Action Button */}
                      <button
                        onClick={() => handleBuyFromSeller(listing)}
                        disabled={buyingTradeId === listing.tradeId}
                        className={`w-full py-3 rounded-lg font-semibold transition-all ${
                          buyingTradeId === listing.tradeId
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-[#1a2f0a] hover:to-[#365a42] text-white'
                        }`}
                      >
                        {buyingTradeId === listing.tradeId ? (
                          <>
                            <i className="fas fa-spinner fa-spin mr-2"></i>
                            Processing...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-shopping-cart mr-2"></i>
                            Buy from this Farmer
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Price Analysis */}
            <div className="mt-8 bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
              <h2 className="text-2xl font-semibold text-white mb-4">
                <i className="fas fa-chart-bar mr-2"></i>Price Analysis
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-emerald-500/10 backdrop-blur-sm border border-emerald-400/30 rounded-lg">
                  <p className="text-sm text-gray-300 mb-2">Minimum Price</p>
                  <p className="text-3xl font-bold text-emerald-400">₹{details.priceRange.min}</p>
                  <p className="text-xs text-gray-400 mt-1">Best deal available</p>
                </div>
                <div className="text-center p-4 bg-blue-500/10 backdrop-blur-sm border border-blue-400/30 rounded-lg">
                  <p className="text-sm text-gray-300 mb-2">Average Price</p>
                  <p className="text-3xl font-bold text-blue-400">₹{details.priceRange.avg}</p>
                  <p className="text-xs text-gray-400 mt-1">Market average</p>
                </div>
                <div className="text-center p-4 bg-orange-500/10 backdrop-blur-sm border border-orange-400/30 rounded-lg">
                  <p className="text-sm text-gray-300 mb-2">Maximum Price</p>
                  <p className="text-3xl font-bold text-orange-400">₹{details.priceRange.max}</p>
                  <p className="text-xs text-gray-400 mt-1">Premium quality</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
