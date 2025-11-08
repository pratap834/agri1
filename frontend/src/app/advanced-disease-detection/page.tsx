'use client'

import { useState } from 'react'
import Link from 'next/link'
import { UserButton, useUser } from '@clerk/nextjs'
import WeatherWidget from '@/components/WeatherWidget'

export default function AdvancedDiseaseDetectionPage() {
  const { user } = useUser()
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [predictionDate, setPredictionDate] = useState(new Date().toISOString().split('T')[0])
  const [showDetails, setShowDetails] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    setSelectedFiles(files)
    setResult(null)
    setError(null)

    // Generate previews
    const newPreviews: string[] = []
    files.forEach(file => {
      const reader = new FileReader()
      reader.onloadend = () => {
        newPreviews.push(reader.result as string)
        if (newPreviews.length === files.length) {
          setPreviews(newPreviews)
        }
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index)
    const newPreviews = previews.filter((_, i) => i !== index)
    setSelectedFiles(newFiles)
    setPreviews(newPreviews)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedFiles.length === 0) {
      setError('Please select at least one image')
      return
    }

    setLoading(true)
    setError(null)
    const formData = new FormData()
    
    selectedFiles.forEach(file => {
      formData.append('files', file)
    })
    formData.append('userId', user?.id || '')
    formData.append('prediction_date', predictionDate)

    try {
      const response = await fetch('http://localhost:8003/api/detect-disease-advanced', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`)
      }

      const data = await response.json()
      console.log('Advanced Detection Response:', data)
      setResult(data)
    } catch (error) {
      console.error('Error:', error)
      setError('Failed to detect disease. Ensure Advanced Disease Detection API is running on port 8003.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Navigation */}
      <nav className="bg-white/10 backdrop-blur-xl border-b border-white/20 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center py-4">
            <Link href="/" className="text-white text-3xl font-bold flex items-center space-x-2">
              <i className="fas fa-microscope text-emerald-400"></i>
              <span>FarmWise Analytics</span>
            </Link>
            <div className="flex items-center space-x-6">
              <Link href="/" className="text-white hover:text-emerald-400 transition-colors">Dashboard</Link>
              <Link href="/disease-detection" className="text-white hover:text-emerald-400 transition-colors">Simple Detection</Link>
              <Link href="/profile" className="text-white hover:text-emerald-400 transition-colors">Profile</Link>
              <WeatherWidget />
              <UserButton afterSignOutUrl="/sign-in" />
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Link href="/" className="text-emerald-400 hover:underline mb-4 inline-block">
              <i className="fas fa-arrow-left mr-2"></i>Back to Dashboard
            </Link>
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center">
                <i className="fas fa-brain text-3xl text-white"></i>
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">
                  Advanced Disease Detection
                </h1>
                <p className="text-gray-300">Dual-Model AI with Multi-Image Analysis</p>
              </div>
            </div>

            {/* Feature Highlights */}
            <div className="grid md:grid-cols-3 gap-4 mt-6">
              <div className="bg-gradient-to-r from-purple-600/20 to-purple-400/20 backdrop-blur-xl border border-purple-400/30 rounded-lg p-4">
                <i className="fas fa-images text-2xl text-purple-400 mb-2"></i>
                <h3 className="text-white font-semibold">Multiple Images</h3>
                <p className="text-gray-400 text-sm">Upload multiple photos for better accuracy</p>
              </div>
              <div className="bg-gradient-to-r from-blue-600/20 to-blue-400/20 backdrop-blur-xl border border-blue-400/30 rounded-lg p-4">
                <i className="fas fa-network-wired text-2xl text-blue-400 mb-2"></i>
                <h3 className="text-white font-semibold">Dual AI Models</h3>
                <p className="text-gray-400 text-sm">Two independent AI models verify results</p>
              </div>
              <div className="bg-gradient-to-r from-emerald-600/20 to-emerald-400/20 backdrop-blur-xl border border-emerald-400/30 rounded-lg p-4">
                <i className="fas fa-vote-yea text-2xl text-emerald-400 mb-2"></i>
                <h3 className="text-white font-semibold">Voting System</h3>
                <p className="text-gray-400 text-sm">Most common prediction wins</p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Upload Section */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-8">
              <h2 className="text-2xl font-semibold mb-6 text-white">
                <i className="fas fa-upload mr-2 text-emerald-400"></i>
                Upload Plant Images
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Date and Timeframe */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-200 mb-2">
                      <i className="fas fa-calendar mr-2"></i>Detection Date
                    </label>
                    <input
                      type="date"
                      value={predictionDate}
                      onChange={(e) => setPredictionDate(e.target.value)}
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                {/* File Upload Area */}
                <div className="border-2 border-dashed border-emerald-400/50 rounded-lg p-6 hover:border-emerald-400 transition-colors">
                  {previews.length > 0 ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        {previews.map((preview, index) => (
                          <div key={index} className="relative group">
                            <img 
                              src={preview} 
                              alt={`Preview ${index + 1}`} 
                              className="w-full h-32 object-cover rounded-lg" 
                            />
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <i className="fas fa-times text-xs"></i>
                            </button>
                            <p className="text-xs text-gray-400 mt-1 truncate">{selectedFiles[index]?.name}</p>
                          </div>
                        ))}
                      </div>
                      <p className="text-sm text-emerald-400 text-center">
                        <i className="fas fa-check-circle mr-2"></i>
                        {selectedFiles.length} image{selectedFiles.length > 1 ? 's' : ''} selected
                      </p>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <i className="fas fa-cloud-upload-alt text-6xl text-emerald-400 mb-4"></i>
                      <p className="text-white font-semibold mb-2">Upload Multiple Images</p>
                      <p className="text-gray-400 text-sm mb-4">PNG, JPG up to 10MB each</p>
                      <p className="text-emerald-400 text-xs">
                        <i className="fas fa-lightbulb mr-1"></i>
                        Tip: Upload 3-5 images from different angles
                      </p>
                    </div>
                  )}
                  
                  <input 
                    type="file" 
                    accept="image/*" 
                    multiple
                    onChange={handleFileChange} 
                    className="hidden" 
                    id="files-upload" 
                  />
                  <label 
                    htmlFor="files-upload" 
                    className="mt-4 block w-full text-center bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-4 py-3 font-semibold cursor-pointer transition-all"
                  >
                    <i className="fas fa-images mr-2"></i>
                    {previews.length > 0 ? 'Add More Images' : 'Select Images'}
                  </label>
                </div>

                {error && (
                  <div className="bg-red-500/10 backdrop-blur-sm border-l-4 border-red-500 p-4 rounded">
                    <p className="text-red-300 text-sm">
                      <i className="fas fa-exclamation-triangle mr-2"></i>
                      {error}
                    </p>
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={loading || selectedFiles.length === 0} 
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 px-6 rounded-lg font-bold text-lg hover:shadow-lg hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Analyzing with Dual AI Models...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-brain mr-2"></i>
                      Detect with Advanced AI
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Results Section */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-8">
              <h2 className="text-2xl font-semibold mb-6 text-white">
                <i className="fas fa-chart-bar mr-2 text-blue-400"></i>
                Detection Results
              </h2>
              
              {!result ? (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-microscope text-4xl text-gray-500"></i>
                  </div>
                  <p className="text-gray-400 text-lg mb-2">No results yet</p>
                  <p className="text-gray-500 text-sm">Upload images and click detect</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Main Result Card */}
                  <div className={`border-l-4 p-6 rounded-lg ${
                    result.is_healthy 
                      ? 'bg-emerald-500/10 border-emerald-500' 
                      : 'bg-red-500/10 border-red-500'
                  }`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className={`text-2xl font-bold ${
                        result.is_healthy ? 'text-emerald-400' : 'text-red-400'
                      }`}>
                        {result.is_healthy ? (
                          <><i className="fas fa-check-circle mr-2"></i>Plant is Healthy!</>
                        ) : (
                          <><i className="fas fa-exclamation-triangle mr-2"></i>Disease Detected</>
                        )}
                      </h3>
                      {result.agreement_rate && (
                        <div className="px-3 py-1 bg-purple-500/20 border border-purple-400/30 rounded-full">
                          <span className="text-purple-300 text-xs font-semibold">
                            <i className="fas fa-check-double mr-1"></i>
                            {result.agreement_rate}% Agreement
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Plant Type:</p>
                        <p className="text-2xl font-bold text-white">{result.plant}</p>
                      </div>
                      
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Condition:</p>
                        <p className={`text-3xl font-bold ${
                          result.is_healthy ? 'text-emerald-400' : 'text-red-400'
                        }`}>
                          {result.disease}
                        </p>
                      </div>

                      {/* Analysis Stats */}
                      <div className="grid grid-cols-3 gap-2 pt-4 border-t border-white/10">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-blue-400">{result.image_count}</p>
                          <p className="text-xs text-gray-400">Images</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-purple-400">{result.model_count}</p>
                          <p className="text-xs text-gray-400">Models</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-emerald-400">{result.votes}</p>
                          <p className="text-xs text-gray-400">Votes</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Severity Badge */}
                  {result.severity && result.severity !== 'None' && (
                    <div className="flex justify-center">
                      <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                        result.severity === 'High' 
                          ? 'bg-red-500/20 text-red-300 border border-red-400/30' 
                          : result.severity === 'Moderate'
                          ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-400/30'
                          : 'bg-orange-500/20 text-orange-300 border border-orange-400/30'
                      }`}>
                        <i className="fas fa-exclamation-circle mr-2"></i>
                        Severity: {result.severity}
                      </span>
                    </div>
                  )}

                  {/* Recommendations */}
                  {result.recommendations && (
                    <div className="bg-yellow-500/10 backdrop-blur-sm border border-yellow-400/30 rounded-lg p-5">
                      <h4 className="font-bold text-yellow-300 mb-3 flex items-center">
                        <i className="fas fa-clipboard-list mr-2"></i>
                        Treatment Recommendations
                      </h4>
                      {result.recommendations.treatment && (
                        <div className="mb-3">
                          <p className="text-sm font-semibold text-gray-300">Treatment:</p>
                          <p className="text-sm text-gray-400 mt-1">{result.recommendations.treatment}</p>
                        </div>
                      )}
                      {result.recommendations.prevention && result.recommendations.prevention.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-gray-300">Prevention Tips:</p>
                          <ul className="text-sm text-gray-400 space-y-1 mt-1">
                            {result.recommendations.prevention.map((tip: string, i: number) => (
                              <li key={i} className="flex items-start">
                                <i className="fas fa-check text-emerald-400 text-xs mt-1 mr-2"></i>
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Show Details Button */}
                  <button
                    onClick={() => setShowDetails(!showDetails)}
                    className="w-full bg-white/5 hover:bg-white/10 border border-white/20 text-white py-3 rounded-lg font-semibold transition-all"
                  >
                    <i className={`fas fa-chevron-${showDetails ? 'up' : 'down'} mr-2`}></i>
                    {showDetails ? 'Hide' : 'Show'} Detailed Analysis
                  </button>

                  {/* Individual Image Results */}
                  {showDetails && result.individual_results && (
                    <div className="bg-white/5 backdrop-blur-sm rounded-lg p-5 space-y-3">
                      <h4 className="font-bold text-white mb-3">
                        <i className="fas fa-list mr-2"></i>
                        Individual Image Analysis
                      </h4>
                      {result.individual_results.map((imgResult: any, idx: number) => (
                        <div key={idx} className="bg-white/5 rounded-lg p-4 border border-white/10">
                          <p className="text-sm font-semibold text-emerald-400 mb-2">
                            Image {imgResult.image_index}: {imgResult.filename}
                          </p>
                          <div className="grid grid-cols-2 gap-3 text-xs">
                            {imgResult.model1_prediction && (
                              <div className="bg-blue-500/10 p-2 rounded border border-blue-400/20">
                                <p className="text-blue-400 font-semibold mb-1">
                                  <i className="fas fa-microchip mr-1"></i>Model 1
                                </p>
                                <p className="text-gray-300">
                                  {imgResult.model1_prediction.plant} - {imgResult.model1_prediction.disease}
                                </p>
                              </div>
                            )}
                            {imgResult.model2_prediction && (
                              <div className="bg-purple-500/10 p-2 rounded border border-purple-400/20">
                                <p className="text-purple-400 font-semibold mb-1">
                                  <i className="fas fa-microchip mr-1"></i>Model 2
                                </p>
                                <p className="text-gray-300">
                                  {imgResult.model2_prediction.plant} - {imgResult.model2_prediction.disease}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
