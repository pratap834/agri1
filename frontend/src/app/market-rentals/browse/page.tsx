'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import CloudinaryImage from '@/components/CloudinaryImage'

const EQUIPMENT_CATEGORIES = [
  'All',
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

export default function BrowseRentalsPage() {
  const { user } = useUser()
  const router = useRouter()
  const [rentals, setRentals] = useState<any[]>([])
  const [filteredRentals, setFilteredRentals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [selectedEquipment, setSelectedEquipment] = useState<any>(null)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  
  // Filters
  const [filters, setFilters] = useState({
    category: 'All',
    location: '',
    maxPrice: ''
  })

  // Booking form
  const [bookingForm, setBookingForm] = useState({
    startDate: '',
    endDate: '',
    renterPhone: '',
    notes: ''
  })

  useEffect(() => {
    fetchRentals()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [rentals, filters])

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }

  const fetchRentals = async () => {
    try {
      const response = await fetch('http://localhost:8004/api/rentals/browse')
      const data = await response.json()
      
      if (data.success) {
        setRentals(data.rentals || [])
        setFilteredRentals(data.rentals || [])
      }
    } catch (error) {
      console.error('Error fetching rentals:', error)
      showMessage('error', 'Failed to load equipment listings')
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...rentals]

    if (filters.category !== 'All') {
      filtered = filtered.filter(r => r.category === filters.category)
    }

    if (filters.location) {
      filtered = filtered.filter(r => 
        r.location.toLowerCase().includes(filters.location.toLowerCase())
      )
    }

    if (filters.maxPrice) {
      filtered = filtered.filter(r => r.pricePerDay <= parseFloat(filters.maxPrice))
    }

    setFilteredRentals(filtered)
  }

  const handleBooking = async () => {
    if (!user) {
      showMessage('error', 'Please sign in to book equipment')
      return
    }

    if (!bookingForm.startDate || !bookingForm.endDate || !bookingForm.renterPhone) {
      showMessage('error', 'Please fill in all required fields')
      return
    }

    // Calculate total days and price
    const start = new Date(bookingForm.startDate)
    const end = new Date(bookingForm.endDate)
    const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    
    if (totalDays <= 0) {
      showMessage('error', 'End date must be after start date')
      return
    }

    const totalPrice = totalDays * selectedEquipment.pricePerDay

    setBookingLoading(true)

    try {
      const response = await fetch('http://localhost:8004/api/rentals/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          equipmentId: selectedEquipment._id,
          renterId: user.id,
          renterName: user.fullName || user.username || 'Anonymous',
          renterEmail: user.primaryEmailAddress?.emailAddress || '',
          renterPhone: bookingForm.renterPhone,
          startDate: bookingForm.startDate,
          endDate: bookingForm.endDate,
          totalDays: totalDays,
          totalPrice: totalPrice,
          notes: bookingForm.notes || ''
        })
      })

      const data = await response.json()

      if (data.success) {
        showMessage('success', 'Booking request sent successfully! 🎉')
        setShowBookingModal(false)
        setBookingForm({
          startDate: '',
          endDate: '',
          renterPhone: '',
          notes: ''
        })
        setTimeout(() => {
          window.location.href = '/market-rentals/my-transactions'
        }, 2000)
      } else {
        showMessage('error', data.message || 'Failed to book equipment')
      }
    } catch (error) {
      console.error('Error booking equipment:', error)
      showMessage('error', 'Failed to book equipment. Please try again.')
    } finally {
      setBookingLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="bg-white border border-green-500/20 rounded-lg shadow-lg p-8 text-center">
            <i className="fas fa-sign-in-alt text-6xl text-green-600 mb-4"></i>
            <h2 className="text-2xl font-bold mb-2">Authentication Required</h2>
            <p className="text-gray-600">Please sign in to browse and book equipment</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-8">
      <div className="container mx-auto px-4 max-w-7xl">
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

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            Browse Equipment Rentals
          </h1>
          <p className="text-gray-600">Find and book farming equipment from nearby farmers</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <i className="fas fa-filter text-green-600"></i>
            <h3 className="text-lg font-semibold">Filters</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                value={filters.category}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
              >
                {EQUIPMENT_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <i className="fas fa-map-marker-alt mr-1"></i>
                Location
              </label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Search by location..."
                value={filters.location}
                onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <i className="fas fa-rupee-sign mr-1"></i>
                Max Price/Day (₹)
              </label>
              <input
                type="number"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="e.g., 5000"
                value={filters.maxPrice}
                onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
              />
            </div>
          </div>
        </div>

        {/* Equipment Grid */}
        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading equipment...</p>
          </div>
        ) : filteredRentals.length === 0 ? (
          <div className="text-center py-16">
            <i className="fas fa-inbox text-6xl text-gray-400 mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Equipment Found</h3>
            <p className="text-gray-600">Try adjusting your filters or check back later</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRentals.map((equipment) => (
              <div key={equipment._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
                {/* Equipment Image */}
                {equipment.imageUrl ? (
                  <CloudinaryImage
                    src={equipment.imageUrl}
                    alt={String(equipment.equipmentName || 'Equipment')}
                    width={400}
                    height={250}
                    className="w-full h-48"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                    <i className="fas fa-tractor text-6xl text-gray-400"></i>
                  </div>
                )}

                {/* Equipment Details */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-xl font-bold text-gray-800">{String(equipment.equipmentName || 'Equipment')}</h3>
                    {equipment.availability && (
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                        Available
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-gray-600 mb-2">
                    <i className="fas fa-tag mr-1"></i>
                    {String(equipment.category || 'N/A')}
                  </p>

                  <p className="text-gray-700 text-sm mb-4 line-clamp-2">{String(equipment.description || 'No description')}</p>

                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex items-center text-gray-600">
                      <i className="fas fa-map-marker-alt w-5"></i>
                      <span>{String(equipment.location || 'N/A')}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <i className="fas fa-user w-5"></i>
                      <span>{String(equipment.userName || 'Anonymous')}</span>
                    </div>
                    <div className="flex items-center text-green-600 font-semibold text-lg">
                      <i className="fas fa-rupee-sign w-5"></i>
                      <span>{Number(equipment.pricePerDay) || 0}/day</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedEquipment(equipment)
                      setShowBookingModal(true)
                    }}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white py-2 px-4 rounded-lg transition-colors font-semibold"
                  >
                    <i className="fas fa-calendar-check mr-2"></i>
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Booking Modal */}
        {showBookingModal && selectedEquipment && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 p-6 border-b">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Book Equipment</h2>
                    <p className="text-gray-600">{String(selectedEquipment.equipmentName || 'Equipment')}</p>
                  </div>
                  <button
                    onClick={() => setShowBookingModal(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <i className="fas fa-times text-2xl"></i>
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6">
                {/* Equipment Summary */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold mb-3">Equipment Details</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Category:</span>
                      <span className="font-medium">{String(selectedEquipment.category || 'N/A')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Location:</span>
                      <span className="font-medium">{String(selectedEquipment.location || 'N/A')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Price:</span>
                      <span className="font-medium text-green-600">₹{Number(selectedEquipment.pricePerDay) || 0}/day</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Owner:</span>
                      <span className="font-medium">{String(selectedEquipment.userName || 'Anonymous')}</span>
                    </div>
                  </div>
                </div>

                {/* Booking Form */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Start Date *
                      </label>
                      <input
                        type="date"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        value={bookingForm.startDate}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, startDate: e.target.value }))}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        End Date *
                      </label>
                      <input
                        type="date"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        value={bookingForm.endDate}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, endDate: e.target.value }))}
                        min={bookingForm.startDate || new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Your Phone Number *
                    </label>
                    <input
                      type="tel"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="+91 9876543210"
                      value={bookingForm.renterPhone}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, renterPhone: e.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notes (Optional)
                    </label>
                    <textarea
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      rows={3}
                      placeholder="Any special requirements or questions..."
                      value={bookingForm.notes}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, notes: e.target.value }))}
                    />
                  </div>

                  {/* Price Calculation Display */}
                  {bookingForm.startDate && bookingForm.endDate && (() => {
                    const start = new Date(bookingForm.startDate)
                    const end = new Date(bookingForm.endDate)
                    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
                    const total = days * selectedEquipment.pricePerDay
                    
                    if (days > 0) {
                      return (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-gray-700">Rental Duration:</span>
                            <span className="font-semibold text-gray-900">{days} day{days > 1 ? 's' : ''}</span>
                          </div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-gray-700">Price per Day:</span>
                            <span className="font-semibold text-gray-900">₹{Number(selectedEquipment.pricePerDay) || 0}</span>
                          </div>
                          <div className="border-t border-green-300 pt-2 mt-2">
                            <div className="flex justify-between items-center">
                              <span className="text-lg font-bold text-gray-900">Total Amount:</span>
                              <span className="text-2xl font-bold text-green-600">₹{total.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      )
                    }
                    return null
                  })()}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-4 border-t">
                  <button
                    onClick={() => setShowBookingModal(false)}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBooking}
                    disabled={bookingLoading}
                    className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white py-3 px-6 rounded-lg transition-colors font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {bookingLoading ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i>
                        Processing...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-check"></i>
                        Confirm Booking
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
