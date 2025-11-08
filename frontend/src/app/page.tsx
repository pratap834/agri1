'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import Dashboard from '@/components/Dashboard'

export default function HomePage() {
  const { userId, isLoaded } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [showAdminPrompt, setShowAdminPrompt] = useState(false)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const [checkingAdmin, setCheckingAdmin] = useState(false)

  // Check if the logged-in user is an admin (only once)
  useEffect(() => {
    const checkAdminAccess = async () => {
      // Only check if logged in, haven't checked yet, and not already checking
      if (isLoaded && userId && user && isAdmin === null && !checkingAdmin) {
        console.log('🔍 Checking admin status for:', user.emailAddresses[0]?.emailAddress)
        setCheckingAdmin(true)
        
        try {
          const response = await fetch('/api/admin/check-email')
          const data = await response.json()
          
          console.log('📧 Admin check response:', data)
          
          setIsAdmin(data.isAdmin)
          
          if (data.isAdmin) {
            console.log('✅ Admin user detected! Redirecting to admin dashboard...')
            // Use replace instead of push to avoid back button issues
            router.replace('/')
          } else {
            console.log('👤 Regular user, showing dashboard')
          }
        } catch (error) {
          console.error('❌ Error checking admin status:', error)
          setIsAdmin(false)
        } finally {
          setCheckingAdmin(false)
        }
      }
    }

    checkAdminAccess()
  }, [isLoaded, userId, user, isAdmin, checkingAdmin, router])

  useEffect(() => {
    if (isLoaded && !userId) {
      // Show admin option before redirecting to Clerk
      setShowAdminPrompt(true)
    }
  }, [isLoaded, userId])

  if (!isLoaded || checkingAdmin) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-gray-400">
            {'Loading...'}
          </p>
        </div>
      </div>
    )
  }

  if (showAdminPrompt && !userId) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">Welcome to FarmWise</h1>
            <p className="text-gray-400">Choose how you want to proceed</p>
          </div>

          <div className="space-y-4">
            {/* Admin Login Option */}
            <button
              onClick={() => router.push('/admin/login')}
              className="w-full p-6 bg-white/10 backdrop-blur-xl border-2 border-emerald-400/50 rounded-2xl hover:border-emerald-400 hover:bg-white/20 transition-all group"
            >
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-emerald-600 to-emerald-500 rounded-full flex items-center justify-center">
                  <i className="fas fa-shield-alt text-white text-xl"></i>
                </div>
                <div className="flex-1 text-left">
                  <h2 className="text-xl font-semibold text-white group-hover:text-emerald-400 transition-colors">
                    Admin Access
                  </h2>
                  <p className="text-sm text-gray-400">
                    Login with admin credentials
                  </p>
                </div>
                <i className="fas fa-arrow-right text-gray-400 group-hover:text-emerald-400 transition-colors"></i>
              </div>
            </button>

            {/* Farmer Login Option */}
            <button
              onClick={() => router.push('/sign-in')}
              className="w-full p-6 bg-white/10 backdrop-blur-xl border-2 border-white/20 rounded-2xl hover:border-emerald-400 hover:bg-white/20 transition-all group"
            >
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-blue-600 to-blue-500 rounded-full flex items-center justify-center">
                  <i className="fas fa-user text-white text-xl"></i>
                </div>
                <div className="flex-1 text-left">
                  <h2 className="text-xl font-semibold text-white group-hover:text-emerald-400 transition-colors">
                    Farmer Login
                  </h2>
                  <p className="text-sm text-gray-400">
                    Sign in or create an account
                  </p>
                </div>
                <i className="fas fa-arrow-right text-gray-400 group-hover:text-emerald-400 transition-colors"></i>
              </div>
            </button>
          </div>

          <div className="mt-8 text-center">
            <p className="text-gray-500 text-sm">
              <i className="fas fa-info-circle mr-2"></i>
              Select your role to continue
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (!userId) {
    router.push('/sign-in')
    return null
  }

  return (
    <main className="min-h-screen">
      <Dashboard />
    </main>
  )
}
