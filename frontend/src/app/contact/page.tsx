'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

export default function ContactPage() {
  const router = useRouter()
  
  // State to track which image is shown for each member (true = casual, false = formal)
  const [imageStates, setImageStates] = useState<{ [key: number]: boolean }>({
    0: false, // Kishore
    1: false, // Vasantha
    2: false, // Pratap
    3: false  // Sanjay
  })

  // State to track animation
  const [animating, setAnimating] = useState<{ [key: number]: boolean }>({})

  const teamContacts = [
    {
      name: "Kishore Kumar",
      nickname: "The Guardian",
      role: "Leader",
      email: "kishore.22bce8214@vitapstudent.ac.in",
      phone: "",
      formalImage: "/dp/kishore1.png",
      casualImage: "/dp/kishore.png",
      gradient: "from-blue-500 to-indigo-600",
      icon: "fa-shield-alt",
      emoji: "🛡️"
    },
    {
      name: "Vasantha Kumar",
      nickname: "The Architect",
      role: "Strategist/Planner",
      email: "vasantha.22bce7897@vitapstudent.ac.in",
      phone: "",
      formalImage: "/dp/vasanth1.jpg",
      casualImage: "/dp/vasanth.png",
      gradient: "from-purple-500 to-pink-600",
      icon: "fa-drafting-compass",
      emoji: "📐"
    },
    {
      name: "Pratap S",
      nickname: "The Ninja",
      role: "Executor/Specialist",
      email: "pratap.22bce9334@vitapstudent.ac.in",
      phone: "",
      formalImage: "/dp/pratap1.jpg",
      casualImage: "/dp/pratap.jpg",
      gradient: "from-emerald-500 to-teal-600",
      icon: "fa-user-ninja",
      emoji: "🥷"
    },
    {
      name: "Sanjay Navamani Veerapandian",
      nickname: "The Maverick",
      role: "Innovator",
      email: "sanjay.22bce9327@vitapstudent.ac.in",
      phone: "",
      formalImage: "/dp/sanjay1.jpg",
      casualImage: "/dp/sanjay.png",
      gradient: "from-orange-500 to-red-600",
      icon: "fa-rocket",
      emoji: "🚀"
    }
  ]

  const handleImageDoubleClick = (index: number) => {
    // Trigger animation
    setAnimating(prev => ({ ...prev, [index]: true }))
    
    // Toggle image after a short delay for animation
    setTimeout(() => {
      setImageStates(prev => ({
        ...prev,
        [index]: !prev[index]
      }))
      
      // Remove animation state after transition
      setTimeout(() => {
        setAnimating(prev => ({ ...prev, [index]: false }))
      }, 300)
    }, 150)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Navigation */}
      <nav className="bg-black/50 backdrop-blur-sm border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => router.push('/')}
              className="flex items-center gap-2 text-white hover:text-emerald-400 transition-colors"
            >
              <i className="fas fa-arrow-left"></i>
              <span className="font-medium">Back to Dashboard</span>
            </button>
            
            <div className="flex items-center gap-6">
              <button
                onClick={() => router.push('/about')}
                className="text-gray-300 hover:text-white transition-colors"
              >
                About
              </button>
              <button
                onClick={() => router.push('/contact')}
                className="text-emerald-400 font-medium"
              >
                Contact
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Get in <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500">Touch</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-4">
            Meet our talented team behind FarmWise. We're here to revolutionize agriculture with AI.
          </p>
          <div className="flex items-center justify-center gap-6 mt-8">
            <a
              href="mailto:team@farmwise.com"
              className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <i className="fas fa-envelope"></i>
              <span>team@farmwise.com</span>
            </a>
            <span className="text-gray-600">•</span>
            <a
              href="tel:+15551000000"
              className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <i className="fas fa-phone"></i>
              <span>+1 (555) 100-0000</span>
            </a>
          </div>
        </div>

        {/* Team Contact Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {teamContacts.map((member, index) => (
            <div
              key={index}
              className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 overflow-hidden hover:border-emerald-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10"
            >
              {/* Card Header with Gradient */}
              <div className={`h-2 bg-gradient-to-r ${member.gradient}`}></div>
              
              <div className="p-8">
                <div className="flex items-start gap-6">
                  {/* Profile Image */}
                  <div className="relative flex-shrink-0">
                    <div className={`absolute inset-0 bg-gradient-to-br ${member.gradient} opacity-20 rounded-2xl blur-xl`}></div>
                    <div 
                      className={`relative w-32 h-32 rounded-2xl overflow-hidden border-4 border-gradient-to-br ${member.gradient} shadow-xl transition-all duration-300 ${
                        animating[index] ? 'scale-95 opacity-50' : 'scale-100 opacity-100'
                      }`}
                      onDoubleClick={() => handleImageDoubleClick(index)}
                    >
                      <Image
                        src={imageStates[index] ? member.casualImage : member.formalImage}
                        alt={member.name}
                        fill
                        className={`object-cover group-hover:scale-110 transition-all duration-500 ${
                          animating[index] ? 'scale-90 rotate-2' : 'scale-100 rotate-0'
                        }`}
                        unoptimized
                      />
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-2xl font-bold text-white mb-1">{member.name}</h3>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-2xl">{member.emoji}</span>
                      <span className={`text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r ${member.gradient}`}>
                        {member.nickname}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mb-4">{member.role}</p>

                    {/* Contact Details */}
                    <div className="space-y-3">
                      {/* Email */}
                      <a
                        href={`mailto:${member.email}`}
                        className="flex items-center gap-3 text-gray-300 hover:text-emerald-400 transition-colors group/link"
                      >
                        <div className="flex-shrink-0 w-10 h-10 bg-gray-700/50 rounded-lg flex items-center justify-center group-hover/link:bg-emerald-500/20 transition-colors">
                          <i className="fas fa-envelope text-emerald-400"></i>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-gray-500 mb-0.5">Email</p>
                          <p className="text-sm font-medium truncate">{member.email}</p>
                        </div>
                      </a>

                      {/* Phone */}
                      <a
                        href={`tel:${member.phone.replace(/\D/g, '')}`}
                        className="flex items-center gap-3 text-gray-300 hover:text-emerald-400 transition-colors group/link"
                      >
                        <div className="flex-shrink-0 w-10 h-10 bg-gray-700/50 rounded-lg flex items-center justify-center group-hover/link:bg-emerald-500/20 transition-colors">
                          <i className="fas fa-phone text-emerald-400"></i>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-gray-500 mb-0.5">Phone</p>
                          <p className="text-sm font-medium">{member.phone}</p>
                        </div>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hover Effect Gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${member.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300 pointer-events-none`}></div>
            </div>
          ))}
        </div>

        {/* Project Information Card */}
        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-8 md:p-12 mb-16">
          <div className="text-center">
            <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-full border border-emerald-500/30 mb-6">
              <i className="fas fa-graduation-cap text-emerald-400 text-xl"></i>
              <span className="text-emerald-300 font-semibold text-lg">Capstone Project Winter 2025</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Academic Project Details</h2>
            <p className="text-gray-300 max-w-2xl mx-auto mb-8">
              FarmWise is our capstone project for Winter 2025, combining cutting-edge AI, 
              quantum computing, and modern web technologies to create a comprehensive agricultural platform.
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-black/30 rounded-xl p-6 border border-gray-700/50">
                <i className="fas fa-university text-3xl text-emerald-400 mb-3"></i>
                <h3 className="text-white font-semibold mb-2">Institution</h3>
                <p className="text-gray-400 text-sm">Capstone Project</p>
              </div>
              <div className="bg-black/30 rounded-xl p-6 border border-gray-700/50">
                <i className="fas fa-calendar-alt text-3xl text-emerald-400 mb-3"></i>
                <h3 className="text-white font-semibold mb-2">Timeline</h3>
                <p className="text-gray-400 text-sm">Winter 2025</p>
              </div>
              <div className="bg-black/30 rounded-xl p-6 border border-gray-700/50">
                <i className="fas fa-users text-3xl text-emerald-400 mb-3"></i>
                <h3 className="text-white font-semibold mb-2">Team Size</h3>
                <p className="text-gray-400 text-sm">4 Members</p>
              </div>
            </div>
          </div>
        </div>

        {/* Social Links & Additional Contact */}
        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">Connect With Us</h2>
          <div className="flex justify-center gap-6 flex-wrap">
            <a
              href="https://github.com/pratap834/project_4gri"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-6 py-3 bg-gray-700/50 hover:bg-gray-600/50 rounded-xl transition-all duration-300 hover:scale-105 border border-gray-600/50 hover:border-emerald-500/50"
            >
              <i className="fab fa-github text-2xl text-white"></i>
              <span className="text-white font-medium">GitHub</span>
            </a>
            <a
              href="mailto:team@farmwise.com"
              className="flex items-center gap-2 px-6 py-3 bg-emerald-600/20 hover:bg-emerald-600/30 rounded-xl transition-all duration-300 hover:scale-105 border border-emerald-500/30 hover:border-emerald-500/50"
            >
              <i className="fas fa-envelope text-2xl text-emerald-400"></i>
              <span className="text-white font-medium">Email Us</span>
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-6 py-3 bg-blue-600/20 hover:bg-blue-600/30 rounded-xl transition-all duration-300 hover:scale-105 border border-blue-500/30 hover:border-blue-500/50"
            >
              <i className="fab fa-linkedin text-2xl text-blue-400"></i>
              <span className="text-white font-medium">LinkedIn</span>
            </a>
          </div>
        </div>

        {/* Back to About Button */}
        <div className="mt-12 text-center">
          <button
            onClick={() => router.push('/about')}
            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 border border-gray-600"
          >
            <i className="fas fa-info-circle"></i>
            <span>Learn More About Us</span>
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-black/50 border-t border-gray-800 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-400">
            <p className="mb-2">© 2025 FarmWise - Capstone Project Winter 2025</p>
            <p className="text-sm">Built with ❤️ by Team FarmWise</p>
            <div className="flex items-center justify-center gap-4 mt-4">
              <span className="text-sm text-gray-500">Made with</span>
              <i className="fab fa-react text-blue-400"></i>
              <i className="fab fa-python text-yellow-400"></i>
              <i className="fas fa-brain text-purple-400"></i>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
