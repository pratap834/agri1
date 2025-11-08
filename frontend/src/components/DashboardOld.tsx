'use client'

import { UserButton } from '@clerk/nextjs'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import WeatherWidget from './WeatherWidget'
import AnnualRainfallWidget from './AnnualRainfallWidget'

const Dashboard = () => {
  const [scrolled, setScrolled] = useState(false)
  const [darkMode, setDarkMode] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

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
                  </div>
                </div>
              </div>

              {/* Dark Mode Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2 rounded-xl transition-all duration-300 ${
                  scrolled 
                    ? 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800' 
                    : 'text-white/90 hover:bg-white/10'
                }`}
              >
                <i className={`fas ${darkMode ? 'fa-sun' : 'fa-moon'} text-lg`}></i>
              </button>

              <div className="pl-2">
                <WeatherWidget />
              </div>
              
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
          {/* Animated Badge */}
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-6 py-3 mb-8 animate-fade-in-up">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <span className="text-white/90 text-sm font-medium tracking-wide">AI-Powered Agricultural Intelligence</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-6 leading-tight tracking-tight animate-fade-in-up animation-delay-200">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-emerald-50 to-white">
              Smart Agriculture
            </span>
            <br />
            <span className="text-white/90">For Tomorrow</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl lg:text-2xl text-white/80 max-w-3xl mx-auto mb-12 leading-relaxed animate-fade-in-up animation-delay-400">
            Empowering farmers with data-driven insights, AI-powered predictions, and sustainable farming solutions for maximum yield and profitability
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up animation-delay-600">
            <Link
              href="/crop-recommendation"
              className="group relative inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-300 shadow-lg hover:shadow-emerald-500/50 hover:scale-105 overflow-hidden"
            >
              <span className="relative z-10">Get Started</span>
              <i className="fas fa-arrow-right relative z-10 group-hover:translate-x-1 transition-transform"></i>
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </Link>
            
            <Link
              href="/chatbot"
              className="group inline-flex items-center space-x-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-300 hover:scale-105"
            >
              <i className="fas fa-robot"></i>
              <span>Talk to AI Assistant</span>
            </Link>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
            <div className="flex flex-col items-center space-y-2 text-white/60">
              <span className="text-xs font-medium tracking-wider uppercase">Scroll to explore</span>
              <i className="fas fa-chevron-down text-xl"></i>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics with Glassmorphism */}
      <div className="container mx-auto px-6 lg:px-8 -mt-20 relative z-30">
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-2xl rounded-3xl shadow-2xl p-8 border border-white/20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Stat 1 */}
            <div className="group text-center p-6 rounded-2xl hover:bg-emerald-50/50 dark:hover:bg-emerald-900/20 transition-all duration-300">
              <div className="relative inline-block mb-4">
                <div className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-400 bg-clip-text text-transparent">
                  98.8%
                </div>
                <div className="absolute -inset-2 bg-emerald-500/10 blur-xl rounded-full group-hover:bg-emerald-500/20 transition-all"></div>
              </div>
              <div className="text-gray-600 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider">
                Disease Detection
              </div>
              <div className="text-gray-500 dark:text-gray-500 text-xs mt-1">
                Accuracy Rate
              </div>
            </div>

            {/* Stat 2 */}
            <div className="group text-center p-6 rounded-2xl hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-all duration-300">
              <div className="relative inline-block mb-4">
                <div className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
                  90.9%
                </div>
                <div className="absolute -inset-2 bg-blue-500/10 blur-xl rounded-full group-hover:bg-blue-500/20 transition-all"></div>
              </div>
              <div className="text-gray-600 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider">
                Fertilizer Prediction
              </div>
              <div className="text-gray-500 dark:text-gray-500 text-xs mt-1">
                Precision Rate
              </div>
            </div>

            {/* Stat 3 */}
            <div className="group text-center p-6 rounded-2xl hover:bg-amber-50/50 dark:hover:bg-amber-900/20 transition-all duration-300">
              <div className="relative inline-block mb-4">
                <div className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-amber-600 to-amber-400 bg-clip-text text-transparent">
                  89.5%
                </div>
                <div className="absolute -inset-2 bg-amber-500/10 blur-xl rounded-full group-hover:bg-amber-500/20 transition-all"></div>
              </div>
              <div className="text-gray-600 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider">
                Crop Recommendation
              </div>
              <div className="text-gray-500 dark:text-gray-500 text-xs mt-1">
                Success Rate
              </div>
            </div>

            {/* Stat 4 */}
            <div className="group text-center p-6 rounded-2xl hover:bg-rose-50/50 dark:hover:bg-rose-900/20 transition-all duration-300">
              <div className="relative inline-block mb-4">
                <div className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-rose-600 to-rose-400 bg-clip-text text-transparent">
                  38+
                </div>
                <div className="absolute -inset-2 bg-rose-500/10 blur-xl rounded-full group-hover:bg-rose-500/20 transition-all"></div>
              </div>
              <div className="text-gray-600 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider">
                Plant Diseases
              </div>
              <div className="text-gray-500 dark:text-gray-500 text-xs mt-1">
                Detected & Analyzed
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Annual Rainfall Widget */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-md mx-auto">
          <AnnualRainfallWidget />
        </div>
      </div>

      {/* Services Section - Modern Grid */}
      <div className="container mx-auto px-6 lg:px-8 py-24">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-full px-6 py-2 mb-6">
            <i className="fas fa-leaf text-emerald-600"></i>
            <span className="text-emerald-700 dark:text-emerald-400 text-sm font-semibold tracking-wide">OUR SERVICES</span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-4">
            Agricultural Intelligence
            <br />
            <span className="bg-gradient-to-r from-emerald-600 to-emerald-400 bg-clip-text text-transparent">
              Powered by AI
            </span>
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Transform your farming with cutting-edge machine learning and data analytics
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Crop Recommendation */}
          <div className="group">
            <div className="bg-white rounded-3xl p-10 text-center transition-all duration-400 shadow-lg hover:shadow-2xl transform hover:-translate-y-3 h-full relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#daa520] to-[#d4691a] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
              <i className="fas fa-seedling text-6xl text-[#4a7c59] mb-6 block"></i>
              <h3 className="text-2xl font-semibold text-[#2d5016] mb-4">Smart Crop Planning</h3>    
              <p className="text-gray-600 text-base leading-relaxed mb-8">
                Get personalized crop recommendations based on soil conditions, weather patterns, and nutrient analysis for optimal yield.
              </p>
              <Link
                href="/crop-recommendation"
                className="inline-block bg-gradient-to-r from-[#4a7c59] to-[#5db36a] text-white py-3 px-8 rounded-full font-medium uppercase tracking-wider transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                Plan Crops
              </Link>
            </div>
          </div>

          {/* Fertilizer Optimization */}
          <div className="group">
            <div className="bg-white rounded-3xl p-10 text-center transition-all duration-400 shadow-lg hover:shadow-2xl transform hover:-translate-y-3 h-full relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#daa520] to-[#d4691a] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
              <i className="fas fa-flask text-6xl text-[#8b4513] mb-6 block"></i>
              <h3 className="text-2xl font-semibold text-[#2d5016] mb-4">Fertilizer Optimization</h3>
              <p className="text-gray-600 text-base leading-relaxed mb-8">
                Maximize crop nutrition while minimizing costs with our intelligent fertilizer recommendation system.
              </p>
              <Link
                href="/fertilizer-recommendation"
                className="inline-block bg-gradient-to-r from-[#8b4513] to-[#a0522d] text-white py-3 px-8 rounded-full font-medium uppercase tracking-wider transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                Optimize Nutrition
              </Link>
            </div>
          </div>

          {/* Yield Forecasting */}
          <div className="group">
            <div className="bg-white rounded-3xl p-10 text-center transition-all duration-400 shadow-lg hover:shadow-2xl transform hover:-translate-y-3 h-full relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#daa520] to-[#d4691a] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
              <i className="fas fa-chart-line text-6xl text-[#daa520] mb-6 block"></i>
              <h3 className="text-2xl font-semibold text-[#2d5016] mb-4">Yield Forecasting</h3>      
              <p className="text-gray-600 text-base leading-relaxed mb-8">
                Predict harvest outcomes and plan your farming operations with accurate yield predictions and market insights.
              </p>
              <Link
                href="/yield-prediction"
                className="inline-block bg-gradient-to-r from-[#daa520] to-[#ffd700] text-[#2d5016] py-3 px-8 rounded-full font-medium uppercase tracking-wider transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                Forecast Yield
              </Link>
            </div>
          </div>

          {/* Plant Health Monitor */}
          <div className="group">
            <div className="bg-white rounded-3xl p-10 text-center transition-all duration-400 shadow-lg hover:shadow-2xl transform hover:-translate-y-3 h-full relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#daa520] to-[#d4691a] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
              <i className="fas fa-leaf text-6xl text-[#d4691a] mb-6 block"></i>
              <h3 className="text-2xl font-semibold text-[#2d5016] mb-4">Plant Health Monitor</h3>   
              <p className="text-gray-600 text-base leading-relaxed mb-8">
                Early detection of plant diseases using advanced image analysis to protect your crops and prevent losses.
              </p>
              <Link
                href="/disease-detection"
                className="inline-block bg-gradient-to-r from-[#d4691a] to-[#ff7f50] text-white py-3 px-8 rounded-full font-medium uppercase tracking-wider transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                Check Plant Health
              </Link>
            </div>
          </div>

          {/* Government Schemes */}
          <div className="group">
            <div className="bg-white rounded-3xl p-10 text-center transition-all duration-400 shadow-lg hover:shadow-2xl transform hover:-translate-y-3 h-full relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#daa520] to-[#d4691a] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
              <i className="fas fa-landmark text-6xl text-[#0066cc] mb-6 block"></i>
              <h3 className="text-2xl font-semibold text-[#2d5016] mb-4">Government Schemes</h3>
              <p className="text-gray-600 text-base leading-relaxed mb-8">
                Explore agricultural schemes and subsidies available for farmers. Find financial assistance and support programs.
              </p>
              <Link
                href="/schemes"
                className="inline-block bg-gradient-to-r from-[#0066cc] to-[#0052a3] text-white py-3 px-8 rounded-full font-medium uppercase tracking-wider transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                View Schemes
              </Link>
            </div>
          </div>

          {/* Crop Marketplace */}
          <div className="group">
            <div className="bg-white rounded-3xl p-10 text-center transition-all duration-400 shadow-lg hover:shadow-2xl transform hover:-translate-y-3 h-full relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#daa520] to-[#d4691a] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
              <i className="fas fa-store text-6xl text-[#16a34a] mb-6 block"></i>
              <h3 className="text-2xl font-semibold text-[#2d5016] mb-4">Crop Marketplace</h3>
              <p className="text-gray-600 text-base leading-relaxed mb-8">
                Trade crops, view market prices, and track your selling history. Connect with buyers and maximize your profits.
              </p>
              <Link
                href="/market/view"
                className="inline-block bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white py-3 px-8 rounded-full font-medium uppercase tracking-wider transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                Explore Market
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-[#2d5016] text-white py-12 mt-20">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h3 className="text-2xl font-semibold mb-4">
              <i className="fas fa-seedling mr-2"></i>FarmWise Analytics
            </h3>
            <p className="mb-4">Transforming agriculture through intelligent data analysis and machine learning</p>
            <p className="mt-8">&copy; 2025 FarmWise Analytics. Cultivating the future of farming.</p>
          </div>
        </div>
      </footer>
    </>
  )
}

export default Dashboard
