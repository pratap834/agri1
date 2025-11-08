'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'

interface PredictionHistoryProps {
  type: 'crop' | 'fertilizer' | 'yield' | 'disease'
  limit?: number
}

interface CropPrediction {
  recommended_crop: string
  confidence: number
  timestamp: string
  soil_analysis?: any
}

interface FertilizerPrediction {
  recommended_fertilizer: string
  timestamp: string
  nutrients?: any
}

interface YieldPrediction {
  predicted_yield: number
  crop: string
  timestamp: string
}

interface DiseasePrediction {
  disease_name: string
  confidence: number
  timestamp: string
  severity?: string
}

export default function PredictionHistory({ type, limit = 5 }: PredictionHistoryProps) {
  const { user } = useUser()
  const [history, setHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (user?.id) {
      fetchHistory()
    }
  }, [user?.id, type])

  const fetchHistory = async () => {
    try {
      setLoading(true)
      setError(null)

      const endpoint = type === 'disease' 
        ? `http://localhost:8002/api/disease/history/${user?.id}`
        : `http://localhost:8001/api/user/prediction-history?userId=${user?.id}&predictionType=${type}&limit=${limit}`

      const response = await fetch(endpoint)

      if (!response.ok) {
        throw new Error('Failed to fetch history')
      }

      const data = await response.json()

      if (type === 'disease') {
        setHistory(data.predictions || [])
      } else {
        const key = `${type}_predictions`
        setHistory(data[key] || [])
      }
    } catch (err: any) {
      console.error('Error fetching history:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getIcon = () => {
    switch (type) {
      case 'crop': return '🌾'
      case 'fertilizer': return '💊'
      case 'yield': return '📊'
      case 'disease': return '🔬'
      default: return '📋'
    }
  }

  const getTitle = () => {
    switch (type) {
      case 'crop': return 'Crop Recommendation History'
      case 'fertilizer': return 'Fertilizer Recommendation History'
      case 'yield': return 'Yield Prediction History'
      case 'disease': return 'Disease Detection History'
      default: return 'Prediction History'
    }
  }

  const renderPredictionItem = (prediction: any, index: number) => {
    switch (type) {
      case 'crop':
        const cropResult = prediction.result || prediction
        const cropInput = prediction.input || {}
        return (
          <div key={index} className="border-l-4 border-emerald-500 pl-4 py-3 bg-emerald-500/10 backdrop-blur-sm rounded-r-lg">
            <div className="flex justify-between items-start mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">🌾</span>
                  <p className="font-bold text-emerald-400 text-lg capitalize">
                    {cropResult.recommended_crop || prediction.recommended_crop}
                  </p>
                  <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded-full border border-emerald-400/30">
                    {cropResult.confidence || prediction.confidence}% confident
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm mt-2">
                  <div className="bg-white/10 p-2 rounded border border-white/10">
                    <p className="text-xs text-gray-400 font-semibold">Soil Nutrients (NPK)</p>
                    <p className="text-gray-200">
                      N: <span className="font-semibold">{cropInput.N}</span> | 
                      P: <span className="font-semibold">{cropInput.P}</span> | 
                      K: <span className="font-semibold">{cropInput.K}</span>
                    </p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10">
                    <p className="text-xs text-gray-400 font-semibold">Soil pH</p>
                    <p className="text-gray-200 font-semibold">{cropInput.ph}</p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10">
                    <p className="text-xs text-gray-400 font-semibold">Temperature</p>
                    <p className="text-gray-200 font-semibold">{cropInput.temperature}°C</p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10">
                    <p className="text-xs text-gray-400 font-semibold">Humidity</p>
                    <p className="text-gray-200 font-semibold">{cropInput.humidity}%</p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10 col-span-2">
                    <p className="text-xs text-gray-400 font-semibold">Rainfall</p>
                    <p className="text-gray-200 font-semibold">{cropInput.rainfall} mm</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-400 ml-2 whitespace-nowrap">{formatDate(prediction.timestamp)}</p>
            </div>
          </div>
        )

      case 'fertilizer':
        const fertResult = prediction.result || prediction
        const fertInput = prediction.input || {}
        return (
          <div key={index} className="border-l-4 border-blue-500 pl-4 py-3 bg-blue-500/10 backdrop-blur-sm rounded-r-lg">
            <div className="flex justify-between items-start mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">💊</span>
                  <p className="font-bold text-blue-400 text-lg">
                    {fertResult.recommended_fertilizer || prediction.recommended_fertilizer}
                  </p>
                  {fertResult.confidence && (
                    <span className="text-xs bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2 py-1 rounded-full">
                      {fertResult.confidence}% confident
                    </span>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm mt-2">
                  <div className="bg-white/10 p-2 rounded border border-white/10">
                    <p className="text-xs text-gray-400 font-semibold">Crop Type</p>
                    <p className="text-gray-200 font-semibold capitalize">{fertInput.crop_type}</p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10">
                    <p className="text-xs text-gray-400 font-semibold">Soil Type</p>
                    <p className="text-gray-200 font-semibold capitalize">{fertInput.soil_type}</p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10 col-span-2">
                    <p className="text-xs text-gray-400 font-semibold">NPK Levels</p>
                    <p className="text-gray-200">
                      N: <span className="font-semibold">{fertInput.nitrogen}</span> | 
                      P: <span className="font-semibold">{fertInput.phosphorous}</span> | 
                      K: <span className="font-semibold">{fertInput.potassium}</span>
                    </p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10">
                    <p className="text-xs text-gray-400 font-semibold">Temperature</p>
                    <p className="text-gray-200 font-semibold">{fertInput.temperature}°C</p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10">
                    <p className="text-xs text-gray-400 font-semibold">Humidity</p>
                    <p className="text-gray-200 font-semibold">{fertInput.humidity}%</p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10 col-span-2">
                    <p className="text-xs text-gray-400 font-semibold">Soil Moisture</p>
                    <p className="text-gray-200 font-semibold">{fertInput.moisture}%</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-400 ml-2 whitespace-nowrap">{formatDate(prediction.timestamp)}</p>
            </div>
          </div>
        )

      case 'yield':
        const yieldResult = prediction.result || prediction
        const yieldInput = prediction.input || {}
        return (
          <div key={index} className="border-l-4 border-purple-500 pl-4 py-3 bg-purple-500/10 backdrop-blur-sm rounded-r-lg">
            <div className="flex justify-between items-start mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">📊</span>
                  <p className="font-bold text-purple-400 text-lg">
                    {yieldResult.predicted_yield || prediction.predicted_yield} {yieldResult.yield_unit || 'tonnes/hectare'}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm mt-2">
                  <div className="bg-white/10 p-2 rounded border border-white/10">
                    <p className="text-xs text-gray-400 font-semibold">Crop</p>
                    <p className="text-gray-200 font-semibold capitalize">{yieldInput.crop}</p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10">
                    <p className="text-xs text-gray-400 font-semibold">State</p>
                    <p className="text-gray-200 font-semibold">{yieldInput.state}</p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10">
                    <p className="text-xs text-gray-400 font-semibold">Season</p>
                    <p className="text-gray-200 font-semibold capitalize">{yieldInput.season}</p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10">
                    <p className="text-xs text-gray-400 font-semibold">Area</p>
                    <p className="text-gray-200 font-semibold">{yieldInput.area} hectares</p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10">
                    <p className="text-xs text-gray-400 font-semibold">Rainfall</p>
                    <p className="text-gray-200 font-semibold">{yieldInput.annual_rainfall} mm</p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10">
                    <p className="text-xs text-gray-400 font-semibold">Fertilizer</p>
                    <p className="text-gray-200 font-semibold">{yieldInput.fertilizer} kg</p>
                  </div>
                  <div className="bg-white/10 p-2 rounded border border-white/10 col-span-2">
                    <p className="text-xs text-gray-400 font-semibold">Pesticide</p>
                    <p className="text-gray-200 font-semibold">{yieldInput.pesticide} kg</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-400 ml-2 whitespace-nowrap">{formatDate(prediction.timestamp)}</p>
            </div>
          </div>
        )

      case 'disease':
        return (
          <div key={index} className="border-l-4 border-red-500 pl-4 py-3 bg-red-500/10 backdrop-blur-sm rounded-r-lg">
            <div className="flex justify-between items-start mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">🔬</span>
                  <div className="flex-1">
                    <p className="font-bold text-red-400 text-lg">{prediction.disease_name}</p>
                    {prediction.plant && (
                      <p className="text-sm text-gray-300 capitalize">Plant: {prediction.plant}</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs bg-red-500/20 text-red-300 border border-red-400/30 px-2 py-1 rounded-full">
                      {Math.round(prediction.confidence * 100)}% confident
                    </span>
                    {prediction.severity && (
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        prediction.severity === 'High' ? 'bg-red-300 text-red-900' :
                        prediction.severity === 'Moderate' ? 'bg-yellow-200 text-yellow-900' :
                        'bg-green-200 text-green-900'
                      }`}>
                        {prediction.severity} Severity
                      </span>
                    )}
                  </div>
                </div>
                
                {prediction.recommendations && (
                  <div className="bg-white/10 p-2 rounded border border-white/10 mt-2">
                    <p className="text-xs text-gray-400 font-semibold mb-1">Recommended Treatment:</p>
                    <p className="text-sm text-gray-200">{prediction.recommendations.treatment}</p>
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-400 ml-2 whitespace-nowrap">{formatDate(prediction.timestamp)}</p>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  if (!user) {
    return null
  }

  if (loading) {
    return (
      <div className="bg-white/10 backdrop-blur-xl rounded-lg shadow-lg border border-white/20 p-6 mt-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2d5016]"></div>
          <span className="ml-3 text-gray-300">Loading history...</span>
        </div>
      </div>
    )
  }

  if (error || history.length === 0) {
    return (
      <div className="bg-white/10 backdrop-blur-xl rounded-lg shadow-lg border border-white/20 p-6 mt-6">
        <h3 className="text-xl font-semibold text-white mb-4">
          {getIcon()} {getTitle()}
        </h3>
        <p className="text-gray-400 text-center py-4">
          {error ? 'Failed to load history' : 'No previous predictions found'}
        </p>
      </div>
    )
  }

  const displayedHistory = expanded ? history : history.slice(0, 3)

  return (
    <div className="bg-white/10 backdrop-blur-xl rounded-lg shadow-lg border border-white/20 p-6 mt-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-white">
          {getIcon()} {getTitle()}
        </h3>
        <span className="text-sm text-gray-400">
          {history.length} prediction{history.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="space-y-3">
        {displayedHistory.map((prediction, index) => renderPredictionItem(prediction, index))}
      </div>

      {history.length > 3 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-4 w-full text-center text-sm text-white hover:text-emerald-400 font-semibold py-2 border border-white/20 rounded-lg hover:bg-white/10 transition-colors"
        >
          {expanded ? (
            <>
              <i className="fas fa-chevron-up mr-2"></i>
              Show Less
            </>
          ) : (
            <>
              <i className="fas fa-chevron-down mr-2"></i>
              Show All ({history.length - 3} more)
            </>
          )}
        </button>
      )}

      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-400 text-center">
          <i className="fas fa-info-circle mr-1"></i>
          Keep track of your predictions to monitor plant health and optimize farming decisions
        </p>
      </div>
    </div>
  )
}

