'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useClerk } from '@clerk/nextjs'

interface UserStats {
  cropPredictions: number
  fertilizerPredictions: number
  yieldPredictions: number
  diseasePredictions: number
  quantumDiseasePredictions: number
  marketTrades: number
  totalPredictions: number
}

interface User {
  _id: string
  userId: string
  name: string
  email: string
  phone: string
  address: {
    city: string
    state: string
    pincode: string
  }
  farmDetails: {
    farmName: string
    totalArea: number
    areaUnit: string
    soilType: string
  }
  statistics: UserStats
  createdAt: string
}

interface PlatformStats {
  users: { total: number }
  predictions: {
    crop: number
    fertilizer: number
    yield: number
    disease: number
    quantumDisease: number
    total: number
  }
  market: { totalTrades: number }
  recentActivity: {
    last7Days: {
      crops: number
      fertilizers: number
      yields: number
      quantumDiseases: number
      total: number
    }
  }
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const { signOut } = useClerk()
  const [users, setUsers] = useState<User[]>([])
  const [stats, setStats] = useState<PlatformStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [adminUsername, setAdminUsername] = useState('')
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null)
  const INACTIVITY_TIMEOUT = 5 * 60 * 1000 // 5 minutes in milliseconds

  // Auto-logout after 5 minutes of inactivity
  const resetInactivityTimer = useCallback(() => {
    // Clear existing timer
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current)
    }

    // Set new timer
    inactivityTimerRef.current = setTimeout(() => {
      console.log('Admin inactive for 5 minutes, logging out...')
      handleLogout()
    }, INACTIVITY_TIMEOUT)
  }, [INACTIVITY_TIMEOUT])

  useEffect(() => {
    // Events that reset the inactivity timer
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click']

    // Initialize timer
    resetInactivityTimer()

    // Add event listeners
    events.forEach(event => {
      document.addEventListener(event, resetInactivityTimer)
    })

    // Cleanup
    return () => {
      events.forEach(event => {
        document.removeEventListener(event, resetInactivityTimer)
      })
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current)
      }
    }
  }, [resetInactivityTimer])

  useEffect(() => {
    const initializeAdmin = async () => {
      // First check if admin is logged in via token (username/password method)
      const token = localStorage.getItem('adminToken')
      const username = localStorage.getItem('adminUsername')
      
      if (token && username) {
        console.log('✅ Admin authenticated via token')
        setAdminUsername(username)
        fetchData(token)
        return
      }
      
      // If no token, check if user is Clerk-authenticated admin
      try {
        console.log('🔍 Checking Clerk admin authentication...')
        const response = await fetch('/api/admin/check-email')
        const data = await response.json()
        
        if (data.isAdmin) {
          console.log('✅ Admin authenticated via Clerk email:', data.email)
          setAdminUsername(data.email)
          // Use empty token for Clerk-based admins (backend will handle differently)
          fetchData('clerk-admin')
          return
        }
      } catch (error) {
        console.error('Error checking Clerk admin:', error)
      }
      
      // If neither method works, redirect to main dashboard (not admin login)
      console.log('❌ No admin authentication found, redirecting to main dashboard')
      router.push('/')
    }
    
    initializeAdmin()
  }, [router])

  const fetchData = async (token: string) => {
    try {
      setLoading(true)
      
      // Fetch users
      const usersResponse = await fetch('http://localhost:8001/api/admin/all-users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const usersData = await usersResponse.json()
      
      if (usersData.success) {
        setUsers(usersData.data)
      }

      // Fetch platform statistics
      const statsResponse = await fetch('http://localhost:8001/api/admin/statistics', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const statsData = await statsResponse.json()
      
      console.log('📊 Admin Statistics Response:', statsData)
      
      if (statsData.success) {
        console.log('✅ Quantum Disease Count:', statsData.data.predictions.quantumDisease)
        setStats(statsData.data)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    // Clear admin session data
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminUsername')
    
    // Clear inactivity timer
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current)
    }
    
    // Sign out from Clerk (this will log out the user completely)
    await signOut()
    
    // Redirect to sign-in page
    router.push('/sign-in')
  }

  const handleViewUser = (user: User) => {
    router.push(`/admin/user/${user.userId}`)
  }

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.userId.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-white">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Back to Dashboard Button */}
        <div className="mb-4">
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-lg font-medium transition-colors border border-white/20"
          >
            <i className="fas fa-arrow-left"></i>
            <span>Back to Main Dashboard</span>
          </button>
        </div>

        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              <i className="fas fa-shield-alt mr-3 text-emerald-400"></i>
              Admin Dashboard
            </h1>
            <p className="text-gray-400">Welcome, {adminUsername}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all"
          >
            <i className="fas fa-sign-out-alt mr-2"></i>
            Logout
          </button>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-white mb-4">
            <i className="fas fa-bolt mr-2 text-yellow-400"></i>Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => router.push('/admin/scheme-applications')}
              className="bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white rounded-xl p-6 transition-all shadow-lg text-left"
            >
              <i className="fas fa-clipboard-check text-3xl mb-2"></i>
              <h3 className="text-xl font-bold mb-1">Review Scheme Applications</h3>
              <p className="text-indigo-100 text-sm">Manage farmer scheme applications and send approvals</p>
            </button>
            <button
              onClick={() => router.push('/community-chat')}
              className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 text-white rounded-xl p-6 transition-all shadow-lg text-left"
            >
              <i className="fas fa-comments text-3xl mb-2"></i>
              <h3 className="text-xl font-bold mb-1">Community Chat</h3>
              <p className="text-emerald-100 text-sm">Monitor and participate in farmer discussions</p>
            </button>
          </div>
        </div>

        {/* Platform Statistics */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Users */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-300">Total Users</h3>
                <i className="fas fa-users text-2xl text-blue-400"></i>
              </div>
              <p className="text-4xl font-bold text-white">{stats.users.total}</p>
              <p className="text-sm text-gray-400 mt-1">Registered farmers</p>
            </div>

            {/* Total Predictions */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-300">Total Predictions</h3>
                <i className="fas fa-chart-line text-2xl text-emerald-400"></i>
              </div>
              <p className="text-4xl font-bold text-white">{stats.predictions.total}</p>
              <p className="text-sm text-gray-400 mt-1">AI predictions made</p>
            </div>

            {/* Market Trades */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-300">Market Trades</h3>
                <i className="fas fa-shopping-cart text-2xl text-amber-400"></i>
              </div>
              <p className="text-4xl font-bold text-white">{stats.market.totalTrades}</p>
              <p className="text-sm text-gray-400 mt-1">Crop listings</p>
            </div>

            {/* Recent Activity */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-300">Last 7 Days</h3>
                <i className="fas fa-clock text-2xl text-purple-400"></i>
              </div>
              <p className="text-4xl font-bold text-white">{stats.recentActivity.last7Days.total}</p>
              <p className="text-sm text-gray-400 mt-1">Recent predictions</p>
            </div>
          </div>
        )}

        {/* Predictions Breakdown */}
        {stats && (
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6 mb-8">
            <h2 className="text-2xl font-semibold text-white mb-4">
              <i className="fas fa-chart-bar mr-2"></i>Predictions Breakdown
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-emerald-500/10 rounded-lg border border-emerald-400/30">
                <i className="fas fa-seedling text-3xl text-emerald-400 mb-2"></i>
                <p className="text-2xl font-bold text-white">{stats.predictions.crop || 0}</p>
                <p className="text-sm text-gray-300">Crop</p>
              </div>
              <div className="text-center p-4 bg-blue-500/10 rounded-lg border border-blue-400/30">
                <i className="fas fa-flask text-3xl text-blue-400 mb-2"></i>
                <p className="text-2xl font-bold text-white">{stats.predictions.fertilizer || 0}</p>
                <p className="text-sm text-gray-300">Fertilizer</p>
              </div>
              <div className="text-center p-4 bg-purple-500/10 rounded-lg border border-purple-400/30">
                <i className="fas fa-atom text-3xl text-purple-400 mb-2"></i>
                <p className="text-2xl font-bold text-white">{stats.predictions.quantumDisease || 0}</p>
                <p className="text-sm text-gray-300">Quantum Disease</p>
              </div>
              <div className="text-center p-4 bg-red-500/10 rounded-lg border border-red-400/30">
                <i className="fas fa-bug text-3xl text-red-400 mb-2"></i>
                <p className="text-2xl font-bold text-white">{stats.predictions.disease || 0}</p>
                <p className="text-sm text-gray-300">Disease</p>
              </div>
            </div>
          </div>
        )}

        {/* Users Table */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h2 className="text-2xl font-semibold text-white">
              <i className="fas fa-users mr-2"></i>All Users ({users.length})
            </h2>
            <div className="w-full md:w-auto">
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full md:w-80 px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white">
                  <th className="border border-white/20 p-4 text-left">Name</th>
                  <th className="border border-white/20 p-4 text-left">Email</th>
                  <th className="border border-white/20 p-4 text-left">Location</th>
                  <th className="border border-white/20 p-4 text-center">Farm Size</th>
                  <th className="border border-white/20 p-4 text-center">Predictions</th>
                  <th className="border border-white/20 p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="border border-white/20 p-8 text-center text-gray-400">
                      <i className="fas fa-inbox text-4xl mb-2"></i>
                      <p>No users found</p>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-white/5 transition-colors">
                      <td className="border border-white/20 p-4">
                        <div>
                          <p className="font-medium text-white">{user.name}</p>
                          <p className="text-xs text-gray-400">{user.farmDetails.farmName || 'N/A'}</p>
                        </div>
                      </td>
                      <td className="border border-white/20 p-4">
                        <div>
                          <p className="text-white">{user.email}</p>
                          <p className="text-xs text-gray-400">{user.phone || 'N/A'}</p>
                        </div>
                      </td>
                      <td className="border border-white/20 p-4">
                        <div>
                          <p className="text-white">{user.address.city || 'N/A'}</p>
                          <p className="text-xs text-gray-400">{user.address.state || 'N/A'}</p>
                        </div>
                      </td>
                      <td className="border border-white/20 p-4 text-center">
                        <span className="text-white">
                          {user.farmDetails.totalArea || 0} {user.farmDetails.areaUnit || 'acre'}
                        </span>
                      </td>
                      <td className="border border-white/20 p-4">
                        <div className="flex flex-col gap-1 text-sm">
                          <span className="text-emerald-400">
                            <i className="fas fa-seedling mr-1"></i>{user.statistics.cropPredictions}
                          </span>
                          <span className="text-blue-400">
                            <i className="fas fa-flask mr-1"></i>{user.statistics.fertilizerPredictions}
                          </span>
                          <span className="text-purple-400">
                            <i className="fas fa-atom mr-1"></i>{user.statistics.quantumDiseasePredictions || 0}
                          </span>
                          <span className="text-red-400">
                            <i className="fas fa-bug mr-1"></i>{user.statistics.diseasePredictions}
                          </span>
                        </div>
                      </td>
                      <td className="border border-white/20 p-4 text-center">
                        <button
                          onClick={() => handleViewUser(user)}
                          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:shadow-lg transition-all"
                        >
                          <i className="fas fa-eye mr-2"></i>View Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
