'use client'

import { useRouter } from 'next/navigation'

export default function AboutPage() {
  const router = useRouter()

  const teamMembers = [
    {
      name: "Kishore Kumar",
      role: "The Guardian",
      subtitle: "Leader",
      description: "Leading the team with vision and strategic oversight, ensuring project alignment and team coordination.",
      color: "from-blue-500 to-indigo-600"
    },
    {
      name: "Vasantha Kumar",
      role: "The Architect",
      subtitle: "Strategist/Planner",
      description: "Designing the system architecture and planning project structure with meticulous attention to detail.",
      color: "from-purple-500 to-pink-600"
    },
    {
      name: "Pratap S",
      role: "The Ninja",
      subtitle: "Executor/Specialist",
      description: "Executing critical implementations and specializing in technical solutions with precision.",
      color: "from-emerald-500 to-teal-600"
    },
    {
      name: "Sanjay Navamani Veerapandian",
      role: "The Maverick",
      subtitle: "Innovator",
      description: "Bringing innovative ideas and creative solutions to push the boundaries of what's possible.",
      color: "from-orange-500 to-red-600"
    }
  ]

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
                className="text-emerald-400 font-medium"
              >
                About
              </button>
              <button
                onClick={() => router.push('/contact')}
                className="text-gray-300 hover:text-white transition-colors"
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
            About <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500">FarmWise</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-4">
            An AI-powered agricultural intelligence platform developed as our Capstone Project
          </p>
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-full border border-emerald-500/30">
            <i className="fas fa-graduation-cap text-emerald-400"></i>
            <span className="text-emerald-300 font-medium">Winter 2025 Capstone Project</span>
          </div>
        </div>

        {/* Project Overview */}
        <div className="mb-20">
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-8 md:p-12">
            <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
              <i className="fas fa-lightbulb text-yellow-400"></i>
              Our Vision
            </h2>
            <p className="text-gray-300 text-lg leading-relaxed mb-6">
              FarmWise is an innovative agricultural platform that leverages cutting-edge AI and machine learning 
              technologies to empower farmers with intelligent decision-making tools. Our comprehensive suite includes 
              crop recommendations, disease detection using both classical and quantum computing approaches, fertilizer 
              optimization, yield prediction, and a marketplace for agricultural products and equipment rentals.
            </p>
            <div className="grid md:grid-cols-3 gap-6 mt-8">
              <div className="bg-black/30 rounded-xl p-6 border border-gray-700/50">
                <div className="text-3xl mb-3">🌾</div>
                <h3 className="text-xl font-semibold text-white mb-2">Smart Agriculture</h3>
                <p className="text-gray-400">AI-powered predictions and recommendations for optimal farming</p>
              </div>
              <div className="bg-black/30 rounded-xl p-6 border border-gray-700/50">
                <div className="text-3xl mb-3">🔬</div>
                <h3 className="text-xl font-semibold text-white mb-2">Quantum Computing</h3>
                <p className="text-gray-400">Advanced disease detection using quantum machine learning</p>
              </div>
              <div className="bg-black/30 rounded-xl p-6 border border-gray-700/50">
                <div className="text-3xl mb-3">🤝</div>
                <h3 className="text-xl font-semibold text-white mb-2">Marketplace</h3>
                <p className="text-gray-400">Connect farmers for crop trading and equipment rental</p>
              </div>
            </div>
          </div>
        </div>

        {/* Team Section */}
        <div>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">
              Meet the <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500">Team</span>
            </h2>
            <p className="text-gray-400 text-lg">
              A diverse group of innovators working together to revolutionize agriculture
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {teamMembers.map((member, index) => (
              <div
                key={index}
                className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-8 hover:border-emerald-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10"
              >
                {/* Gradient Accent */}
                <div className={`absolute top-0 left-0 w-2 h-full bg-gradient-to-b ${member.color} rounded-l-2xl`}></div>
                
                <div className="ml-4">
                  <h3 className="text-2xl font-bold text-white mb-2">{member.name}</h3>
                  <div className="flex items-center gap-2 mb-4">
                    <span className={`text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r ${member.color}`}>
                      {member.role}
                    </span>
                    <span className="text-gray-500">•</span>
                    <span className="text-gray-400 text-sm">{member.subtitle}</span>
                  </div>
                  <p className="text-gray-300 leading-relaxed">{member.description}</p>
                  
                  {/* Decorative Icon */}
                  <div className={`mt-6 inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r ${member.color} bg-opacity-10 rounded-lg border border-opacity-30 border-current`}>
                    <i className="fas fa-user-circle opacity-70"></i>
                    <span className="text-sm font-medium opacity-90">Team Member</span>
                  </div>
                </div>

                {/* Hover Effect Gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${member.color} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300 pointer-events-none`}></div>
              </div>
            ))}
          </div>
        </div>

        {/* Technology Stack */}
        <div className="mt-20">
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-8 md:p-12">
            <h2 className="text-3xl font-bold text-white mb-8 text-center">
              <i className="fas fa-code text-emerald-400 mr-3"></i>
              Technology Stack
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-4xl mb-3">⚛️</div>
                <h3 className="text-white font-semibold mb-2">Next.js & React</h3>
                <p className="text-gray-400 text-sm">Modern frontend framework</p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-3">🐍</div>
                <h3 className="text-white font-semibold mb-2">FastAPI & Python</h3>
                <p className="text-gray-400 text-sm">Powerful backend services</p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-3">🤖</div>
                <h3 className="text-white font-semibold mb-2">Machine Learning</h3>
                <p className="text-gray-400 text-sm">TensorFlow & scikit-learn</p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-3">🗄️</div>
                <h3 className="text-white font-semibold mb-2">MongoDB</h3>
                <p className="text-gray-400 text-sm">Scalable database solution</p>
              </div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <button
            onClick={() => router.push('/contact')}
            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-105"
          >
            <span>Get in Touch</span>
            <i className="fas fa-arrow-right"></i>
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-black/50 border-t border-gray-800 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-400">
            <p className="mb-2">© 2025 FarmWise - Capstone Project Winter 2025</p>
            <p className="text-sm">Built with ❤️ by Team FarmWise</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
