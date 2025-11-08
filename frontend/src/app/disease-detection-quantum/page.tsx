'use client'

import { useState } from 'react'
import Link from 'next/link'
import { UserButton, useUser } from '@clerk/nextjs'
import WeatherWidget from '@/components/WeatherWidget'

export default function QuantumDiseaseDetectionPage() {
  const { user } = useUser()
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [predictionDate, setPredictionDate] = useState(new Date().toISOString().split('T')[0])
  const [showDetails, setShowDetails] = useState(false)
  const [sendingEmail, setSendingEmail] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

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
      const response = await fetch('http://localhost:8003/api/detect-disease-quantum', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`)
      }

      const data = await response.json()
      console.log('Quantum Detection Response:', data)
      setResult(data)
    } catch (error) {
      console.error('Error:', error)
      setError('Failed to detect disease. Ensure Quantum Disease Detection API is running on port 8003.')
    } finally {
      setLoading(false)
    }
  }

  const handleSendEmail = async () => {
    if (!result || !user) return
    
    setSendingEmail(true)
    setEmailSent(false)
    
    try {
      // Email sending is handled automatically by the backend after detection
      // This button just provides user feedback
      setEmailSent(true)
      setTimeout(() => setEmailSent(false), 3000)
    } catch (error) {
      console.error('Email notification error:', error)
      alert('Email notification system is active. Check your inbox.')
    } finally {
      setSendingEmail(false)
    }
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Navigation */}
      <nav className="bg-white/10 backdrop-blur-xl border-b border-white/20 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center py-4">
            <Link href="/" className="text-white text-3xl font-bold flex items-center space-x-2">
              <i className="fas fa-atom text-purple-400"></i>
              <span>FarmWise Analytics</span>
            </Link>
            <div className="flex items-center space-x-6">
              <Link href="/" className="text-white hover:text-purple-400 transition-colors">Dashboard</Link>
              <Link href="/disease-detection" className="text-white hover:text-purple-400 transition-colors">Classical Detection</Link>
              <Link href="/profile" className="text-white hover:text-purple-400 transition-colors">Profile</Link>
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
            <Link href="/" className="text-purple-400 hover:underline mb-4 inline-block">
              <i className="fas fa-arrow-left mr-2"></i>Back to Dashboard
            </Link>
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 rounded-full flex items-center justify-center animate-pulse">
                <i className="fas fa-atom text-3xl text-white"></i>
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">
                  Quantum Disease Detection
                </h1>
                <p className="text-gray-300">Hybrid Quantum-Classical CNN with Multi-Image Analysis</p>
              </div>
            </div>

            {/* Feature Highlights */}
            <div className="grid md:grid-cols-3 gap-4 mt-6">
              <div className="bg-gradient-to-r from-purple-600/20 to-purple-400/20 backdrop-blur-xl border border-purple-400/30 rounded-lg p-4">
                <i className="fas fa-images text-2xl text-purple-400 mb-2"></i>
                <h3 className="text-white font-semibold">Multiple Images</h3>
                <p className="text-gray-400 text-sm">Upload multiple photos for better accuracy</p>
              </div>
              <div className="bg-gradient-to-r from-pink-600/20 to-pink-400/20 backdrop-blur-xl border border-pink-400/30 rounded-lg p-4">
                <i className="fas fa-atom text-2xl text-pink-400 mb-2"></i>
                <h3 className="text-white font-semibold">Quantum Computing</h3>
                <p className="text-gray-400 text-sm">4-qubit & 8-qubit VQC models</p>
              </div>
              <div className="bg-gradient-to-r from-blue-600/20 to-blue-400/20 backdrop-blur-xl border border-blue-400/30 rounded-lg p-4">
                <i className="fas fa-vote-yea text-2xl text-blue-400 mb-2"></i>
                <h3 className="text-white font-semibold">Ensemble Voting</h3>
                <p className="text-gray-400 text-sm">Most common prediction wins</p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Upload Section */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-8">
              <h2 className="text-2xl font-semibold mb-6 text-white">
                <i className="fas fa-upload mr-2 text-purple-400"></i>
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
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                {/* File Upload Area */}
                <div className="border-2 border-dashed border-purple-400/50 rounded-lg p-6 hover:border-purple-400 transition-colors">
                  {previews.length > 0 ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        {previews.map((preview, index) => (
                          <div key={index} className="relative group">
                            <img 
                              src={preview} 
                              alt={`Preview ${index + 1}`} 
                              className="w-full h-32 object-cover rounded-lg border-2 border-purple-400/30" 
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
                      <p className="text-sm text-purple-400 text-center">
                        <i className="fas fa-check-circle mr-2"></i>
                        {selectedFiles.length} image{selectedFiles.length > 1 ? 's' : ''} selected
                      </p>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <i className="fas fa-cloud-upload-alt text-6xl text-purple-400 mb-4"></i>
                      <p className="text-white font-semibold mb-2">Upload Multiple Images</p>
                      <p className="text-gray-400 text-sm mb-4">PNG, JPG up to 10MB each</p>
                      <p className="text-purple-400 text-xs">
                        <i className="fas fa-atom mr-1"></i>
                        Quantum-enhanced analysis with 3-5 images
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
                    className="mt-4 block w-full text-center bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg px-4 py-3 font-semibold cursor-pointer transition-all"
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
                  className="w-full bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 text-white py-4 px-6 rounded-lg font-bold text-lg hover:shadow-lg hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Analyzing with Quantum AI...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-atom mr-2"></i>
                      Detect with Quantum AI
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Results Section */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-8">
              <h2 className="text-2xl font-semibold mb-6 text-white">
                <i className="fas fa-chart-bar mr-2 text-pink-400"></i>
                Detection Results
              </h2>
              
              {!result ? (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-atom text-4xl text-gray-500"></i>
                  </div>
                  <p className="text-gray-400 text-lg mb-2">No results yet</p>
                  <p className="text-gray-500 text-sm">Upload images and click detect</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Quantum Badge */}
                  <div className="flex justify-center mb-4">
                    <div className="px-4 py-2 bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-400/30 rounded-full">
                      <span className="text-purple-300 text-xs font-semibold flex items-center">
                        <i className="fas fa-atom mr-2 animate-spin-slow"></i>
                        QUANTUM-ENHANCED ANALYSIS
                        {result.quantum_enabled && <i className="fas fa-check-circle ml-2 text-green-400"></i>}
                      </span>
                    </div>
                  </div>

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
                          <p className="text-2xl font-bold text-purple-400">{result.image_count}</p>
                          <p className="text-xs text-gray-400">Images</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-pink-400">{result.model_count}</p>
                          <p className="text-xs text-gray-400">Quantum Models</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-blue-400">{result.votes}</p>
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

                  {/* Gemini AI Recommendations */}
                  {result.recommendations && (
                    <div className="space-y-4">
                      {/* Gemini Badge */}
                      {result.gemini_enabled && (
                        <div className="flex items-center gap-2 text-xs text-purple-400">
                          <i className="fas fa-brain"></i>
                          <span>Powered by Gemini AI</span>
                        </div>
                      )}

                      {/* Summary */}
                      {result.recommendations.summary && (
                        <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 backdrop-blur-sm border border-purple-400/30 rounded-lg p-5">
                          <h4 className="font-bold text-purple-300 mb-2 flex items-center">
                            <i className="fas fa-info-circle mr-2"></i>
                            Assessment Summary
                          </h4>
                          <p className="text-sm text-gray-300 leading-relaxed">{String(result.recommendations.summary)}</p>
                        </div>
                      )}

                      {/* Treatment */}
                      {result.recommendations.treatment && (
                        <div className="bg-blue-500/10 backdrop-blur-sm border border-blue-400/30 rounded-lg p-5">
                          <h4 className="font-bold text-blue-300 mb-2 flex items-center">
                            <i className="fas fa-medkit mr-2"></i>
                            Treatment Plan
                          </h4>
                          <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">{String(result.recommendations.treatment)}</p>
                        </div>
                      )}

                      {/* Remedies */}
                      {result.recommendations.remedies && result.recommendations.remedies.length > 0 && (
                        <div className="bg-emerald-500/10 backdrop-blur-sm border border-emerald-400/30 rounded-lg p-5">
                          <h4 className="font-bold text-emerald-300 mb-3 flex items-center">
                            <i className="fas fa-leaf mr-2"></i>
                            Recommended Remedies
                          </h4>
                          <ul className="text-sm text-gray-300 space-y-2">
                            {result.recommendations.remedies.map((remedy: any, i: number) => (
                              <li key={i} className="flex items-start">
                                <i className="fas fa-check-circle text-emerald-400 text-sm mt-0.5 mr-2 flex-shrink-0"></i>
                                <span className="leading-relaxed">{typeof remedy === 'string' ? remedy : String(remedy.name || remedy)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Pesticides */}
                      {result.recommendations.pesticides && result.recommendations.pesticides.length > 0 && (
                        <div className="bg-orange-500/10 backdrop-blur-sm border border-orange-400/30 rounded-lg p-5">
                          <h4 className="font-bold text-orange-300 mb-3 flex items-center">
                            <i className="fas fa-spray-can mr-2"></i>
                            Pesticides & Fungicides
                          </h4>
                          <ul className="text-sm text-gray-300 space-y-2">
                            {result.recommendations.pesticides.map((pesticide: any, i: number) => (
                              <li key={i} className="flex items-start">
                                <i className="fas fa-vial text-orange-400 text-sm mt-0.5 mr-2 flex-shrink-0"></i>
                                <span className="leading-relaxed">
                                  {typeof pesticide === 'string' 
                                    ? pesticide 
                                    : `${String(pesticide.name || '')}${pesticide.application ? ` - ${String(pesticide.application)}` : ''}`
                                  }
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Prevention */}
                      {result.recommendations.prevention && result.recommendations.prevention.length > 0 && (
                        <div className="bg-yellow-500/10 backdrop-blur-sm border border-yellow-400/30 rounded-lg p-5">
                          <h4 className="font-bold text-yellow-300 mb-3 flex items-center">
                            <i className="fas fa-shield-alt mr-2"></i>
                            Prevention Strategies
                          </h4>
                          <ul className="text-sm text-gray-300 space-y-2">
                            {result.recommendations.prevention.map((tip: any, i: number) => (
                              <li key={i} className="flex items-start">
                                <i className="fas fa-chevron-right text-yellow-400 text-xs mt-1 mr-2 flex-shrink-0"></i>
                                <span className="leading-relaxed">{typeof tip === 'string' ? tip : String(tip.name || tip)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Timeline */}
                      {result.recommendations.timeline && (
                        <div className="bg-pink-500/10 backdrop-blur-sm border border-pink-400/30 rounded-lg p-5">
                          <h4 className="font-bold text-pink-300 mb-2 flex items-center">
                            <i className="fas fa-clock mr-2"></i>
                            Expected Timeline
                          </h4>
                          <p className="text-sm text-gray-300 leading-relaxed">{String(result.recommendations.timeline)}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Email Results Button */}
                  <button
                    onClick={handleSendEmail}
                    disabled={sendingEmail || emailSent}
                    className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white py-3 px-6 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30"
                  >
                    {sendingEmail ? (
                      <>
                        <i className="fas fa-spinner fa-spin mr-2"></i>
                        Processing...
                      </>
                    ) : emailSent ? (
                      <>
                        <i className="fas fa-check-circle mr-2"></i>
                        Email Notification Confirmed!
                      </>
                    ) : (
                      <>
                        <i className="fas fa-envelope mr-2"></i>
                        Confirm Email Notification
                      </>
                    )}
                  </button>

                  {/* Show Details Button */}
                  <button
                    onClick={() => setShowDetails(!showDetails)}
                    className="w-full bg-white/5 hover:bg-white/10 border border-white/20 text-white py-3 rounded-lg font-semibold transition-all"
                  >
                    <i className={`fas fa-chevron-${showDetails ? 'up' : 'down'} mr-2`}></i>
                    {showDetails ? 'Hide' : 'Show'} Detailed Quantum Analysis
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
                          <p className="text-sm font-semibold text-purple-400 mb-2">
                            Image {imgResult.image_index}: {imgResult.filename}
                          </p>
                          <div className="grid grid-cols-2 gap-3 text-xs">
                            {imgResult.vqc4_prediction && (
                              <div className="bg-purple-500/10 p-3 rounded border border-purple-400/20">
                                <p className="text-purple-400 font-semibold mb-2">
                                  <i className="fas fa-atom mr-1"></i>4-Qubit VQC
                                </p>
                                <p className="text-gray-300 mb-2">
                                  {imgResult.vqc4_prediction.plant} - {imgResult.vqc4_prediction.disease}
                                </p>
                                <div className="flex items-center justify-between mt-2 pt-2 border-t border-purple-400/20">
                                  <span className="text-purple-300 text-xs">Confidence:</span>
                                  <span className="text-purple-200 font-bold">{imgResult.vqc4_prediction.confidence.toFixed(2)}%</span>
                                </div>
                              </div>
                            )}
                            {imgResult.vqc8_prediction && (
                              <div className="bg-pink-500/10 p-3 rounded border border-pink-400/20">
                                <p className="text-pink-400 font-semibold mb-2">
                                  <i className="fas fa-atom mr-1"></i>8-Qubit VQC
                                </p>
                                <p className="text-gray-300 mb-2">
                                  {imgResult.vqc8_prediction.plant} - {imgResult.vqc8_prediction.disease}
                                </p>
                                <div className="flex items-center justify-between mt-2 pt-2 border-t border-pink-400/20">
                                  <span className="text-pink-300 text-xs">Confidence:</span>
                                  <span className="text-pink-200 font-bold">{imgResult.vqc8_prediction.confidence.toFixed(2)}%</span>
                                </div>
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

      <style jsx global>{`
        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
      `}</style>
    </div>
  )
}
