'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

interface AvailableCrop {
  crop: string
  quantity: number
}

export default function MarketViewPage() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  
  const [crops, setCrops] = useState<AvailableCrop[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAvailableCrops()
  }, [])

  const fetchAvailableCrops = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://localhost:8001/api/market/available-crops')
      const data = await response.json()

      if (data.success) {
        setCrops(data.data)
      } else {
        setError(data.error || 'Failed to fetch crops')
      }
    } catch (error) {
      console.error('Error fetching crops:', error)
      setError('Failed to load market data')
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
            <i className="fas fa-store mr-3"></i>Market View
          </h1>
          <p className="text-gray-300">Available crop inventory in the marketplace</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/20 border border-red-400/30 backdrop-blur-sm text-red-200">
            <i className="fas fa-exclamation-circle mr-2"></i>
            {error}
          </div>
        )}

        {/* Crops Table */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-white">
              <i className="fas fa-seedling mr-2"></i>Crop Availability
            </h2>
            <button
              onClick={fetchAvailableCrops}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-lg hover:shadow-lg transition-all"
            >
              <i className="fas fa-sync mr-2"></i>Refresh
            </button>
          </div>

          {crops.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <i className="fas fa-box-open text-6xl mb-4"></i>
              <p className="text-lg">No crops available in the market</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white">
                    <th className="border border-white/20 p-4 text-left">
                      <i className="fas fa-leaf mr-2"></i>Crop Name
                    </th>
                    <th className="border border-white/20 p-4 text-left">
                      <i className="fas fa-weight-hanging mr-2"></i>Quantity (in KG)
                    </th>
                    <th className="border border-white/20 p-4 text-center">
                      <i className="fas fa-eye mr-2"></i>Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {crops.map((crop, index) => (
                    <tr 
                      key={index}
                      className="hover:bg-white/10 transition-colors"
                    >
                      <td className="border border-white/20 p-4 font-medium text-white capitalize">
                        {crop.crop}
                      </td>
                      <td className="border border-white/20 p-4 text-gray-300">
                        {crop.quantity.toLocaleString()} kg
                      </td>
                      <td className="border border-white/20 p-4 text-center">
                        <button
                          onClick={() => router.push(`/market/crop-details?crop=${crop.crop}`)}
                          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:shadow-lg transition-all"
                        >
                          <i className="fas fa-info-circle mr-2"></i>View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Summary Stats */}
          {crops.length > 0 && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-r from-green-400 to-green-600 p-4 rounded-lg text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-90">Total Crops</p>
                    <p className="text-3xl font-bold">{crops.length}</p>
                  </div>
                  <i className="fas fa-list text-4xl opacity-50"></i>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-blue-400 to-blue-600 p-4 rounded-lg text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-90">Total Quantity</p>
                    <p className="text-3xl font-bold">
                      {crops.reduce((sum, c) => sum + c.quantity, 0).toLocaleString()}
                    </p>
                    <p className="text-xs opacity-75">kg</p>
                  </div>
                  <i className="fas fa-weight text-4xl opacity-50"></i>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-purple-400 to-purple-600 p-4 rounded-lg text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-90">Avg per Crop</p>
                    <p className="text-3xl font-bold">
                      {Math.round(crops.reduce((sum, c) => sum + c.quantity, 0) / crops.length).toLocaleString()}
                    </p>
                    <p className="text-xs opacity-75">kg</p>
                  </div>
                  <i className="fas fa-chart-bar text-4xl opacity-50"></i>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
