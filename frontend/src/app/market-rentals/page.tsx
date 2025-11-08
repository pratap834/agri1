'use client'

export default function MarketRentalsLandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Back to Dashboard Button */}
        <div className="mb-6">
          <button
            onClick={() => window.location.href = '/'}
            className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg transition-colors shadow-sm"
          >
            <i className="fas fa-home"></i>
            <span>Back to Dashboard</span>
          </button>
        </div>

        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <i className="fas fa-tractor text-7xl text-yellow-600"></i>
          </div>
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-yellow-600 to-green-600 bg-clip-text text-transparent">
            Equipment Rental Marketplace
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Rent or list farming equipment easily. Connect with farmers in your area and maximize your equipment's potential.
          </p>
        </div>

        {/* Quick Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div 
            className="bg-white border border-yellow-500/20 rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => window.location.href = '/market-rentals/post'}
          >
            <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 p-6 rounded-t-lg">
              <div className="flex items-center gap-3 mb-2">
                <i className="fas fa-tractor text-2xl text-yellow-600"></i>
                <h3 className="text-xl font-semibold">Post Equipment</h3>
              </div>
              <p className="text-sm text-gray-600">List your farming equipment for rent</p>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600 mb-4">
                Have unused equipment? Earn extra income by renting it out to other farmers.
              </p>
              <button className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white py-2 px-4 rounded-lg transition-colors">
                Post Equipment
              </button>
            </div>
          </div>

          <div 
            className="bg-white border border-green-500/20 rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => window.location.href = '/market-rentals/browse'}
          >
            <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 p-6 rounded-t-lg">
              <div className="flex items-center gap-3 mb-2">
                <i className="fas fa-shopping-cart text-2xl text-green-600"></i>
                <h3 className="text-xl font-semibold">Browse Equipment</h3>
              </div>
              <p className="text-sm text-gray-600">Find equipment available for rent</p>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600 mb-4">
                Need equipment? Browse available rentals from verified farmers near you.
              </p>
              <button className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white py-2 px-4 rounded-lg transition-colors">
                Browse Rentals
              </button>
            </div>
          </div>

          <div 
            className="bg-white border border-blue-500/20 rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => window.location.href = '/market-rentals/my-transactions'}
          >
            <div className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 p-6 rounded-t-lg">
              <div className="flex items-center gap-3 mb-2">
                <i className="fas fa-history text-2xl text-blue-600"></i>
                <h3 className="text-xl font-semibold">My Transactions</h3>
              </div>
              <p className="text-sm text-gray-600">View your rental history</p>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600 mb-4">
                Track your bookings, rentals, and manage active transactions.
              </p>
              <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-2 px-4 rounded-lg transition-colors">
                View Transactions
              </button>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-center mb-8">Why Use Our Marketplace?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
              <i className="fas fa-check-circle text-5xl text-green-600 mb-3"></i>
              <h3 className="font-semibold mb-2">Easy Booking</h3>
              <p className="text-sm text-gray-600">
                Simple, streamlined process to book equipment in minutes
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
              <i className="fas fa-users text-5xl text-blue-600 mb-3"></i>
              <h3 className="font-semibold mb-2">Verified Users</h3>
              <p className="text-sm text-gray-600">
                All users are authenticated for security and trust
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
              <i className="fas fa-dollar-sign text-5xl text-yellow-600 mb-3"></i>
              <h3 className="font-semibold mb-2">Earn Income</h3>
              <p className="text-sm text-gray-600">
                Turn your unused equipment into a revenue stream
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
              <i className="fas fa-chart-line text-5xl text-purple-600 mb-3"></i>
              <h3 className="font-semibold mb-2">Track Everything</h3>
              <p className="text-sm text-gray-600">
                Complete transaction history and analytics
              </p>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-center mb-8">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-yellow-500/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-yellow-600">1</span>
              </div>
              <h3 className="font-semibold mb-2">Post or Browse</h3>
              <p className="text-sm text-gray-600">
                List your equipment for rent or browse available equipment in your area
              </p>
            </div>

            <div className="text-center">
              <div className="bg-green-500/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-green-600">2</span>
              </div>
              <h3 className="font-semibold mb-2">Connect & Book</h3>
              <p className="text-sm text-gray-600">
                Communicate with owners/renters and book equipment for your desired dates
              </p>
            </div>

            <div className="text-center">
              <div className="bg-blue-500/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">3</span>
              </div>
              <h3 className="font-semibold mb-2">Complete Transaction</h3>
              <p className="text-sm text-gray-600">
                Finalize the rental, complete payment, and track the transaction
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-white border border-yellow-500/20 rounded-lg bg-gradient-to-r from-yellow-500/10 to-green-500/10 p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Join our growing community of farmers sharing and renting equipment. 
            Start earning or save money today!
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <button 
              className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white py-3 px-6 rounded-lg transition-colors flex items-center gap-2"
              onClick={() => window.location.href = '/market-rentals/post'}
            >
              <i className="fas fa-tractor"></i>
              Post Equipment
            </button>
            <button 
              className="bg-white border-2 border-yellow-600 text-yellow-600 hover:bg-yellow-50 py-3 px-6 rounded-lg transition-colors flex items-center gap-2"
              onClick={() => window.location.href = '/market-rentals/browse'}
            >
              <i className="fas fa-shopping-cart"></i>
              Browse Rentals
            </button>
          </div>
        </div>

        {/* Admin Access */}
        <div className="mt-6 text-center">
          <button 
            className="text-gray-500 hover:text-gray-700 text-sm flex items-center gap-2 mx-auto"
            onClick={() => window.location.href = '/market-rentals/admin'}
          >
            <i className="fas fa-shield-alt"></i>
            Admin Access
          </button>
        </div>
      </div>
    </div>
  )
}
