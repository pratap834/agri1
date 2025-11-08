'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import Link from 'next/link'

interface SchemeApplication {
  _id: string
  farmerName: string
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

export default function AppliedSchemesPage() {
  const { user } = useUser()
  const [applications, setApplications] = useState<SchemeApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('All')

  useEffect(() => {
    if (user?.id) {
      fetchApplications()
    }
  }, [user])

  const fetchApplications = async () => {
    try {
      setLoading(true)
      const response = await fetch(`http://localhost:8001/api/schemes/applications/${user?.id}`)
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

  const filteredApplications = applications.filter(app => 
    filter === 'All' || app.status === filter
  )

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto mb-4"></div>
          <p className="text-white">Loading your applications...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/schemes"
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-lg font-medium transition-colors border border-white/20 mb-6"
          >
            <i className="fas fa-arrow-left"></i>
            <span>Back to Schemes</span>
          </Link>

          <div className="flex items-center justify-between mt-6">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                <i className="fas fa-file-alt mr-3 text-indigo-400"></i>
                My Applied Schemes
              </h1>
              <p className="text-gray-400">Track the status of your scheme applications</p>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white/10 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 p-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {['All', 'Pending', 'Under Review', 'Approved', 'Rejected'].map((status) => (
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
                {status === 'All' && (
                  <span className="ml-2 text-xs bg-white/20 px-2 py-0.5 rounded-full">
                    {applications.length}
                  </span>
                )}
                {status !== 'All' && applications.filter(a => a.status === status).length > 0 && (
                  <span className="ml-2 text-xs bg-white/20 px-2 py-0.5 rounded-full">
                    {applications.filter(a => a.status === status).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Applications List */}
        {filteredApplications.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-12 text-center">
            <i className="fas fa-inbox text-6xl text-gray-600 mb-4"></i>
            <h3 className="text-2xl font-semibold text-white mb-2">No Applications Found</h3>
            <p className="text-gray-400 mb-6">
              {filter === 'All' 
                ? "You haven't applied for any schemes yet." 
                : `No ${filter.toLowerCase()} applications found.`}
            </p>
            <Link
              href="/schemes"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white rounded-lg font-semibold transition-all"
            >
              <i className="fas fa-search"></i>
              <span>Browse Schemes</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredApplications.map((app) => (
              <div
                key={app._id}
                className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 overflow-hidden hover:shadow-2xl transition-all"
              >
                {/* Application Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-indigo-500 p-6 text-white">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold mb-2">{app.schemeName}</h3>
                      <p className="text-indigo-100 text-sm">
                        <i className="fas fa-calendar mr-2"></i>
                        Applied on: {new Date(app.appliedDate).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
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
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Application ID</p>
                      <p className="text-white font-medium text-xs">
                        <i className="fas fa-hashtag text-gray-400 mr-1"></i>
                        {app._id}
                      </p>
                    </div>
                  </div>

                  {/* Remarks */}
                  {app.remarks && (
                    <div className="mb-6">
                      <p className="text-xs text-gray-400 mb-2">Your Remarks</p>
                      <p className="text-gray-300 text-sm bg-white/5 rounded-lg p-3 border border-white/10">
                        {app.remarks}
                      </p>
                    </div>
                  )}

                  {/* Admin Response */}
                  {app.adminRemarks && (
                    <div className={`p-4 rounded-lg border ${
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
                            Admin Response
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
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
