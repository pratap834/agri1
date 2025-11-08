'use client'

import { useState } from 'react'
import { governmentSchemes } from '@/data/schemes'

export default function SchemesPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedState, setSelectedState] = useState('all')

  // Get unique categories and states
  const categories = ['all', ...Array.from(new Set(governmentSchemes.schemes.map((s: any) => s.category)))]
  const states = ['all', ...Array.from(new Set(governmentSchemes.schemes.map((s: any) => s.state)))]

  // Filter schemes
  const filteredSchemes = governmentSchemes.schemes.filter((scheme: any) => {
    const matchesSearch = scheme.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          scheme.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || scheme.category === selectedCategory
    const matchesState = selectedState === 'all' || scheme.state === selectedState
    return matchesSearch && matchesCategory && matchesState
  })

  const [language, setLanguage] = useState<'en' | 'ta' | 'te'>('en')

  const translations = {
    en: {
      title: 'Government Schemes',
      subtitle: 'Financial assistance and support programs for farmers',
      back: 'Back to Dashboard',
      search: 'Search Schemes',
      searchPlaceholder: 'Search by name or description...',
      category: 'Category',
      allCategories: 'All Categories',
      state: 'State',
      allStates: 'All States',
      showing: 'Showing',
      of: 'of',
      schemes: 'schemes',
      benefits: 'Benefits',
      eligibility: 'Eligibility',
      documents: 'Required Documents',
      howToApply: 'How to Apply',
      visitWebsite: 'Visit Website',
      callHelpline: 'Call Helpline',
      apply: 'Apply Now',
      noSchemes: 'No schemes found',
      tryAdjusting: 'Try adjusting your filters or search query',
      myApplications: 'My Applications',
      language: 'Language'
    },
    ta: {
      title: 'அரசு திட்டங்கள்',
      subtitle: 'விவசாயிகளுக்கான நிதி உதவி மற்றும் ஆதரவு திட்டங்கள்',
      back: 'முகப்புக்கு திரும்பவும்',
      search: 'திட்டங்களைத் தேடுங்கள்',
      searchPlaceholder: 'பெயர் அல்லது விளக்கத்தால் தேடவும்...',
      category: 'வகை',
      allCategories: 'அனைத்து வகைகள்',
      state: 'மாநிலம்',
      allStates: 'அனைத்து மாநிலங்கள்',
      showing: 'காட்டப்படுகிறது',
      of: 'இல்',
      schemes: 'திட்டங்கள்',
      benefits: 'நன்மைகள்',
      eligibility: 'தகுதி',
      documents: 'தேவையான ஆவணங்கள்',
      howToApply: 'எப்படி விண்ணப்பிப்பது',
      visitWebsite: 'இணையதளத்தைப் பார்க்கவும்',
      callHelpline: 'உதவி எண்ணை அழைக்கவும்',
      apply: 'இப்போது விண்ணப்பிக்கவும்',
      noSchemes: 'திட்டங்கள் எதுவும் கிடைக்கவில்லை',
      tryAdjusting: 'உங்கள் வடிப்பான்கள் அல்லது தேடல் வினவலை சரிசெய்ய முயற்சிக்கவும்',
      myApplications: 'என் விண்ணப்பங்கள்',
      language: 'மொழி'
    },
    te: {
      title: 'ప్రభుత్వ పథకాలు',
      subtitle: 'రైతులకు ఆర్థిక సహాయం మరియు మద్దతు కార్యక్రమాలు',
      back: 'డ్యాష్‌బోర్డ్‌కు తిరిగి వెళ్ళండి',
      search: 'పథకాలను వెతకండి',
      searchPlaceholder: 'పేరు లేదా వివరణ ద్వారా వెతకండి...',
      category: 'వర్గం',
      allCategories: 'అన్ని వర్గాలు',
      state: 'రాష్ట్రం',
      allStates: 'అన్ని రాష్ట్రాలు',
      showing: 'చూపిస్తోంది',
      of: 'లో',
      schemes: 'పథకాలు',
      benefits: 'ప్రయోజనాలు',
      eligibility: 'అర్హత',
      documents: 'అవసరమైన పత్రాలు',
      howToApply: 'ఎలా దరఖాస్తు చేసుకోవాలి',
      visitWebsite: 'వెబ్‌సైట్‌ను సందర్శించండి',
      callHelpline: 'హెల్ప్‌లైన్‌కు కాల్ చేయండి',
      apply: 'ఇప్పుడు దరఖాస్తు చేసుకోండి',
      noSchemes: 'పథకాలు కనుగొనబడలేదు',
      tryAdjusting: 'మీ ఫిల్టర్‌లు లేదా శోధన ప్రశ్నను సర్దుబాటు చేయడానికి ప్రయత్నించండి',
      myApplications: 'నా దరఖాస్తులు',
      language: 'భాష'
    }
  }

  const t = translations[language]

  return (
    <div className="min-h-screen bg-black p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
        {/* Back to Dashboard and Language Toggle */}
        <div className="mb-4 flex items-center justify-between">
          <a
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-lg font-medium transition-colors border border-white/20"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            {t.back}
          </a>

          <div className="flex items-center gap-3">
            {/* View Applied Schemes Button */}
            <a
              href="/schemes/applied"
              className="inline-flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 text-white rounded-lg font-semibold transition-all shadow-lg"
            >
              <i className="fas fa-file-alt text-lg"></i>
              <span>{t.myApplications}</span>
            </a>

            {/* Language Dropdown */}
            <div className="relative">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'en' | 'ta' | 'te')}
                className="inline-flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-indigo-700 hover:to-indigo-600 text-black rounded-lg font-semibold transition-all shadow-lg cursor-pointer appearance-none pr-10"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='white'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 0.5rem center',
                  backgroundSize: '1.5em 1.5em'
                }}
              >
                <option value="en" className="bg-indigo-800 text-white">English</option>
                <option value="ta" className="bg-indigo-800 text-white">தமிழ் (Tamil)</option>
                <option value="te" className="bg-indigo-800 text-white">తెలుగు (Telugu)</option>
              </select>
              <i className="fas fa-language absolute left-3 top-1/2 transform -translate-y-1/2 text-white pointer-events-none"></i>
            </div>
          </div>
        </div>

          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-gradient-to-br from-indigo-600 to-indigo-400 rounded-lg">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">{t.title}</h1>
              <p className="text-gray-300">{t.subtitle}</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/10 backdrop-blur-xl rounded-xl shadow-lg p-6 mb-8 border border-white/20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {t.search}
              </label>
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                {t.category}
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat} className="bg-gray-800 text-white">
                    {cat === 'all' ? t.allCategories : cat}
                  </option>
                ))}
              </select>
            </div>

            {/* State Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {t.state}
              </label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {states.map((state) => (
                  <option key={state} value={state} className="bg-gray-800 text-white">
                    {state === 'all' ? t.allStates : state}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Results Count */}
          <div className="mt-4 pt-4 border-t border-white/20">
            <p className="text-sm text-gray-300">
              {t.showing} <span className="font-semibold text-indigo-400">{filteredSchemes.length}</span> {t.of} {governmentSchemes.schemes.length} {t.schemes}
            </p>
          </div>
        </div>

        {/* Schemes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredSchemes.map((scheme: any, index: number) => (
            <div key={index} className="bg-white/10 backdrop-blur-xl rounded-xl shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1 overflow-hidden border border-white/20">
              {/* Card Header */}
              <div className="bg-gradient-to-r from-indigo-600 to-indigo-500 p-6 text-white">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold flex-1">{scheme.name}</h3>
                  <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-medium backdrop-blur-sm">
                    {scheme.category}
                  </span>
                </div>
                <p className="text-green-100 text-sm">{scheme.description}</p>
              </div>

              {/* Card Content */}
              <div className="p-6">
                {/* Benefits */}
                <div className="mb-4">
                  <h4 className="font-semibold text-white mb-2 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {t.benefits}
                  </h4>
                  <p className="text-gray-300 text-sm">{scheme.benefits}</p>
                </div>

                {/* Eligibility */}
                {scheme.eligibility && Array.isArray(scheme.eligibility) && scheme.eligibility.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-semibold text-white mb-2 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {t.eligibility}
                    </h4>
                    <ul className="list-disc list-inside text-gray-300 text-sm space-y-1">
                      {scheme.eligibility.map((item: string, i: number) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Documents - Handle both 'documents' and 'documents_required' fields */}
                {((scheme.documents_required && Array.isArray(scheme.documents_required) && scheme.documents_required.length > 0) ||
                  (scheme.documents && Array.isArray(scheme.documents) && scheme.documents.length > 0)) && (
                  <div className="mb-4">
                    <h4 className="font-semibold text-white mb-2 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      {t.documents}
                    </h4>
                    <ul className="list-disc list-inside text-gray-300 text-sm space-y-1">
                      {(scheme.documents_required || scheme.documents).map((doc: string, i: number) => (
                        <li key={i}>{doc}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* How to Apply */}
                {scheme.how_to_apply && (
                  <div className="mb-4">
                    <h4 className="font-semibold text-white mb-2">{t.howToApply}</h4>
                    <p className="text-gray-300 text-sm">{scheme.how_to_apply}</p>
                  </div>
                )}

                {/* Metadata */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {scheme.state && (
                    <span className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-medium border border-blue-400/30">
                      <svg className="w-3 h-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                      {scheme.state}
                    </span>
                  )}
                  {scheme.department && (
                    <span className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-xs font-medium border border-purple-400/30">
                      {scheme.department}
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  {/* Apply Button - Full Width */}
                  <a
                    href={`/schemes/apply?scheme=${encodeURIComponent(scheme.id || index)}&name=${encodeURIComponent(scheme.name)}`}
                    className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 hover:shadow-lg text-white px-4 py-3 rounded-lg font-bold text-sm transition-all flex items-center justify-center"
                  >
                    <i className="fas fa-file-signature mr-2"></i>
                    {t.apply}
                  </a>

                  {/* Visit Website and Helpline */}
                  <div className="flex gap-2">
                    {(scheme.official_website || scheme.website) && (
                      <a
                        href={scheme.official_website || scheme.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-3 py-2 rounded-lg font-medium text-xs transition-all flex items-center justify-center"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        {t.visitWebsite}
                      </a>
                    )}
                    {scheme.helpline && (
                      <a
                        href={`tel:${scheme.helpline}`}
                        className="flex-1 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-3 py-2 rounded-lg font-medium text-xs transition-all flex items-center justify-center"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        {t.callHelpline}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredSchemes.length === 0 && (
          <div className="bg-white/10 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 p-12 text-center">
            <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-xl font-semibold text-white mb-2">{t.noSchemes}</h3>
            <p className="text-gray-400">{t.tryAdjusting}</p>
          </div>
        )}
      </div>
    </div>
  )
}
