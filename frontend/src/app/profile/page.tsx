'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

interface UserProfileData {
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
    emailNotifications: boolean
    language: string
  }
}

interface SchemeApplication {
  _id: string
  farmerName: string
  schemeName: string
  status: 'Pending' | 'Under Review' | 'Approved' | 'Rejected'
  appliedDate: string
  adminRemarks?: string
}

const SOIL_TYPES = ['Alluvial', 'Black', 'Red', 'Laterite', 'Desert', 'Mountain', 'Clay', 'Sandy', 'Loamy', 'Other']
const IRRIGATION_TYPES = ['Drip', 'Sprinkler', 'Flood', 'Rain-fed', 'Canal', 'Tube-well', 'Other']
const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal'
]

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Pending':
      return 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30'
    case 'Under Review':
      return 'bg-blue-500/20 text-blue-300 border-blue-400/30'
    case 'Approved':
      return 'bg-green-500/20 text-green-300 border-green-400/30'
    case 'Rejected':
      return 'bg-red-500/20 text-red-300 border-red-400/30'
    default:
      return 'bg-gray-500/20 text-gray-300 border-gray-400/30'
  }
}

export default function UserProfilePage() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [applications, setApplications] = useState<SchemeApplication[]>([])
  const [loadingApplications, setLoadingApplications] = useState(true)
  
  const [formData, setFormData] = useState<UserProfileData>({
    name: '',
    email: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India'
    },
    farmDetails: {
      farmName: '',
      totalArea: 0,
      areaUnit: 'acre',
      soilType: '',
      irrigationType: []
    },
    preferences: {
      emailNotifications: true,
      language: 'en'
    }
  })

  useEffect(() => {
    if (isLoaded && user) {
      fetchProfile()
      fetchApplications()
    }
  }, [isLoaded, user])

  // Debug: Log form data changes
  useEffect(() => {
    console.log('📊 Current form data state:', formData)
  }, [formData])

  const fetchApplications = async () => {
    try {
      const response = await fetch(`http://localhost:8001/api/schemes/applications/${user?.id}`)
      const data = await response.json()
      if (data.success) {
        setApplications(data.data.slice(0, 3)) // Show only last 3 applications
      }
    } catch (error) {
      console.error('Error fetching applications:', error)
    } finally {
      setLoadingApplications(false)
    }
  }

  const fetchProfile = async () => {
    try {
      console.log('🔍 Fetching profile data...')
      const response = await fetch('/api/user/profile')
      
      if (response.status === 404) {
        console.log('⚠️ Profile not found (404), initializing with Clerk data')
        // Profile doesn't exist, initialize with Clerk data
        setFormData(prev => ({
          ...prev,
          name: user?.fullName || '',
          email: user?.primaryEmailAddress?.emailAddress || '',
          // Ensure nested objects are preserved
          address: {
            street: '',
            city: '',
            state: '',
            pincode: '',
            country: 'India'
          },
          farmDetails: {
            farmName: '',
            totalArea: 0,
            areaUnit: 'acre',
            soilType: '',
            irrigationType: []
          },
          preferences: {
            emailNotifications: true,
            language: 'en'
          }
        }))
        setLoading(false)
        return
      }

      if (!response.ok) {
        console.error('❌ Failed to fetch profile:', response.status, response.statusText)
        throw new Error('Failed to fetch profile')
      }

      const data = await response.json()
      console.log('✅ Profile data received:', data)
      
      // Backend returns profile data directly, not wrapped in success/data
      const newFormData = {
        name: data.name || user?.fullName || '',
        email: data.email || user?.primaryEmailAddress?.emailAddress || '',
        phone: data.phone || '',
        address: {
          street: data.address?.street || '',
          city: data.address?.city || '',
          state: data.address?.state || '',
          pincode: data.address?.pincode || '',
          country: data.address?.country || 'India'
        },
        farmDetails: {
          farmName: data.farmDetails?.farmName || '',
          totalArea: Number(data.farmDetails?.totalArea) || 0,
          areaUnit: data.farmDetails?.areaUnit || 'acre',
          soilType: data.farmDetails?.soilType || '',
          irrigationType: Array.isArray(data.farmDetails?.irrigationType) ? data.farmDetails.irrigationType : []
        },
        preferences: {
          emailNotifications: data.preferences?.emailNotifications !== false,
          language: data.preferences?.language || 'en'
        }
      }
      
      console.log('📝 Setting form data:', newFormData)
      setFormData(newFormData)
    } catch (error) {
      console.error('❌ Error fetching profile:', error)
      // On error, initialize with Clerk data
      setFormData(prev => ({
        ...prev,
        name: user?.fullName || '',
        email: user?.primaryEmailAddress?.emailAddress || ''
      }))
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      console.log('💾 Saving profile data:', formData)
      
      // Always use PUT (backend uses upsert)
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        console.error('❌ Save failed:', errorData)
        throw new Error(errorData.error || errorData.detail || 'Failed to save profile')
      }

      const data = await response.json()
      console.log('✅ Save response:', data)

      if (data.success || response.ok) {
        setMessage({ type: 'success', text: 'Profile saved successfully! Data will remain visible.' })
        
        // Don't refetch - keep the current form data since we just saved it
        // This prevents the form from clearing
        console.log('✅ Profile saved, keeping current form data')
        
        setTimeout(() => setMessage(null), 5000)
      } else {
        throw new Error(data.error || data.detail || 'Failed to save profile')
      }
    } catch (error: any) {
      console.error('❌ Save error:', error)
      setMessage({ type: 'error', text: error.message || 'Failed to save profile' })
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (path: string, value: any) => {
    setFormData(prev => {
      const keys = path.split('.')
      const updated = { ...prev }
      let current: any = updated

      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] }
        current = current[keys[i]]
      }

      current[keys[keys.length - 1]] = value
      return updated
    })
  }

  const toggleIrrigationType = (type: string) => {
    setFormData(prev => ({
      ...prev,
      farmDetails: {
        ...prev.farmDetails,
        irrigationType: prev.farmDetails.irrigationType.includes(type)
          ? prev.farmDetails.irrigationType.filter(t => t !== type)
          : [...prev.farmDetails.irrigationType, type]
      }
    }))
  }

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2d5016]"></div>
      </div>
    )
  }

  // Additional safety check: ensure formData has all required nested objects
  if (!formData.address || !formData.farmDetails || !formData.preferences) {
    console.error('FormData is incomplete:', formData)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error: Profile data is incomplete</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-[#2d5016] text-white rounded-lg hover:bg-[#4a7c59]"
          >
            Reload Page
          </button>
        </div>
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
            <i className="fas fa-user-circle mr-3"></i>User Profile
          </h1>
          <p className="text-gray-300">Manage your personal and farm information</p>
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

        {/* Saved Profile Summary */}
        {(formData.address.street || formData.address.city || formData.address.state || formData.farmDetails.totalArea > 0) && (
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6 mb-6">
            <h2 className="text-2xl font-semibold text-white mb-4">
              <i className="fas fa-info-circle mr-2"></i>Current Profile Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {formData.address.street && (
                <div className="p-3 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">Street Address</p>
                  <p className="text-white font-medium">{formData.address.street}</p>
                </div>
              )}
              {formData.address.city && (
                <div className="p-3 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">City</p>
                  <p className="text-white font-medium">{formData.address.city}</p>
                </div>
              )}
              {formData.address.state && (
                <div className="p-3 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">State</p>
                  <p className="text-white font-medium">{formData.address.state}</p>
                </div>
              )}
              {formData.farmDetails.totalArea > 0 && (
                <div className="p-3 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">Farm Area</p>
                  <p className="text-white font-medium">{formData.farmDetails.totalArea} {formData.farmDetails.areaUnit}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* My Scheme Applications */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold text-white">
              <i className="fas fa-file-alt mr-2 text-emerald-400"></i>My Scheme Applications
            </h2>
            <a
              href="/schemes/applied"
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 text-white rounded-lg font-medium transition-all text-sm"
            >
              <span>View All</span>
              <i className="fas fa-arrow-right"></i>
            </a>
          </div>

          {loadingApplications ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto"></div>
              <p className="text-gray-400 mt-2">Loading applications...</p>
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-8">
              <i className="fas fa-inbox text-4xl text-gray-600 mb-3"></i>
              <p className="text-gray-400">You haven't applied for any schemes yet.</p>
              <a
                href="/schemes"
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors mt-4"
              >
                <i className="fas fa-search"></i>
                <span>Browse Schemes</span>
              </a>
            </div>
          ) : (
            <div className="space-y-3">
              {applications.map((app) => (
                <div
                  key={app._id}
                  className="bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-1">{app.schemeName}</h3>
                      <p className="text-sm text-gray-400">
                        <i className="fas fa-calendar mr-2"></i>
                        Applied: {new Date(app.appliedDate).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                  {app.adminRemarks && (
                    <div className="mt-3 p-2 bg-white/5 rounded border border-white/10">
                      <p className="text-xs text-gray-400 mb-1">Admin Response:</p>
                      <p className="text-sm text-gray-300">{app.adminRemarks}</p>
                    </div>
                  )}
                </div>
              ))}
              {applications.length === 3 && (
                <a
                  href="/schemes/applied"
                  className="block text-center text-emerald-400 hover:text-emerald-300 font-medium py-2"
                >
                  View all applications <i className="fas fa-arrow-right ml-1"></i>
                </a>
              )}
            </div>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
            <h2 className="text-2xl font-semibold text-white mb-4">
              <i className="fas fa-id-card mr-2"></i>Personal Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Phone Number (for SMS alerts)
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
            <h2 className="text-2xl font-semibold text-white mb-4">
              <i className="fas fa-map-marker-alt mr-2"></i>Address
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Street Address
                </label>
                <input
                  type="text"
                  value={formData.address.street}
                  onChange={(e) => handleInputChange('address.street', e.target.value)}
                  placeholder="Enter your street address"
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  City
                </label>
                <input
                  type="text"
                  value={formData.address.city}
                  onChange={(e) => handleInputChange('address.city', e.target.value)}
                  placeholder="Enter your city"
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  State
                </label>
                <select
                  value={formData.address.state}
                  onChange={(e) => handleInputChange('address.state', e.target.value)}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                >
                  <option value="" className="bg-gray-800">Select State</option>
                  {INDIAN_STATES.map(state => (
                    <option key={state} value={state} className="bg-gray-800">{state}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Pincode
                </label>
                <input
                  type="text"
                  value={formData.address.pincode}
                  onChange={(e) => handleInputChange('address.pincode', e.target.value)}
                  maxLength={6}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Country
                </label>
                <input
                  type="text"
                  value={formData.address.country}
                  onChange={(e) => handleInputChange('address.country', e.target.value)}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Farm Details */}
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
            <h2 className="text-2xl font-semibold text-white mb-4">
              <i className="fas fa-tractor mr-2"></i>Farm Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Farm Name
                </label>
                <input
                  type="text"
                  value={formData.farmDetails.farmName}
                  onChange={(e) => handleInputChange('farmDetails.farmName', e.target.value)}
                  placeholder="Enter your farm name"
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Total Area
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.farmDetails.totalArea || ''}
                  onChange={(e) => handleInputChange('farmDetails.totalArea', e.target.value ? parseFloat(e.target.value) : 0)}
                  placeholder="Enter farm area"
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Area Unit
                </label>
                <select
                  value={formData.farmDetails.areaUnit}
                  onChange={(e) => handleInputChange('farmDetails.areaUnit', e.target.value)}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                >
                  <option value="acre" className="bg-gray-800">Acre</option>
                  <option value="hectare" className="bg-gray-800">Hectare</option>
                  <option value="bigha" className="bg-gray-800">Bigha</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Soil Type
                </label>
                <select
                  value={formData.farmDetails.soilType}
                  onChange={(e) => handleInputChange('farmDetails.soilType', e.target.value)}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                >
                  <option value="" className="bg-gray-800">Select Soil Type</option>
                  {SOIL_TYPES.map(type => (
                    <option key={type} value={type} className="bg-gray-800">{type}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Irrigation Type (select all that apply)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {IRRIGATION_TYPES.map(type => (
                    <label key={type} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.farmDetails.irrigationType.includes(type)}
                        onChange={() => toggleIrrigationType(type)}
                        className="w-4 h-4 text-emerald-400 border-gray-300 rounded focus:ring-[#4a7c59]"
                      />
                      <span className="text-sm text-gray-200">{type}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
            <h2 className="text-2xl font-semibold text-white mb-4">
              <i className="fas fa-bell mr-2"></i>Notification Preferences
            </h2>
            <div className="space-y-4">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.preferences.emailNotifications}
                  onChange={(e) => handleInputChange('preferences.emailNotifications', e.target.checked)}
                  className="w-5 h-5 text-emerald-400 border-gray-300 rounded focus:ring-[#4a7c59]"
                />
                <span className="text-gray-200">
                  <i className="fas fa-envelope mr-2 text-emerald-400"></i>
                  Receive Email notifications
                </span>
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-3 border border-white/20 rounded-lg text-white hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-lg hover:shadow-lg hover:shadow-emerald-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Saving...
                </>
              ) : (
                <>
                  <i className="fas fa-save mr-2"></i>
                  Save Profile
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}



