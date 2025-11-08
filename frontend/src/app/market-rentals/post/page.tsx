'use client'

import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import EquipmentImageUpload from '@/components/EquipmentImageUpload'

const EQUIPMENT_CATEGORIES = [
  'Tractor',
  'Harvester',
  'Plough',
  'Cultivator',
  'Seed Drill',
  'Sprayer',
  'Irrigation Equipment',
  'Thresher',
  'Trailer',
  'Other'
]

export default function PostEquipmentPage() {
  const { user } = useUser()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  
  const [formData, setFormData] = useState({
    equipmentName: '',
    description: '',
    category: '',
    pricePerDay: '',
    location: '',
    userPhone: '',
    imageUrl: '',
    imagePublicId: '', // Store Cloudinary public ID for deletion
    specifications: {
      condition: '',
      yearOfManufacture: '',
      brand: ''
    }
  })

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSpecChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      specifications: {
        ...prev.specifications,
        [field]: value
      }
    }))
  }

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      showMessage('error', 'Please sign in to post equipment')
      return
    }

    // Validation
    if (!formData.equipmentName || !formData.description || !formData.category || 
        !formData.pricePerDay || !formData.location || !formData.userPhone) {
      showMessage('error', 'Please fill in all required fields')
      return
    }

    if (parseFloat(formData.pricePerDay) <= 0) {
      showMessage('error', 'Price per day must be greater than 0')
      return
    }

    setLoading(true)

    try {
      const payload = {
        equipmentName: formData.equipmentName,
        description: formData.description,
        category: formData.category,
        pricePerDay: parseFloat(formData.pricePerDay),
        location: formData.location,
        userId: user.id,
        userName: user.fullName || user.username || 'Anonymous',
        userEmail: user.primaryEmailAddress?.emailAddress || '',
        userPhone: formData.userPhone,
        imageUrl: formData.imageUrl || null,
        specifications: formData.specifications,
        availability: true
      }

      const response = await fetch('http://localhost:8004/api/rentals/post', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      })

      const data = await response.json()

      if (data.success) {
        showMessage('success', 'Equipment posted successfully! 🎉')
        setSubmitted(true)
        
        // Reset form
        setTimeout(() => {
          setFormData({
            equipmentName: '',
            description: '',
            category: '',
            pricePerDay: '',
            location: '',
            userPhone: '',
            imageUrl: '',
            imagePublicId: '',
            specifications: {
              condition: '',
              yearOfManufacture: '',
              brand: ''
            }
          })
          setSubmitted(false)
        }, 3000)
      } else {
        showMessage('error', data.message || 'Failed to post equipment')
      }
    } catch (error) {
      console.error('Error posting equipment:', error)
      showMessage('error', 'Failed to post equipment. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="bg-white border border-yellow-500/20 rounded-lg shadow-lg p-8 text-center">
            <i className="fas fa-sign-in-alt text-6xl text-yellow-600 mb-4"></i>
            <h2 className="text-2xl font-bold mb-2">Authentication Required</h2>
            <p className="text-gray-600">Please sign in to post equipment for rent</p>
          </div>
        </div>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="bg-white border-2 border-green-500 rounded-lg shadow-lg bg-green-500/5 p-12 text-center">
            <i className="fas fa-check-circle text-8xl text-green-500 mb-6"></i>
            <h2 className="text-3xl font-bold text-green-600 mb-4">Equipment Posted Successfully!</h2>
            <p className="text-gray-600 mb-8 text-lg">
              Your equipment is now live and available for rent. Potential renters will be able to see and book it.
            </p>
            <button 
              onClick={() => window.location.href = '/market-rentals'}
              className="bg-green-600 hover:bg-green-700 text-white py-3 px-8 rounded-lg transition-colors"
            >
              Back to Marketplace
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Back Button */}
        <div className="mb-6">
          <button
            onClick={() => router.push('/market-rentals')}
            className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg transition-colors shadow-sm"
          >
            <i className="fas fa-arrow-left"></i>
            <span>Back to Market Rentals</span>
          </button>
        </div>

        {/* Message Alert */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' 
              ? 'bg-green-100 border border-green-400 text-green-700' 
              : 'bg-red-100 border border-red-400 text-red-700'
          }`}>
            <div className="flex items-center gap-2">
              <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
              <span>{message.text}</span>
            </div>
          </div>
        )}

        <div className="bg-white border border-yellow-500/20 rounded-lg shadow-lg">
          {/* Header */}
          <div className="bg-gradient-to-r from-yellow-500/10 to-green-500/10 p-6 rounded-t-lg border-b">
            <div className="flex items-center gap-3">
              <i className="fas fa-tractor text-3xl text-yellow-600"></i>
              <div>
                <h1 className="text-2xl font-bold">Post Equipment for Rent</h1>
                <p className="text-gray-600">Share your farming equipment and earn extra income</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-8">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">Basic Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="equipmentName" className="block text-sm font-medium text-gray-700 mb-1">
                    Equipment Name *
                  </label>
                  <input
                    id="equipmentName"
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    placeholder="e.g., John Deere Tractor 5050D"
                    value={formData.equipmentName}
                    onChange={(e) => handleChange('equipmentName', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                    Category *
                  </label>
                  <select
                    id="category"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    value={formData.category}
                    onChange={(e) => handleChange('category', e.target.value)}
                    required
                  >
                    <option value="">Select category</option>
                    {EQUIPMENT_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  id="description"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="Describe your equipment, its condition, features, and any special notes..."
                  rows={4}
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Pricing & Location */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">Pricing & Location</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pricePerDay" className="block text-sm font-medium text-gray-700 mb-1">
                    <i className="fas fa-rupee-sign mr-1"></i>
                    Price per Day (₹) *
                  </label>
                  <input
                    id="pricePerDay"
                    type="number"
                    step="0.01"
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    placeholder="e.g., 2500"
                    value={formData.pricePerDay}
                    onChange={(e) => handleChange('pricePerDay', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                    <i className="fas fa-map-marker-alt mr-1"></i>
                    Location *
                  </label>
                  <input
                    id="location"
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    placeholder="e.g., Punjab, India"
                    value={formData.location}
                    onChange={(e) => handleChange('location', e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">Contact Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="userPhone" className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    id="userPhone"
                    type="tel"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    placeholder="+91 9876543210"
                    value={formData.userPhone}
                    onChange={(e) => handleChange('userPhone', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="userEmail" className="block text-sm font-medium text-gray-700 mb-1">
                    Email (Auto-filled)
                  </label>
                  <input
                    id="userEmail"
                    type="email"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                    value={user.primaryEmailAddress?.emailAddress || ''}
                    disabled
                  />
                </div>
              </div>
            </div>

            {/* Specifications (Optional) */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">Specifications (Optional)</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="brand" className="block text-sm font-medium text-gray-700 mb-1">
                    Brand
                  </label>
                  <input
                    id="brand"
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    placeholder="e.g., John Deere"
                    value={formData.specifications.brand}
                    onChange={(e) => handleSpecChange('brand', e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="yearOfManufacture" className="block text-sm font-medium text-gray-700 mb-1">
                    Year
                  </label>
                  <input
                    id="yearOfManufacture"
                    type="number"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    placeholder="e.g., 2020"
                    value={formData.specifications.yearOfManufacture}
                    onChange={(e) => handleSpecChange('yearOfManufacture', e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="condition" className="block text-sm font-medium text-gray-700 mb-1">
                    Condition
                  </label>
                  <select
                    id="condition"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    value={formData.specifications.condition}
                    onChange={(e) => handleSpecChange('condition', e.target.value)}
                  >
                    <option value="">Select condition</option>
                    <option value="Excellent">Excellent</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>
              </div>

              {/* Equipment Photo Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <i className="fas fa-camera mr-1"></i>
                  Equipment Photo
                </label>
                <EquipmentImageUpload
                  onUploadComplete={(url, publicId) => {
                    setFormData(prev => ({
                      ...prev,
                      imageUrl: url,
                      imagePublicId: publicId
                    }))
                    showMessage('success', 'Photo uploaded successfully!')
                  }}
                  onUploadError={(error) => {
                    showMessage('error', error)
                  }}
                  existingImageUrl={formData.imageUrl}
                  disabled={loading}
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-4 border-t">
              <button 
                type="submit" 
                className="flex-1 bg-gradient-to-r from-yellow-600 to-green-600 hover:from-yellow-700 hover:to-green-700 text-white py-3 px-6 rounded-lg transition-colors font-semibold flex items-center justify-center gap-2"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Posting Equipment...
                  </>
                ) : (
                  <>
                    <i className="fas fa-upload"></i>
                    Post Equipment
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
