'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

interface SchemeApplication {
  _id: string
  userId: string
  farmerName: string
  userEmail: string
  userPhone: string
  schemeName: string
  landArea: string
  cropType: string
  district: string
  village: string
  bankAccountNo: string
  aadharNumber: string
  remarks: string
  status: 'Pending' | 'Under Review' | 'Approved' | 'Rejected'
  appliedDate: string
  adminRemarks?: string
  reviewedBy?: string
  reviewedAt?: string
  createdAt: string
}

export default function AdminSchemeApplicationsPage() {
  const { user } = useUser()
  const router = useRouter()
  const [applications, setApplications] = useState<SchemeApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('Pending')
  const [selectedApp, setSelectedApp] = useState<SchemeApplication | null>(null)
  const [reviewStatus, setReviewStatus] = useState<'Under Review' | 'Approved' | 'Rejected'>('Under Review')
  const [adminRemarks, setAdminRemarks] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  // Check if user is admin
  const isAdmin = user?.primaryEmailAddress?.emailAddress === 'pratapsubramani@gmail.com'

  useEffect(() => {
    if (!isAdmin) {
      router.push('/')
      return
    }
    fetchApplications()
  }, [filter, isAdmin])

  const fetchApplications = async () => {
    try {
      setLoading(true)
      const response = await fetch(`http://localhost:8001/api/admin/scheme-applications?status=${filter}`)
      const data = await response.json()

      if (data.success) {
        setApplications(data.data)
      }
    } catch (error) {
      console.error('Error fetching applications:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleReview = async () => {
    if (!selectedApp || !adminRemarks.trim()) {
      setMessage({ type: 'error', text: 'Please provide remarks for your review' })
      return
    }

    try {
      setSubmitting(true)
      setMessage(null)

      const response = await fetch(`http://localhost:8001/api/admin/scheme-applications/${selectedApp._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: reviewStatus,
          adminRemarks: adminRemarks.trim(),
          reviewedBy: user?.fullName || user?.primaryEmailAddress?.emailAddress || 'Admin'
        })
      })

      const data = await response.json()

      if (data.success) {
        setMessage({ type: 'success', text: `Application ${reviewStatus.toLowerCase()} successfully! Email sent to farmer.` })
        setSelectedApp(null)
        setAdminRemarks('')
        setReviewStatus('Under Review')
        fetchApplications() // Refresh list
        setTimeout(() => setMessage(null), 5000)
      } else {
        throw new Error(data.error || 'Failed to update application')
      }
    } catch (error: any) {
      console.error('Error reviewing application:', error)
      setMessage({ type: 'error', text: error.message || 'Failed to submit review' })
    } finally {
      setSubmitting(false)
    }
  }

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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'fa-clock'
      case 'Under Review':
        return 'fa-search'
      case 'Approved':
        return 'fa-check-circle'
      case 'Rejected':
        return 'fa-times-circle'
      default:
        return 'fa-info-circle'
    }
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-lg font-medium transition-colors border border-white/20 mb-6"
          >
            <i className="fas fa-arrow-left"></i>
            <span>Back to Admin Dashboard</span>
          </button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                <i className="fas fa-clipboard-check mr-3 text-indigo-400"></i>
                Scheme Applications Review
              </h1>
              <p className="text-gray-400">Review and manage farmer scheme applications</p>
            </div>
          </div>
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

        {/* Filter Tabs */}
        <div className="bg-white/10 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 p-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {['Pending', 'Under Review', 'Approved', 'Rejected', 'All'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  filter === status
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white/5 text-gray-300 hover:bg-white/10'
                }`}
              >
                {status}
                {applications.length > 0 && (
                  <span className="ml-2 text-xs bg-white/20 px-2 py-0.5 rounded-full">
                    {applications.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Applications List */}
        {loading ? (
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto mb-4"></div>
            <p className="text-white">Loading applications...</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-12 text-center">
            <i className="fas fa-inbox text-6xl text-gray-600 mb-4"></i>
            <h3 className="text-2xl font-semibold text-white mb-2">No Applications Found</h3>
            <p className="text-gray-400">
              No {filter.toLowerCase()} applications at this time.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {applications.map((app) => (
              <div
                key={app._id}
                className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 overflow-hidden hover:shadow-2xl transition-all"
              >
                {/* Application Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-indigo-500 p-6 text-white">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold mb-2">{app.schemeName}</h3>
                      <div className="flex items-center gap-4 text-sm text-indigo-100">
                        <span>
                          <i className="fas fa-user mr-2"></i>
                          {app.farmerName}
                        </span>
                        <span>
                          <i className="fas fa-calendar mr-2"></i>
                          Applied: {new Date(app.appliedDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-sm font-bold border flex items-center gap-2 ${getStatusColor(app.status)}`}>
                      <i className={`fas ${getStatusIcon(app.status)}`}></i>
                      {app.status}
                    </span>
                  </div>
                </div>

                {/* Application Details */}
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Email</p>
                      <p className="text-white font-medium">
                        <i className="fas fa-envelope text-blue-400 mr-2"></i>
                        {app.userEmail}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Phone</p>
                      <p className="text-white font-medium">
                        <i className="fas fa-phone text-green-400 mr-2"></i>
                        {app.userPhone}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Land Area</p>
                      <p className="text-white font-medium">
                        <i className="fas fa-map-marked-alt text-emerald-400 mr-2"></i>
                        {app.landArea} acres
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Crop Type</p>
                      <p className="text-white font-medium">
                        <i className="fas fa-seedling text-green-400 mr-2"></i>
                        {app.cropType}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Location</p>
                      <p className="text-white font-medium">
                        <i className="fas fa-map-marker-alt text-blue-400 mr-2"></i>
                        {app.village}, {app.district}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Bank Account</p>
                      <p className="text-white font-medium">
                        <i className="fas fa-university text-purple-400 mr-2"></i>
                        {app.bankAccountNo}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Aadhar Number</p>
                      <p className="text-white font-medium">
                        <i className="fas fa-id-card text-amber-400 mr-2"></i>
                        {app.aadharNumber}
                      </p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-xs text-gray-400 mb-1">Application ID</p>
                      <p className="text-white font-medium text-xs">
                        <i className="fas fa-hashtag text-gray-400 mr-1"></i>
                        {app._id}
                      </p>
                    </div>
                  </div>

                  {/* Farmer Remarks */}
                  {app.remarks && (
                    <div className="mb-6">
                      <p className="text-xs text-gray-400 mb-2">Farmer's Remarks</p>
                      <p className="text-gray-300 text-sm bg-white/5 rounded-lg p-3 border border-white/10">
                        {app.remarks}
                      </p>
                    </div>
                  )}

                  {/* Previous Admin Response */}
                  {app.adminRemarks && (
                    <div className={`p-4 rounded-lg border mb-6 ${
                      app.status === 'Approved' 
                        ? 'bg-green-500/10 border-green-400/30' 
                        : app.status === 'Rejected'
                        ? 'bg-red-500/10 border-red-400/30'
                        : 'bg-blue-500/10 border-blue-400/30'
                    }`}>
                      <div className="flex items-start gap-3">
                        <i className={`fas fa-user-shield text-2xl ${
                          app.status === 'Approved' 
                            ? 'text-green-400' 
                            : app.status === 'Rejected'
                            ? 'text-red-400'
                            : 'text-blue-400'
                        }`}></i>
                        <div className="flex-1">
                          <p className="text-xs text-gray-400 mb-1">
                            Previous Review
                            {app.reviewedBy && <span className="ml-2">by {app.reviewedBy}</span>}
                            {app.reviewedAt && (
                              <span className="ml-2">
                                on {new Date(app.reviewedAt).toLocaleDateString()}
                              </span>
                            )}
                          </p>
                          <p className="text-white text-sm leading-relaxed">{app.adminRemarks}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  {app.status === 'Pending' || app.status === 'Under Review' ? (
                    <div className="flex justify-end">
                      <button
                        onClick={() => {
                          setSelectedApp(app)
                          setReviewStatus('Under Review')
                          setAdminRemarks(app.adminRemarks || '')
                        }}
                        className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white rounded-lg font-semibold transition-all shadow-lg"
                      >
                        <i className="fas fa-pen mr-2"></i>
                        Review Application
                      </button>
                    </div>
                  ) : (
                    <div className="flex justify-end">
                      <button
                        onClick={() => {
                          setSelectedApp(app)
                          setReviewStatus(app.status as any)
                          setAdminRemarks(app.adminRemarks || '')
                        }}
                        className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-lg font-medium transition-colors border border-white/20"
                      >
                        <i className="fas fa-eye mr-2"></i>
                        View Details
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Review Modal */}
        {selectedApp && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl shadow-2xl border border-white/20 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-indigo-600 to-indigo-500 p-6 text-white sticky top-0">
                <h2 className="text-2xl font-bold mb-2">
                  <i className="fas fa-clipboard-check mr-2"></i>
                  Review Application
                </h2>
                <p className="text-indigo-100 text-sm">{selectedApp.farmerName} - {selectedApp.schemeName}</p>
              </div>

              {/* Modal Content */}
              <div className="p-6">
                {/* Status Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-200 mb-3">
                    Review Decision *
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      onClick={() => setReviewStatus('Under Review')}
                      className={`p-4 rounded-lg border transition-all ${
                        reviewStatus === 'Under Review'
                          ? 'bg-blue-500/20 border-blue-400 text-blue-300'
                          : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                      }`}
                    >
                      <i className="fas fa-search text-2xl mb-2"></i>
                      <p className="text-sm font-medium">Under Review</p>
                    </button>
                    <button
                      onClick={() => setReviewStatus('Approved')}
                      className={`p-4 rounded-lg border transition-all ${
                        reviewStatus === 'Approved'
                          ? 'bg-green-500/20 border-green-400 text-green-300'
                          : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                      }`}
                    >
                      <i className="fas fa-check-circle text-2xl mb-2"></i>
                      <p className="text-sm font-medium">Approve</p>
                    </button>
                    <button
                      onClick={() => setReviewStatus('Rejected')}
                      className={`p-4 rounded-lg border transition-all ${
                        reviewStatus === 'Rejected'
                          ? 'bg-red-500/20 border-red-400 text-red-300'
                          : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                      }`}
                    >
                      <i className="fas fa-times-circle text-2xl mb-2"></i>
                      <p className="text-sm font-medium">Reject</p>
                    </button>
                  </div>
                </div>

                {/* Admin Remarks */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Your Remarks *
                  </label>
                  <textarea
                    value={adminRemarks}
                    onChange={(e) => setAdminRemarks(e.target.value)}
                    placeholder="Provide detailed feedback or instructions for the farmer..."
                    rows={6}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    <i className="fas fa-info-circle mr-1"></i>
                    This message will be sent to the farmer via email
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => {
                      setSelectedApp(null)
                      setAdminRemarks('')
                      setReviewStatus('Under Review')
                    }}
                    disabled={submitting}
                    className="px-6 py-3 border border-white/20 rounded-lg text-white hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleReview}
                    disabled={submitting || !adminRemarks.trim()}
                    className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white rounded-lg font-semibold transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <i className="fas fa-spinner fa-spin mr-2"></i>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-paper-plane mr-2"></i>
                        Submit Review & Send Email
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
