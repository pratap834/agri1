'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

export default function AdminTestPage() {
  const { userId, isLoaded } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [adminStatus, setAdminStatus] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAdmin = async () => {
      if (isLoaded && userId && user) {
        try {
          const response = await fetch('/api/admin/check-email')
          const data = await response.json()
          setAdminStatus(data)
        } catch (error) {
          console.error('Error:', error)
          setAdminStatus({ error: 'Failed to check admin status' })
        } finally {
          setLoading(false)
        }
      } else if (isLoaded && !userId) {
        setLoading(false)
      }
    }

    checkAdmin()
  }, [isLoaded, userId, user])

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-white">Loading...</p>
        </div>
      </div>
    )
  }

  if (!userId) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-8">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-exclamation-triangle text-3xl text-red-400"></i>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Not Logged In</h2>
            <p className="text-gray-400">Please sign in to test admin access</p>
          </div>
          <button
            onClick={() => router.push('/sign-in')}
            className="w-full py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
          >
            Go to Sign In
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Admin Access Test
          </h1>
          <p className="text-gray-400">
            Testing admin email authentication
          </p>
        </div>

        {/* User Info Card */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-8 mb-6">
          <h2 className="text-2xl font-bold text-white mb-6">
            <i className="fas fa-user mr-3 text-emerald-400"></i>
            Your Account
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <span className="text-gray-400">Email:</span>
              <span className="text-white font-semibold">
                {user?.emailAddresses[0]?.emailAddress || 'N/A'}
              </span>
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <span className="text-gray-400">User ID:</span>
              <span className="text-white font-mono text-sm">
                {userId}
              </span>
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <span className="text-gray-400">Full Name:</span>
              <span className="text-white font-semibold">
                {user?.fullName || 'Not set'}
              </span>
            </div>
          </div>
        </div>

        {/* Admin Status Card */}
        <div className={`backdrop-blur-xl rounded-2xl border p-8 mb-6 ${
          adminStatus?.isAdmin 
            ? 'bg-emerald-500/10 border-emerald-400/30' 
            : 'bg-red-500/10 border-red-400/30'
        }`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">
              <i className={`fas mr-3 ${
                adminStatus?.isAdmin ? 'fa-shield-check text-emerald-400' : 'fa-shield-xmark text-red-400'
              }`}></i>
              Admin Status
            </h2>
            <div className={`px-4 py-2 rounded-full font-semibold ${
              adminStatus?.isAdmin 
                ? 'bg-emerald-500/20 text-emerald-300' 
                : 'bg-red-500/20 text-red-300'
            }`}>
              {adminStatus?.isAdmin ? 'ADMIN' : 'REGULAR USER'}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <span className="text-gray-400">Is Admin:</span>
              <span className={`font-bold ${
                adminStatus?.isAdmin ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {adminStatus?.isAdmin ? 'YES ✓' : 'NO ✗'}
              </span>
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <span className="text-gray-400">Message:</span>
              <span className="text-white">
                {adminStatus?.message || 'Unknown'}
              </span>
            </div>
          </div>

          {adminStatus?.isAdmin && (
            <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-400/30 rounded-lg">
              <p className="text-emerald-300 text-center">
                <i className="fas fa-check-circle mr-2"></i>
                You have full admin access!
              </p>
            </div>
          )}
        </div>

        {/* API Response Card */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-8 mb-6">
          <h2 className="text-2xl font-bold text-white mb-6">
            <i className="fas fa-code mr-3 text-blue-400"></i>
            API Response
          </h2>
          <pre className="bg-black/50 p-4 rounded-lg overflow-x-auto">
            <code className="text-emerald-400 text-sm">
              {JSON.stringify(adminStatus, null, 2)}
            </code>
          </pre>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => router.push('/')}
            className="py-3 bg-white/10 border border-white/20 text-white rounded-lg font-semibold hover:bg-white/20 transition-all"
          >
            <i className="fas fa-home mr-2"></i>
            Go Home
          </button>
          {adminStatus?.isAdmin && (
            <button
              onClick={() => router.push('/admin/dashboard')}
              className="py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              <i className="fas fa-tachometer-alt mr-2"></i>
              Admin Dashboard
            </button>
          )}
          <button
            onClick={() => window.location.reload()}
            className="py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all"
          >
            <i className="fas fa-sync-alt mr-2"></i>
            Refresh Test
          </button>
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-yellow-500/10 backdrop-blur-xl rounded-2xl border border-yellow-400/30 p-6">
          <h3 className="text-xl font-bold text-yellow-300 mb-4">
            <i className="fas fa-info-circle mr-2"></i>
            How to Test
          </h3>
          <ol className="space-y-2 text-gray-300">
            <li>1. Sign in with email: <code className="text-emerald-400">pratapsubramani@gmail.com</code></li>
            <li>2. If you see "ADMIN" status above → Success!</li>
            <li>3. Click "Admin Dashboard" to access admin features</li>
            <li>4. Sign out and sign in with different email → Should see "REGULAR USER"</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
