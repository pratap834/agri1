'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'

interface UserDetails {
  userId: string
  profile: {
    name: string
    email: string
    phone: string
    address: {
      street: string
      city: string
      state: string
      pincode: string
      country: string
    }
    farmDetails: {
      farmName: string
      totalArea: number
      areaUnit: string
      soilType: string
      irrigationType: string[]
    }
    preferences: {
      smsNotifications: boolean
      emailNotifications: boolean
      language: string
    }
  }
  predictions: {
    crop: any[]
    fertilizer: any[]
    disease: any[]
    quantumDisease: any[]
  }
  marketActivities: any[]
  createdAt: string
  updatedAt: string
}

export default function AdminUserDetailPage() {
  const router = useRouter()
  const params = useParams()
  const userId = params.userId as string
  
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'profile' | 'predictions' | 'market'>('profile')

  useEffect(() => {
    // Check if admin is logged in
    const token = localStorage.getItem('adminToken')
    if (!token) {
      router.push('/admin/login')
      return
    }
    
    fetchUserDetails(token)
  }, [userId])

  const fetchUserDetails = async (token: string) => {
    try {
      setLoading(true)
      const response = await fetch(`http://localhost:8001/api/admin/user/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const data = await response.json()
      
      if (data.success) {
        setUserDetails(data.data)
      }
    } catch (error) {
      console.error('Error fetching user details:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-white">Loading user details...</p>
        </div>
      </div>
    )
  }

  if (!userDetails) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <i className="fas fa-user-slash text-6xl text-gray-500 mb-4"></i>
          <p className="text-white text-xl mb-4">User not found</p>
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="flex items-center text-white hover:text-emerald-400 mb-4 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-lg transition-all hover:bg-white/20"
          >
            <i className="fas fa-arrow-left mr-2"></i> Back to Dashboard
          </button>
          <h1 className="text-4xl font-bold text-white mb-2">
            <i className="fas fa-user-circle mr-3 text-emerald-400"></i>
            {userDetails.profile.name}
          </h1>
          <p className="text-gray-400">{userDetails.profile.email}</p>
        </div>

        {/* User Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
            <div className="text-center">
              <i className="fas fa-seedling text-3xl text-emerald-400 mb-2"></i>
              <p className="text-2xl font-bold text-white">{userDetails.predictions.crop.length}</p>
              <p className="text-sm text-gray-300">Crop Predictions</p>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
            <div className="text-center">
              <i className="fas fa-flask text-3xl text-blue-400 mb-2"></i>
              <p className="text-2xl font-bold text-white">{userDetails.predictions.fertilizer.length}</p>
              <p className="text-sm text-gray-300">Fertilizer Predictions</p>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
            <div className="text-center">
              <i className="fas fa-atom text-3xl text-purple-400 mb-2"></i>
              <p className="text-2xl font-bold text-white">{userDetails.predictions.quantumDisease.length}</p>
              <p className="text-sm text-gray-300">Quantum Disease Detection</p>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
            <div className="text-center">
              <i className="fas fa-brain text-3xl text-pink-400 mb-2"></i>
              <p className="text-2xl font-bold text-white">{userDetails.predictions.disease.length}</p>
              <p className="text-sm text-gray-300">Normal CNN Detection</p>
            </div>
          </div>
        </div>

        {/* Market Activities Card */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
            <div className="text-center">
              <i className="fas fa-shopping-cart text-3xl text-amber-400 mb-2"></i>
              <p className="text-2xl font-bold text-white">{userDetails.marketActivities.length}</p>
              <p className="text-sm text-gray-300">Market Trades</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="flex space-x-2 bg-white/10 backdrop-blur-xl rounded-lg p-2 border border-white/20">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
                activeTab === 'profile'
                  ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white'
                  : 'text-gray-300 hover:bg-white/10'
              }`}
            >
              <i className="fas fa-user mr-2"></i>Profile
            </button>
            <button
              onClick={() => setActiveTab('predictions')}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
                activeTab === 'predictions'
                  ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white'
                  : 'text-gray-300 hover:bg-white/10'
              }`}
            >
              <i className="fas fa-chart-line mr-2"></i>Predictions
            </button>
            <button
              onClick={() => setActiveTab('market')}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
                activeTab === 'market'
                  ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white'
                  : 'text-gray-300 hover:bg-white/10'
              }`}
            >
              <i className="fas fa-store mr-2"></i>Market
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            {/* Personal Information */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
              <h2 className="text-2xl font-semibold text-white mb-4">
                <i className="fas fa-id-card mr-2"></i>Personal Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">Full Name</p>
                  <p className="text-white font-medium">{userDetails.profile.name}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">Email</p>
                  <p className="text-white font-medium">{userDetails.profile.email}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">Phone</p>
                  <p className="text-white font-medium">{userDetails.profile.phone || 'N/A'}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">User ID</p>
                  <p className="text-white font-medium text-xs">{userDetails.userId}</p>
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
              <h2 className="text-2xl font-semibold text-white mb-4">
                <i className="fas fa-map-marker-alt mr-2"></i>Address
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">Street</p>
                  <p className="text-white font-medium">{userDetails.profile.address.street || 'N/A'}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">City</p>
                  <p className="text-white font-medium">{userDetails.profile.address.city || 'N/A'}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">State</p>
                  <p className="text-white font-medium">{userDetails.profile.address.state || 'N/A'}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">Pincode</p>
                  <p className="text-white font-medium">{userDetails.profile.address.pincode || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Farm Details */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
              <h2 className="text-2xl font-semibold text-white mb-4">
                <i className="fas fa-tractor mr-2"></i>Farm Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">Farm Name</p>
                  <p className="text-white font-medium">{userDetails.profile.farmDetails.farmName || 'N/A'}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">Total Area</p>
                  <p className="text-white font-medium">
                    {userDetails.profile.farmDetails.totalArea} {userDetails.profile.farmDetails.areaUnit}
                  </p>
                </div>
                <div className="p-4 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">Soil Type</p>
                  <p className="text-white font-medium">{userDetails.profile.farmDetails.soilType || 'N/A'}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">Irrigation Types</p>
                  <p className="text-white font-medium">
                    {userDetails.profile.farmDetails.irrigationType?.join(', ') || 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'predictions' && (
          <div className="space-y-6">
            {/* Crop Predictions */}
            {userDetails.predictions.crop.length > 0 && (
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
                <h2 className="text-2xl font-semibold text-white mb-4">
                  <i className="fas fa-seedling mr-2 text-emerald-400"></i>
                  Crop Recommendations ({userDetails.predictions.crop.length})
                </h2>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {userDetails.predictions.crop.map((pred, idx) => (
                    <div key={idx} className="p-4 bg-emerald-500/10 border border-emerald-400/30 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-white font-semibold">{pred.recommended_crop}</p>
                          <p className="text-sm text-gray-400">
                            {new Date(pred.timestamp).toLocaleString()}
                          </p>
                        </div>
                        <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-sm">
                          {pred.confidence}% confidence
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fertilizer Predictions */}
            {userDetails.predictions.fertilizer.length > 0 && (
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
                <h2 className="text-2xl font-semibold text-white mb-4">
                  <i className="fas fa-flask mr-2 text-blue-400"></i>
                  Fertilizer Recommendations ({userDetails.predictions.fertilizer.length})
                </h2>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {userDetails.predictions.fertilizer.map((pred, idx) => (
                    <div key={idx} className="p-4 bg-blue-500/10 border border-blue-400/30 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-white font-semibold">{pred.recommended_fertilizer}</p>
                          <p className="text-sm text-gray-400">
                            {new Date(pred.timestamp).toLocaleString()}
                          </p>
                        </div>
                        <span className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm">
                          {pred.confidence}% confidence
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quantum Disease Detection */}
            {userDetails.predictions.quantumDisease.length > 0 && (
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
                <h2 className="text-2xl font-semibold text-white mb-4">
                  <i className="fas fa-atom mr-2 text-purple-400"></i>
                  Quantum Disease Detection ({userDetails.predictions.quantumDisease.length})
                </h2>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {userDetails.predictions.quantumDisease.map((pred, idx) => (
                    <div key={idx} className="p-4 bg-purple-500/10 border border-purple-400/30 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-white font-semibold">
                            {pred.plant} - {pred.disease}
                          </p>
                          <p className="text-sm text-gray-400">
                            {new Date(pred.timestamp || pred.created_at).toLocaleString()}
                          </p>
                          {pred.severity && (
                            <span className={`inline-block mt-2 px-2 py-1 rounded text-xs ${
                              pred.severity === 'High' ? 'bg-red-500/20 text-red-300' :
                              pred.severity === 'Medium' ? 'bg-yellow-500/20 text-yellow-300' :
                              'bg-green-500/20 text-green-300'
                            }`}>
                              Severity: {pred.severity}
                            </span>
                          )}
                        </div>
                        <span className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm">
                          {pred.confidence}% confidence
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Normal CNN Disease Detection */}
            {userDetails.predictions.disease.length > 0 && (
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
                <h2 className="text-2xl font-semibold text-white mb-4">
                  <i className="fas fa-brain mr-2 text-pink-400"></i>
                  Normal CNN Disease Detection ({userDetails.predictions.disease.length})
                </h2>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {userDetails.predictions.disease.map((pred, idx) => (
                    <div key={idx} className="p-4 bg-pink-500/10 border border-pink-400/30 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-white font-semibold">
                            {pred.plant} - {pred.disease}
                          </p>
                          <p className="text-sm text-gray-400">
                            {new Date(pred.timestamp).toLocaleString()}
                          </p>
                          {pred.severity && (
                            <span className={`inline-block mt-2 px-2 py-1 rounded text-xs ${
                              pred.severity === 'High' ? 'bg-red-500/20 text-red-300' :
                              pred.severity === 'Medium' ? 'bg-yellow-500/20 text-yellow-300' :
                              'bg-green-500/20 text-green-300'
                            }`}>
                              Severity: {pred.severity}
                            </span>
                          )}
                        </div>
                        <span className="px-3 py-1 bg-pink-500/20 text-pink-300 rounded-full text-sm">
                          {pred.confidence}% confidence
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'market' && (
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
            <h2 className="text-2xl font-semibold text-white mb-4">
              <i className="fas fa-store mr-2"></i>Market Activities ({userDetails.marketActivities.length})
            </h2>
            {userDetails.marketActivities.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <i className="fas fa-shopping-cart text-6xl mb-4"></i>
                <p>No market activities</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-amber-600 to-amber-500 text-white">
                      <th className="border border-white/20 p-4 text-left">Crop</th>
                      <th className="border border-white/20 p-4 text-right">Quantity (kg)</th>
                      <th className="border border-white/20 p-4 text-right">Price/kg</th>
                      <th className="border border-white/20 p-4 text-left">Listed On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userDetails.marketActivities.map((trade, idx) => (
                      <tr key={idx} className="hover:bg-white/5">
                        <td className="border border-white/20 p-4 text-white capitalize">
                          {trade.crop}
                        </td>
                        <td className="border border-white/20 p-4 text-white text-right">
                          {trade.quantity}
                        </td>
                        <td className="border border-white/20 p-4 text-emerald-400 text-right">
                          ₹{trade.pricePerKg}
                        </td>
                        <td className="border border-white/20 p-4 text-gray-300">
                          {trade.listedOn}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
