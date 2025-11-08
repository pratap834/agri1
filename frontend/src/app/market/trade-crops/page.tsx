'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

const CROP_OPTIONS = [
  'Arhar', 'Bajra', 'Barley', 'Cotton', 'Gram', 'Jowar', 'Jute', 'Lentil',
  'Maize', 'Moong', 'Ragi', 'Rice', 'Soyabean', 'Urad', 'Wheat'
]

export default function TradeCropsPage() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  
  const [selectedCrop, setSelectedCrop] = useState('')
  const [quantity, setQuantity] = useState('')
  const [costPerKg, setCostPerKg] = useState('')
  const [marketPrice, setMarketPrice] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  useEffect(() => {
    if (!isLoaded || !user) return

    // Fetch market price when crop is selected
    if (selectedCrop) {
      fetchMarketPrice(selectedCrop)
    }
  }, [selectedCrop, isLoaded, user])

  const fetchMarketPrice = async (crop: string) => {
    try {
      const response = await fetch(`http://localhost:8001/api/market/check-price/${crop.toLowerCase()}`)
      const data = await response.json()
      
      if (data.success) {
        setMarketPrice(data.avgPrice)
      } else {
        setMarketPrice(null)
      }
    } catch (error) {
      console.error('Error fetching market price:', error)
      setMarketPrice(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      setMessage({ type: 'error', text: 'Please sign in to trade crops' })
      return
    }

    setLoading(true)
    setMessage(null)

    try {
      const response = await fetch('http://localhost:8001/api/market/trade-crop', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: user.id,
          cropName: selectedCrop,
          quantity: parseFloat(quantity),
          costPerKg: parseFloat(costPerKg),
          farmerName: user.fullName || user.primaryEmailAddress?.emailAddress
        })
      })

      const data = await response.json()

      if (data.success) {
        setMessage({ 
          type: 'success', 
          text: `${selectedCrop} added to marketplace successfully! MSP: ₹${data.data.msp}/kg` 
        })
        
        // Reset form
        setSelectedCrop('')
        setQuantity('')
        setCostPerKg('')
        setMarketPrice(null)
      } else {
        throw new Error(data.error || 'Failed to add crop to marketplace')
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Failed to add crop' })
    } finally {
      setLoading(false)
    }
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2d5016]"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center text-white hover:text-emerald-400 mb-4 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-lg transition-all hover:bg-white/20"
          >
            <i className="fas fa-arrow-left mr-2"></i> Back
          </button>
          <h1 className="text-4xl font-bold text-white mb-2">
            <i className="fas fa-handshake mr-3"></i>Trade Crops
          </h1>
          <p className="text-gray-300">List your crops on the marketplace</p>
        </div>

        {/* Message Alert */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg backdrop-blur-sm border ${
            message.type === 'success' 
              ? 'bg-green-500/20 border-green-400/30 text-green-200' 
              : 'bg-red-500/20 border-red-400/30 text-red-200'
          }`}>
            <i className={`fas fa-${message.type === 'success' ? 'check-circle' : 'exclamation-circle'} mr-2`}></i>
            {message.text}
          </div>
        )}

        {/* Market Price Alert */}
        {marketPrice && (
          <div className="mb-6 p-4 rounded-lg bg-blue-500/20 border border-blue-400/30 backdrop-blur-sm text-blue-200">
            <i className="fas fa-info-circle mr-2"></i>
            <strong>Current Market Avg Price for {selectedCrop}:</strong> ₹{marketPrice.toFixed(2)}/kg
          </div>
        )}

        {/* Trade Form */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
          <h2 className="text-2xl font-semibold text-white mb-6">
            <i className="fas fa-box mr-2"></i>Update Crop Stock
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white">
                    <th className="border border-white/20 p-3">Crop Name</th>
                    <th className="border border-white/20 p-3">Quantity (in KG)</th>
                    <th className="border border-white/20 p-3">Cost per KG (in Rs)</th>
                    <th className="border border-white/20 p-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-white/20 p-3">
                      <select
                        value={selectedCrop}
                        onChange={(e) => setSelectedCrop(e.target.value)}
                        required
                        className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      >
                        <option value="" className="bg-gray-800">Select Crop</option>
                        {CROP_OPTIONS.map(crop => (
                          <option key={crop} value={crop} className="bg-gray-800">{crop}</option>
                        ))}
                      </select>
                    </td>
                    <td className="border border-white/20 p-3">
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        step="0.01"
                        min="0"
                        required
                        placeholder="0.00"
                        className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </td>
                    <td className="border border-white/20 p-3">
                      <input
                        type="number"
                        value={costPerKg}
                        onChange={(e) => setCostPerKg(e.target.value)}
                        step="0.01"
                        min="0"
                        required
                        placeholder="0.00"
                        className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </td>
                    <td className="border border-white/20 p-3 text-center">
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading ? (
                          <>
                            <i className="fas fa-spinner fa-spin mr-2"></i>
                            Submitting...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-upload mr-2"></i>
                            Submit
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </form>

          {/* Info Box */}
          <div className="mt-6 p-4 bg-yellow-500/20 border border-yellow-400/30 backdrop-blur-sm rounded-lg">
            <p className="text-sm text-yellow-200">
              <i className="fas fa-lightbulb text-yellow-400 mr-2"></i>
              <strong>Tip:</strong> The Market Support Price (MSP) is automatically calculated based on average market prices. 
              Your cost per kg helps determine fair pricing for buyers.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}


