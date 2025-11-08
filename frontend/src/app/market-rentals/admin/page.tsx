'use client'

import { useUser } from '@clerk/nextjs'

const ADMIN_EMAILS = ['cloudykumar2004@gmail.com', 'admin@farmwise.com']

export default function AdminTransactionsPage() {
  const { user } = useUser()
  
  const isAdmin = user?.primaryEmailAddress?.emailAddress && 
                  ADMIN_EMAILS.includes(user.primaryEmailAddress.emailAddress)
  
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
          <p className="text-gray-600">You do not have administrator privileges to access this page.</p>
        </div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-yellow-600 to-green-600 bg-clip-text text-transparent">
          Admin Dashboard
        </h1>
        <div className="bg-white rounded-lg shadow-md p-8 mt-6">
          <p className="text-gray-600 text-center">
            Admin dashboard - Under development
          </p>
          <p className="text-gray-500 text-sm text-center mt-2">
            This page will show all rental transactions and statistics.
          </p>
        </div>
      </div>
    </div>
  )
}
