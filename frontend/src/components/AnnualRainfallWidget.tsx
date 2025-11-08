'use client'

import { useUser } from '@clerk/nextjs'
import { useState, useEffect } from 'react'

interface AnnualRainfallData {
  success: boolean
  annual_rainfall?: number
  unit?: string
  estimation_method?: string
  note?: string
  location?: {
    city: string
    country: string
  }
  error?: string
  error_code?: string
}

export default function AnnualRainfallWidget() {
  const { user } = useUser()
  const [rainfallData, setRainfallData] = useState<AnnualRainfallData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAnnualRainfall = async () => {
    if (!user?.id) {
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`http://localhost:8001/api/annual-rainfall?userId=${user.id}`)
      const data: AnnualRainfallData = await response.json()

      console.log('Annual rainfall data:', data)

      if (data.success) {
        setRainfallData(data)
        setError(null)
      } else {
        setError(data.error || 'Failed to fetch rainfall data')
      }
    } catch (err) {
      console.error('Rainfall fetch error:', err)
      setError('Failed to fetch rainfall data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnnualRainfall()
  }, [user?.id])

  if (!user) return null

  if (loading) {
    return (
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-white/20">
        <div className="flex items-center space-x-3 mb-4">
          <span className="text-3xl">🌧️</span>
          <h3 className="text-xl font-bold text-white">Annual Rainfall</h3>
        </div>
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
        </div>
      </div>
    )
  }

  if (error && !rainfallData) {
    return (
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-white/20">
        <div className="flex items-center space-x-3 mb-4">
          <span className="text-3xl">🌧️</span>
          <h3 className="text-xl font-bold text-white">Annual Rainfall</h3>
        </div>
        <div className="bg-yellow-500/20 border border-yellow-400/30 backdrop-blur-sm rounded-lg p-4">
          <p className="text-sm text-yellow-200">
            📍 Please set your location in your profile to view rainfall data
          </p>
        </div>
      </div>
    )
  }

  if (!rainfallData) return null

  const getRainfallCategory = (rainfall: number) => {
    if (rainfall < 500) return { category: 'Low', color: 'text-orange-300', bg: 'bg-orange-500/20 border border-orange-400/30', emoji: '🌵' }
    if (rainfall < 1000) return { category: 'Moderate', color: 'text-yellow-300', bg: 'bg-yellow-500/20 border border-yellow-400/30', emoji: '🌾' }
    if (rainfall < 2000) return { category: 'Good', color: 'text-green-300', bg: 'bg-green-500/20 border border-green-400/30', emoji: '🌱' }
    if (rainfall < 3000) return { category: 'High', color: 'text-blue-300', bg: 'bg-blue-500/20 border border-blue-400/30', emoji: '💧' }
    return { category: 'Very High', color: 'text-indigo-300', bg: 'bg-indigo-500/20 border border-indigo-400/30', emoji: '🌊' }
  }

  const rainfallCategory = getRainfallCategory(rainfallData.annual_rainfall || 0)

  return (
    <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-white/20 hover:shadow-xl transition-shadow duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <span className="text-3xl">{rainfallCategory.emoji}</span>
          <h3 className="text-xl font-bold text-white">Annual Rainfall</h3>
        </div>
        <button
          onClick={fetchAnnualRainfall}
          className="text-blue-400 hover:text-blue-300 transition-colors"
          title="Refresh"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      <div className="space-y-4">
        {/* Main Rainfall Display */}
        <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6 shadow-inner">
          <div className="flex items-baseline justify-center space-x-2">
            <span className="text-5xl font-bold text-blue-400">
              {rainfallData.annual_rainfall}
            </span>
            <span className="text-2xl text-gray-400">{rainfallData.unit}</span>
          </div>
          <p className="text-center text-gray-400 mt-2 text-sm">Total Annual Rainfall</p>
        </div>

        {/* Category Badge */}
        <div className={`${rainfallCategory.bg} backdrop-blur-sm rounded-lg p-3 text-center`}>
          <p className={`font-semibold ${rainfallCategory.color}`}>
            {rainfallCategory.category} Rainfall Zone
          </p>
        </div>

        {/* Location Info */}
        {rainfallData.location && (
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-400">
            <span>📍</span>
            <span>{rainfallData.location.city}</span>
          </div>
        )}

        {/* Estimation Note */}
        {rainfallData.estimation_method === 'climate_average' && (
          <div className="bg-blue-500/20 border border-blue-400/30 backdrop-blur-sm rounded-lg p-3">
            <p className="text-xs text-blue-200 flex items-start">
              <span className="mr-2">ℹ️</span>
              <span>{rainfallData.note}</span>
            </p>
          </div>
        )}

        {/* Farming Tips Based on Rainfall */}
        <div className="bg-gradient-to-r from-green-500/20 to-blue-500/20 backdrop-blur-sm border border-green-400/20 rounded-lg p-4">
          <p className="text-xs font-semibold text-white mb-2">💡 Farming Tip:</p>
          <p className="text-xs text-gray-300">
            {rainfallData.annual_rainfall && rainfallData.annual_rainfall < 800
              ? 'Consider drought-resistant crops like millets, sorghum, or pulses. Drip irrigation recommended.'
              : rainfallData.annual_rainfall && rainfallData.annual_rainfall > 2000
              ? 'High rainfall ideal for rice, sugarcane, tea, and coffee. Ensure proper drainage.'
              : 'Moderate rainfall suitable for wheat, cotton, maize, and most vegetables.'}
          </p>
        </div>
      </div>
    </div>
  )
}
