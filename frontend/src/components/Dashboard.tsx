'use client'

import { UserButton, useUser, useClerk } from '@clerk/nextjs'
import Link from 'next/link'
import { useState, useEffect, useCallback, useRef } from 'react'
import WeatherWidget from './WeatherWidget'

const Dashboard = () => {
  const { user } = useUser()
  const { signOut } = useClerk()
  const [scrolled, setScrolled] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null)
  const INACTIVITY_TIMEOUT = 5 * 60 * 1000 // 5 minutes in milliseconds

  // Check if user is admin
  const isAdmin = user?.publicMetadata?.role === 'admin'

  // Auto-logout after inactivity
  const resetInactivityTimer = useCallback(() => {
    // Clear existing timer
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current)
    }

    // Set new timer
    inactivityTimerRef.current = setTimeout(() => {
      console.log('User inactive for 5 minutes, logging out...')
      signOut()
    }, INACTIVITY_TIMEOUT)
  }, [signOut, INACTIVITY_TIMEOUT])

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
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const services = [
    {
      icon: 'fa-seedling',
      title: 'Smart Crop Planning',
      description: 'Get personalized crop recommendations based on soil conditions, weather patterns, and nutrient analysis for optimal yield.',
      link: '/crop-recommendation',
      cta: 'Plan Crops',
      gradient: 'from-emerald-600 to-emerald-400',
      iconColor: 'text-emerald-600'
    },
    {
      icon: 'fa-flask',
      title: 'Fertilizer Optimization',
      description: 'Maximize crop nutrition while minimizing costs with our intelligent fertilizer recommendation system.',
      link: '/fertilizer-recommendation',
      cta: 'Optimize Nutrition',
      gradient: 'from-blue-600 to-blue-400',
      iconColor: 'text-blue-600'
    },
    {
      icon: 'fa-atom',
      title: 'Quantum Disease Detection',
      description: 'Advanced plant disease detection using hybrid quantum-classical CNN with multi-image ensemble voting for superior accuracy.',
      link: '/disease-detection-quantum',
      cta: 'Quantum Analysis',
      gradient: 'from-purple-600 to-pink-600',
      iconColor: 'text-purple-600'
    },
    {
      icon: 'fa-leaf',
      title: 'Plant Health Monitor',
      description: 'Early detection of plant diseases using advanced image analysis to protect your crops and prevent losses.',
      link: '/disease-detection',
      cta: 'Check Health',
      gradient: 'from-rose-600 to-rose-400',
      iconColor: 'text-rose-600'
    },
    {
      icon: 'fa-landmark',
      title: 'Government Schemes',
      description: 'Explore agricultural schemes and subsidies available for farmers. Find financial assistance and support programs.',
      link: '/schemes',
      cta: 'View Schemes',
      gradient: 'from-indigo-600 to-indigo-400',
      iconColor: 'text-indigo-600'
    },
    {
      icon: 'fa-store',
      title: 'Crop Marketplace',
      description: 'Trade crops, view market prices, and track your selling history. Connect with buyers and maximize profits.',
      link: '/market/view',
      cta: 'Explore Market',
      gradient: 'from-green-600 to-green-400',
      iconColor: 'text-green-600'
    },
    {
      icon: 'fa-tractor',
      title: 'Equipment Rental',
      description: 'Rent or list farming equipment. Share equipment with other farmers and earn extra income from unused tools.',
      link: '/market-rentals',
      cta: 'View Rentals',
      gradient: 'from-yellow-600 to-yellow-400',
      iconColor: 'text-yellow-600'
    }
  ]

  return (
    <div className={darkMode ? 'dark' : ''}>
      {/* Modern Navigation with Glassmorphism */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled 
          ? 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl shadow-lg' 
          : 'bg-transparent'
      }`}>
        <div className="container mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            {/* Logo */}
            <Link href="/" className={`flex items-center space-x-3 transition-all duration-300 ${
              scrolled ? 'text-gray-900 dark:text-white' : 'text-white'
            }`}>
              <div className="relative">
                <i className="fas fa-seedling text-3xl"></i>
                <div className="absolute -inset-1 bg-emerald-500/20 blur-lg rounded-full"></div>
              </div>
              <span className="text-2xl font-bold tracking-tight">FarmWise</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-1">
              <Link
                href="/profile"
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                  scrolled 
                    ? 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800' 
                    : 'text-white/90 hover:bg-white/10 hover:text-white'
                }`}
              >
                <i className="fas fa-user text-sm"></i>
                <span className="font-medium">Profile</span>
              </Link>

              {/* Predictions Dropdown */}
              <div className="relative group">
                <button className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                  scrolled 
                    ? 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800' 
                    : 'text-white/90 hover:bg-white/10 hover:text-white'
                }`}>
                  <i className="fas fa-chart-line text-sm"></i>
                  <span className="font-medium">Predictions</span>
                  <i className="fas fa-chevron-down text-xs"></i>
                </button>
                
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 overflow-hidden">
                  <div className="p-2">
                    <Link 
                      href="/crop-recommendation" 
                      className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-all group/item"
                    >
                      <i className="fas fa-seedling text-emerald-600 group-hover/item:scale-110 transition-transform"></i>
                      <span className="font-medium">Crop Recommendation</span>
                    </Link>
                    <Link 
                      href="/fertilizer-recommendation" 
                      className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-all group/item"
                    >
                      <i className="fas fa-flask text-blue-600 group-hover/item:scale-110 transition-transform"></i>
                      <span className="font-medium">Fertilizer Prediction</span>
                    </Link>
                    <Link 
                      href="/disease-detection" 
                      className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all group/item"
                    >
                      <i className="fas fa-bug text-rose-600 group-hover/item:scale-110 transition-transform"></i>
                      <span className="font-medium">Disease Detection</span>
                    </Link>
                    <Link 
                      href="/disease-detection-quantum" 
                      className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-xl transition-all group/item"
                    >
                      <i className="fas fa-atom text-purple-600 group-hover/item:scale-110 transition-transform"></i>
                      <span className="font-medium">Quantum Detection</span>
                    </Link>
                  </div>
                </div>
              </div>
              
              <Link
                href="/schemes"
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                  scrolled 
                    ? 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800' 
                    : 'text-white/90 hover:bg-white/10 hover:text-white'
                }`}
              >
                <i className="fas fa-landmark text-sm"></i>
                <span className="font-medium">Schemes</span>
              </Link>
              
              <Link
                href="/chatbot"
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                  scrolled 
                    ? 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800' 
                    : 'text-white/90 hover:bg-white/10 hover:text-white'
                }`}
              >
                <i className="fas fa-robot text-sm"></i>
                <span className="font-medium">AI Chat</span>
              </Link>

              {/* Community Chat Button */}
              <Link
                href="/community-chat"
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                  scrolled 
                    ? 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800' 
                    : 'text-white/90 hover:bg-white/10 hover:text-white'
                }`}
              >
                <i className="fas fa-comments text-sm"></i>
                <span className="font-medium">Community</span>
              </Link>

              {/* Market Dropdown */}
              <div className="relative group">
                <button className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                  scrolled 
                    ? 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800' 
                    : 'text-white/90 hover:bg-white/10 hover:text-white'
                }`}>
                  <i className="fas fa-store text-sm"></i>
                  <span className="font-medium">Market</span>
                  <i className="fas fa-chevron-down text-xs"></i>
                </button>
                
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 overflow-hidden">
                  <div className="p-2">
                    <Link 
                      href="/market/trade-crops" 
                      className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-all group/item"
                    >
                      <i className="fas fa-handshake text-emerald-600 group-hover/item:scale-110 transition-transform"></i>
                      <span className="font-medium">Trade Crops</span>
                    </Link>
                    <Link 
                      href="/market/view" 
                      className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-all group/item"
                    >
                      <i className="fas fa-store text-emerald-600 group-hover/item:scale-110 transition-transform"></i>
                      <span className="font-medium">Market View</span>
                    </Link>
                    <Link 
                      href="/market/buy" 
                      className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-all group/item"
                    >
                      <i className="fas fa-shopping-cart text-emerald-600 group-hover/item:scale-110 transition-transform"></i>
                      <span className="font-medium">Buy Crops</span>
                    </Link>
                    <Link 
                      href="/market/selling-history" 
                      className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-all group/item"
                    >
                      <i className="fas fa-history text-emerald-600 group-hover/item:scale-110 transition-transform"></i>
                      <span className="font-medium">Selling History</span>
                    </Link>
                    <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                    <Link 
                      href="/market-rentals" 
                      className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded-xl transition-all group/item"
                    >
                      <i className="fas fa-tractor text-yellow-600 group-hover/item:scale-110 transition-transform"></i>
                      <span className="font-medium">Equipment Rental</span>
                    </Link>
                  </div>
                </div>
              </div>

              <div className="pl-2">
                <WeatherWidget />
              </div>
              
              {/* Admin Button - Only visible to admins */}
              {isAdmin && (
                <Link
                  href="/admin/dashboard"
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 ml-2 ${
                    scrolled 
                      ? 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800' 
                      : 'text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <i className="fas fa-user-shield text-sm"></i>
                  <span className="font-medium">Admin</span>
                </Link>
              )}
              
              <div className="pl-2">
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: 'w-10 h-10 ring-2 ring-emerald-500/20 hover:ring-emerald-500/40 transition-all'
                    }
                  }}
                  afterSignOutUrl="/sign-in"
                />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section with Video Background */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Video Background */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute top-0 left-0 w-full h-full object-cover"
          style={{ 
            filter: 'brightness(0.7)'
          }}
          onLoadedMetadata={(e) => {
            const video = e.target as HTMLVideoElement
            video.playbackRate = 1.5
          }}
        >
          <source src="/SSYouTube.online_Drone Shot of Vast Agricultural Land_1080p.mp4" type="video/mp4" />
        </video>

        {/* Gradient Overlay for Text Readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70"></div>
        
        {/* Animated Grid Overlay */}
        <div className="absolute inset-0 opacity-10">
          <div className="h-full w-full" style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }}></div>
        </div>

        {/* Content */}
        <div className="container mx-auto px-6 lg:px-8 relative z-10 text-center">
          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-6 leading-tight tracking-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-emerald-50 to-white">
              Smart Agriculture
            </span>
            <br />
            <span className="text-white/90">For Tomorrow</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl lg:text-2xl text-white/80 max-w-3xl mx-auto mb-12 leading-relaxed">
            Empowering farmers with data-driven insights, AI-powered predictions, and sustainable farming solutions for maximum yield and profitability
          </p>

        </div>
      </section>

      {/* BLACK BACKGROUND SECTION STARTS HERE */}
      <div className="bg-black min-h-screen">
        {/* Statistics with Glass Panel */}
        <div className="container mx-auto px-6 lg:px-8 -mt-20 relative z-30 pb-16">
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Stat 1 */}
            <div className="group text-center p-6 rounded-2xl hover:bg-emerald-900/20 transition-all duration-300">
              <div className="relative inline-block mb-4">
                <div className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-400 bg-clip-text text-transparent">
                  98.8%
                </div>
                <div className="absolute -inset-2 bg-emerald-500/10 blur-xl rounded-full group-hover:bg-emerald-500/20 transition-all"></div>
              </div>
              <div className="text-gray-200 text-sm font-semibold uppercase tracking-wider">
                Disease Detection
              </div>
              <div className="text-gray-400 text-xs mt-1">
                Accuracy Rate
              </div>
            </div>

            {/* Stat 2 */}
            <div className="group text-center p-6 rounded-2xl hover:bg-blue-900/20 transition-all duration-300">
              <div className="relative inline-block mb-4">
                <div className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
                  90.9%
                </div>
                <div className="absolute -inset-2 bg-blue-500/10 blur-xl rounded-full group-hover:bg-blue-500/20 transition-all"></div>
              </div>
              <div className="text-gray-200 text-sm font-semibold uppercase tracking-wider">
                Fertilizer Prediction
              </div>
              <div className="text-gray-400 text-xs mt-1">
                Precision Rate
              </div>
            </div>

            {/* Stat 3 */}
            <div className="group text-center p-6 rounded-2xl hover:bg-amber-900/20 transition-all duration-300">
              <div className="relative inline-block mb-4">
                <div className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-amber-600 to-amber-400 bg-clip-text text-transparent">
                  89.5%
                </div>
                <div className="absolute -inset-2 bg-amber-500/10 blur-xl rounded-full group-hover:bg-amber-500/20 transition-all"></div>
              </div>
              <div className="text-gray-200 text-sm font-semibold uppercase tracking-wider">
                Crop Recommendation
              </div>
              <div className="text-gray-400 text-xs mt-1">
                Success Rate
              </div>
            </div>

            {/* Stat 4 */}
            <div className="group text-center p-6 rounded-2xl hover:bg-rose-900/20 transition-all duration-300">
              <div className="relative inline-block mb-4">
                <div className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-rose-600 to-rose-400 bg-clip-text text-transparent">
                  38+
                </div>
                <div className="absolute -inset-2 bg-rose-500/10 blur-xl rounded-full group-hover:bg-rose-500/20 transition-all"></div>
              </div>
              <div className="text-gray-200 text-sm font-semibold uppercase tracking-wider">
                Plant Diseases
              </div>
              <div className="text-gray-400 text-xs mt-1">
                Detected & Analyzed
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Services Section - Modern Grid */}
      <div className="container mx-auto px-6 lg:px-8 py-24">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-emerald-900/30 backdrop-blur-md border border-emerald-500/30 rounded-full px-6 py-2 mb-6">
            <i className="fas fa-leaf text-emerald-400"></i>
            <span className="text-emerald-300 text-sm font-semibold tracking-wide">OUR SERVICES</span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
            Agricultural Intelligence
            <br />
            <span className="bg-gradient-to-r from-emerald-600 to-emerald-400 bg-clip-text text-transparent">
              Powered by AI
            </span>
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Transform your farming with cutting-edge machine learning and data analytics
          </p>
        </div>

        {/* Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {services.map((service, index) => (
            <Link
              key={index}
              href={service.link}
              className="group relative bg-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 overflow-hidden border border-white/20 block cursor-pointer"
            >
              {/* Gradient Background on Hover */}
              <div className={`absolute inset-0 bg-gradient-to-br ${service.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>
              
              {/* Icon */}
              <div className="relative mb-6">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${service.gradient} p-0.5`}>
                  <div className="w-full h-full bg-black/50 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <i className={`fas ${service.icon} text-3xl ${service.iconColor}`}></i>
                  </div>
                </div>
              </div>

              {/* Content */}
              <h3 className="text-2xl font-bold text-white mb-4">
                {service.title}
              </h3>
              <p className="text-gray-300 mb-6 leading-relaxed">
                {service.description}
              </p>

              {/* CTA Button */}
              <div
                className={`group/btn inline-flex items-center space-x-2 font-semibold bg-gradient-to-r ${service.gradient} bg-clip-text text-transparent hover:opacity-80 transition-all`}
              >
                <span>{service.cta}</span>
                <i className="fas fa-arrow-right text-sm group-hover/btn:translate-x-1 transition-transform"></i>
              </div>

              {/* Decorative Element */}
              <div className={`absolute -bottom-12 -right-12 w-32 h-32 bg-gradient-to-br ${service.gradient} opacity-0 group-hover:opacity-10 rounded-full blur-2xl transition-all duration-500`}></div>
            </Link>
          ))}
        </div>
      </div>

      {/* Modern Footer */}
      <footer className="bg-gray-900 dark:bg-black text-white py-16 border-t border-gray-800">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-6">
              <i className="fas fa-seedling text-4xl text-emerald-500"></i>
              <span className="text-3xl font-bold">FarmWise</span>
            </div>
            <p className="text-gray-400 mb-4 max-w-2xl mx-auto">
              Transforming agriculture through intelligent data analysis, machine learning, and sustainable farming solutions.
            </p>
            <div className="flex justify-center space-x-6 mb-8">
              <Link href="/about" className="text-gray-400 hover:text-emerald-400 transition-colors">About</Link>
              <Link href="/contact" className="text-gray-400 hover:text-emerald-400 transition-colors">Contact</Link>
            </div>
            <p className="text-gray-500 text-sm">
              &copy; 2025 FarmWise Analytics. Cultivating the future of farming.
            </p>
          </div>
        </div>
      </footer>
      </div> {/* Close black background container */}

      {/* Custom Animations */}
      <style jsx global>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }

        .animation-delay-200 {
          animation-delay: 200ms;
        }

        .animation-delay-400 {
          animation-delay: 400ms;
        }

        .animation-delay-600 {
          animation-delay: 600ms;
        }
      `}</style>
    </div>
  )
}

export default Dashboard
