'use client'

import { useUser } from '@clerk/nextjs'
import { useState } from 'react'

interface WeatherData {
  success: boolean
  location?: {
    city: string
    country: string
    coordinates: {
      lat: number
      lon: number
    }
  }
  temperature?: {
    current: number
    feels_like: number
    min: number
    max: number
    unit: string
  }
  humidity?: {
    value: number
    unit: string
  }
  rainfall?: {
    last_1h: number
    last_3h: number
    unit: string
  }
  weather?: {
    main: string
    description: string
    icon: string
  }
  wind?: {
    speed: number
    unit: string
  }
  pressure?: {
    value: number
    unit: string
  }
  visibility?: {
    value: number
    unit: string
  }
  clouds?: {
    coverage: number
    unit: string
  }
  timestamp?: string
  sunrise?: string
  sunset?: string
  error?: string
  error_code?: string
  needs_location_input?: boolean
}

export default function WeatherWidget() {
  const { user } = useUser()
  const [isOpen, setIsOpen] = useState(false)
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(false)
  const [showLocationInput, setShowLocationInput] = useState(false)
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [error, setError] = useState<string | null>(null)

  const fetchWeather = async (inputCity?: string, inputState?: string) => {
    if (!user?.id && !inputCity) {
      setError('Please sign in or provide a location')
      return
    }

    setLoading(true)
    setError(null)

    try {
      let url = `http://localhost:8001/api/weather?`
      
      if (user?.id) {
        url += `userId=${user.id}`
      }
      
      if (inputCity) {
        url += `&city=${encodeURIComponent(inputCity)}`
      }
      
      if (inputState) {
        url += `&state=${encodeURIComponent(inputState)}`
      }

      console.log('Fetching weather from:', url)

      const response = await fetch(url)
      const data: WeatherData = await response.json()

      console.log('Weather data:', data)

      if (data.success) {
        setWeatherData(data)
        setShowLocationInput(false)
      } else if (data.needs_location_input) {
        setShowLocationInput(true)
        setError(data.error || 'Please provide your location')
      } else {
        setError(data.error || 'Failed to fetch weather data')
      }
    } catch (err) {
      console.error('Weather fetch error:', err)
      setError('Failed to fetch weather data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleOpen = () => {
    setIsOpen(true)
    if (!weatherData) {
      fetchWeather()
    }
  }

  const handleLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (city.trim()) {
      fetchWeather(city, state)
    }
  }

  const getWeatherIcon = (iconCode: string) => {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`
  }

  const getWeatherEmoji = (main: string) => {
    const emojiMap: { [key: string]: string } = {
      'Clear': '☀️',
      'Clouds': '☁️',
      'Rain': '🌧️',
      'Drizzle': '🌦️',
      'Thunderstorm': '⛈️',
      'Snow': '❄️',
      'Mist': '🌫️',
      'Fog': '🌫️',
      'Haze': '🌫️'
    }
    return emojiMap[main] || '🌤️'
  }

  return (
    <>
      {/* Weather Button */}
      <button
        onClick={handleOpen}
        className="flex items-center space-x-2 text-white hover:text-yellow-300 transition-colors"
        title="Check Weather"
      >
        <span className="text-xl">🌤️</span>
        <span className="hidden md:inline">Weather</span>
      </button>

      {/* Weather Modal/Panel */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-end p-4">
          <div className="bg-white/10 backdrop-blur-xl rounded-lg shadow-2xl border border-white/20 w-full max-w-md mt-16 mr-4 overflow-hidden animate-slide-in">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white flex items-center">
                <span className="text-2xl mr-2">🌤️</span>
                Weather Information
              </h2>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:text-gray-200 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            {/* Content */}
            <div className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
              {loading && (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                  <p className="mt-4 text-gray-300">Fetching weather data...</p>
                </div>
              )}

              {error && !showLocationInput && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <p className="text-red-700 text-sm">{error}</p>
                  <button
                    onClick={() => setShowLocationInput(true)}
                    className="mt-2 text-blue-600 hover:text-blue-800 text-sm font-semibold"
                  >
                    Enter location manually →
                  </button>
                </div>
              )}

              {showLocationInput && (
                <form onSubmit={handleLocationSubmit} className="space-y-4 mb-6">
                  <div className="bg-yellow-500/20 border border-yellow-400/30 rounded-lg p-4 mb-4 backdrop-blur-sm">
                    <p className="text-sm text-yellow-200">
                      📍 Location not set in your profile. Please enter your location:
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-200 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g., Mumbai, Delhi, Bangalore"
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-200 mb-1">
                      State (Optional)
                    </label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="e.g., Maharashtra, Karnataka"
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !city.trim()}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white py-2 px-4 rounded-lg font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {loading ? 'Fetching...' : 'Get Weather Data'}
                  </button>
                </form>
              )}

              {weatherData && weatherData.success && !loading && (
                <div className="space-y-4">
                  {/* Location */}
                  <div className="text-center border-b border-white/20 pb-4">
                    <h3 className="text-2xl font-bold text-white">
                      {weatherData.location?.city}, {weatherData.location?.country}
                    </h3>
                    <p className="text-sm text-gray-400 mt-1">
                      {weatherData.timestamp}
                    </p>
                  </div>

                  {/* Main Weather */}
                  {weatherData.weather && weatherData.temperature && (
                    <div className="flex items-center justify-center space-x-4 py-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                      <div className="text-6xl">
                        {getWeatherEmoji(weatherData.weather.main)}
                      </div>
                      <div>
                        <div className="text-5xl font-bold text-black-800">
                          {weatherData.temperature.current}°C
                        </div>
                        <p className="text-lg text-black-300 capitalize">
                          {weatherData.weather.description}
                        </p>
                        <p className="text-sm text-black-500">
                          Feels like {weatherData.temperature.feels_like}°C
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Key Data for Farmers */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* Temperature Range */}
                    {weatherData.temperature && (
                      <div className="bg-orange-50 p-4 rounded-lg">
                        <div className="flex items-center mb-2">
                          <span className="text-2xl mr-2">🌡️</span>
                          <span className="font-semibold text-black-200">Temperature</span>
                        </div>
                        <p className="text-2xl font-bold text-orange-600">
                          {weatherData.temperature.current}°C
                        </p>
                        <p className="text-xs text-black-300 mt-1">
                          Min: {weatherData.temperature.min}°C • Max: {weatherData.temperature.max}°C
                        </p>
                      </div>
                    )}

                    {/* Humidity */}
                    {weatherData.humidity && (
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="flex items-center mb-2">
                          <span className="text-2xl mr-2">💧</span>
                          <span className="font-semibold text-black-200">Humidity</span>
                        </div>
                        <p className="text-2xl font-bold text-blue-600">
                          {weatherData.humidity.value}%
                        </p>
                        <p className="text-xs text-black-300 mt-1">
                          {weatherData.humidity.value > 70 ? 'High' : weatherData.humidity.value > 40 ? 'Moderate' : 'Low'} humidity
                        </p>
                      </div>
                    )}

                    {/* Rainfall */}
                    {weatherData.rainfall && (
                      <div className="bg-indigo-50 p-4 rounded-lg col-span-2">
                        <div className="flex items-center mb-2">
                          <span className="text-2xl mr-2">🌧️</span>
                          <span className="font-semibold text-black-200">Rainfall</span>
                        </div>
                        <div className="flex justify-between">
                          <div>
                            <p className="text-sm text-black-300">Last 1 hour</p>
                            <p className="text-xl font-bold text-indigo-600">
                              {weatherData.rainfall.last_1h} mm
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-black-300">Last 3 hours</p>
                            <p className="text-xl font-bold text-indigo-600">
                              {weatherData.rainfall.last_3h} mm
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Wind */}
                    {weatherData.wind && (
                      <div className="bg-green-50 p-4 rounded-lg">
                        <div className="flex items-center mb-2">
                          <span className="text-2xl mr-2">💨</span>
                          <span className="font-semibold text-black-200">Wind Speed</span>
                        </div>
                        <p className="text-2xl font-bold text-green-600">
                          {weatherData.wind.speed} m/s
                        </p>
                      </div>
                    )}

                    {/* Pressure */}
                    {weatherData.pressure && (
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <div className="flex items-center mb-2">
                          <span className="text-2xl mr-2">🔽</span>
                          <span className="font-semibold text-black-200">Pressure</span>
                        </div>
                        <p className="text-2xl font-bold text-purple-600">
                          {weatherData.pressure.value} hPa
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Sun Times */}
                  {weatherData.sunrise && weatherData.sunset && (
                    <div className="flex justify-between bg-yellow-50 p-4 rounded-lg">
                      <div className="flex items-center">
                        <span className="text-2xl mr-2">🌅</span>
                        <div>
                          <p className="text-sm text-black-300">Sunrise</p>
                          <p className="font-semibold text-gray-800">{weatherData.sunrise}</p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <span className="text-2xl mr-2">🌇</span>
                        <div>
                          <p className="text-sm text-black-300">Sunset</p>
                          <p className="font-semibold text-gray-800">{weatherData.sunset}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Refresh Button */}
                  <button
                    onClick={() => fetchWeather(city, state)}
                    className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center"
                  >
                    <span className="mr-2">🔄</span>
                    Refresh Weather Data
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </>
  )
}
