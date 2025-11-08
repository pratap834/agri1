'use client'

import { useState, useRef, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export default function ChatbotPage() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: '👋 Hello! I\'m your FarmWise AI Assistant. I\'m here to help you with farming advice, crop recommendations, pest management, and more. How can I assist you today?',
      timestamp: new Date()
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return

    const userMessage: Message = {
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: userMessage.content,
          conversationHistory: messages
        })
      })

      const data = await response.json()

      if (data.success) {
        const assistantMessage: Message = {
          role: 'assistant',
          content: data.message,
          timestamp: new Date()
        }
        setMessages(prev => [...prev, assistantMessage])
      } else {
        throw new Error(data.error || 'Failed to get response')
      }
    } catch (error: any) {
      const errorMessage: Message = {
        role: 'assistant',
        content: `❌ Sorry, I encountered an error: ${error.message}. Please try again.`,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: '👋 Chat cleared! How can I help you with farming today?',
        timestamp: new Date()
      }
    ])
  }

  const printChat = () => {
    window.print()
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#f5f5dc] to-[#e8f5e8]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2d5016]"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="flex items-center text-white hover:text-emerald-400 mb-4 transition-colors"
          >
            <i className="fas fa-arrow-left mr-2"></i> Back
          </button>
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <i className="fas fa-robot text-5xl text-white"></i>
                <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  <i className="fas fa-comments mr-2"></i>FarmWise AI Chat Assistant
                </h1>
                <p className="text-gray-300 mt-1">
                  Get instant farming advice powered by AI • Available 24/7
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={printChat}
                className="hidden sm:flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:shadow-lg transition-all"
              >
                <i className="fas fa-print"></i>
                <span>Print</span>
              </button>
              <button
                onClick={clearChat}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-lg hover:shadow-lg transition-all"
              >
                <i className="fas fa-trash-alt"></i>
                <span>Clear</span>
              </button>
            </div>
          </div>
        </div>

        {/* Chat Container */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 overflow-hidden h-[calc(100vh-16rem)]">
          {/* Messages Area */}
          <div className="h-[calc(100%-5rem)] overflow-y-auto p-6 space-y-4 bg-black/40">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl p-4 shadow-md ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-br-none'
                      : 'bg-white/10 backdrop-blur-md text-white border border-white/20 rounded-bl-none'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="flex items-center space-x-2 mb-2 pb-2 border-b border-white/20">
                      <i className="fas fa-robot text-emerald-400"></i>
                      <span className="text-sm font-semibold text-white">FarmWise AI Assistant</span>
                    </div>
                  )}
                  <div className="text-base whitespace-pre-wrap break-words leading-relaxed">
                    {msg.content}
                  </div>
                  <div className={`text-xs mt-3 ${msg.role === 'user' ? 'text-emerald-200' : 'text-gray-400'}`}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start animate-fadeIn">
                <div className="bg-white/10 backdrop-blur-md text-white border border-white/20 rounded-2xl rounded-bl-none p-4 shadow-md">
                  <div className="flex items-center space-x-3">
                    <div className="flex space-x-1">
                      <div className="w-3 h-3 bg-emerald-400 rounded-full animate-bounce"></div>
                      <div className="w-3 h-3 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-3 h-3 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                    <span className="text-sm text-gray-300">AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="h-20 p-4 bg-white/10 backdrop-blur-xl border-t border-white/20">
            <div className="flex space-x-3 h-full">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything about farming, crops, pests, weather..."
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none disabled:opacity-50 disabled:cursor-not-allowed text-lg"
              />
              <button
                onClick={sendMessage}
                disabled={isLoading || !inputMessage.trim()}
                className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white px-8 py-2 rounded-xl hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 font-bold text-lg"
              >
                {isLoading ? (
                  <i className="fas fa-spinner fa-spin"></i>
                ) : (
                  <i className="fas fa-paper-plane"></i>
                )}
                <span>Send</span>
              </button>
            </div>
          </div>
        </div>

        {/* Info Footer */}
        <div className="mt-4 text-center text-sm text-gray-300">
          <p>
            <i className="fas fa-shield-alt mr-1 text-white"></i>
            Powered by Google Gemini AI • Your 24/7 Agricultural Advisor
          </p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        @media print {
          body * {
            visibility: hidden;
          }
          .bg-white.rounded-2xl * {
            visibility: visible;
          }
          .bg-white.rounded-2xl {
            position: absolute;
            left: 0;
            top: 0;
          }
          button {
            display: none !important;
          }
        }
      `}</style>
    </div>
  )
}

