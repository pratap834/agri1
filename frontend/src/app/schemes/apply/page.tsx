'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'

export default function SchemeApplicationPage() {
  const { user } = useUser()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [language, setLanguage] = useState<'en' | 'ta'>('en')
  const [submitting, setSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  
  const [formData, setFormData] = useState({
    farmerName: user?.fullName || '',
    schemeId: searchParams?.get('scheme') || '',
    schemeName: searchParams?.get('name') || '',
    landArea: '',
    cropType: '',
    district: '',
    village: '',
    bankAccountNo: '',
    aadharNumber: '',
    remarks: '',
    declaration: false
  })

  useEffect(() => {
    if (user?.fullName) {
      setFormData(prev => ({ ...prev, farmerName: user.fullName || '' }))
    }
  }, [user])

  const translations = {
    en: {
      title: 'Apply for Scheme',
      subtitle: 'Fill out the application form',
      farmerName: 'Farmer Name',
      scheme: 'Scheme Name',
      landArea: 'Land Area (in acres)',
      cropType: 'Crop Type',
      district: 'District',
      village: 'Village',
      bankAccount: 'Bank Account Number',
      aadhar: 'Aadhar / Farmer ID',
      remarks: 'Remarks / Purpose',
      declaration: 'I confirm that all the details provided are correct',
      submit: 'Submit Application',
      submitting: 'Submitting...',
      backToDashboard: 'Back to Dashboard',
      required: '(Required)',
      optional: '(Optional)'
    },
    ta: {
      title: 'திட்டத்திற்கு விண்ணப்பிக்கவும்',
      subtitle: 'விண்ணப்ப படிவத்தை பூர்த்தி செய்யவும்',
      farmerName: 'விவசாயி பெயர்',
      scheme: 'திட்டத்தின் பெயர்',
      landArea: 'நில பரப்பளவு (ஏக்கரில்)',
      cropType: 'பயிர் வகை',
      district: 'மாவட்டம்',
      village: 'கிராமம்',
      bankAccount: 'வங்கி கணக்கு எண்',
      aadhar: 'ஆதார் / விவசாயி அடையாள எண்',
      remarks: 'குறிப்புகள் / நோக்கம்',
      declaration: 'வழங்கப்பட்ட அனைத்து விவரங்களும் சரியானவை என்பதை உறுதிப்படுத்துகிறேன்',
      submit: 'விண்ணப்பத்தை சமர்ப்பிக்கவும்',
      submitting: 'சமர்ப்பிக்கிறது...',
      backToDashboard: 'முகப்புக்கு திரும்பவும்',
      required: '(தேவையானது)',
      optional: '(விருப்பம்)'
    }
  }

  const t = translations[language]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.declaration) {
      alert(language === 'en' ? 'Please accept the declaration' : 'தயவுசெய்து அறிவிப்பை ஏற்றுக்கொள்ளுங்கள்')
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch('http://localhost:8001/api/schemes/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          userId: user?.id,
          userEmail: user?.emailAddresses[0]?.emailAddress,
          status: 'Pending',
          appliedDate: new Date().toISOString()
        })
      })

      const data = await response.json()

      if (data.success) {
        setShowSuccess(true)
        setTimeout(() => {
          router.push('/profile')
        }, 3000)
      } else {
        alert(language === 'en' 
          ? 'Failed to submit application: ' + (data.error || 'Unknown error')
          : 'விண்ணப்பத்தை சமர்ப்பிக்க முடியவில்லை: ' + (data.error || 'தெரியாத பிழை'))
      }
    } catch (error) {
      console.error('Error submitting application:', error)
      alert(language === 'en' 
        ? 'Failed to submit application. Please check if the backend is running.'
        : 'விண்ணப்பத்தை சமர்ப்பிக்க முடியவில்லை. பின்புலம் இயங்குகிறதா என சரிபார்க்கவும்.')
    } finally {
      setSubmitting(false)
    }
  }

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-8 text-center">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-check text-white text-4xl"></i>
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">
            {language === 'en' ? 'Application Submitted!' : 'விண்ணப்பம் சமர்ப்பிக்கப்பட்டது!'}
          </h2>
          <p className="text-gray-300 mb-6">
            {language === 'en' 
              ? 'Your scheme application has been submitted successfully. You will receive a confirmation email shortly. Check your profile for application status.'
              : 'உங்கள் திட்ட விண்ணப்பம் வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது. விரைவில் உறுதிப்படுத்தல் மின்னஞ்சலைப் பெறுவீர்கள். விண்ணப்ப நிலைக்கு உங்கள் சுயவிவரத்தைப் பார்க்கவும்.'}
          </p>
          <p className="text-sm text-gray-400">
            {language === 'en' ? 'Redirecting to profile...' : 'சுயவிவரத்திற்கு திருப்பி விடப்படுகிறது...'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/schemes"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-lg font-medium transition-colors border border-white/20 mb-4"
            >
              <i className="fas fa-arrow-left"></i>
              {t.backToDashboard}
            </Link>
            <h1 className="text-3xl font-bold text-white mt-4">
              <i className="fas fa-file-contract mr-3 text-indigo-400"></i>
              {t.title}
            </h1>
            <p className="text-gray-400">{t.subtitle}</p>
          </div>

          {/* Language Toggle */}
          <button
            onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white rounded-lg font-semibold transition-all flex items-center space-x-2"
          >
            <i className="fas fa-language"></i>
            <span>{language === 'en' ? 'தமிழ்' : 'English'}</span>
          </button>
        </div>

        {/* Application Form */}
        <form onSubmit={handleSubmit} className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Farmer Name */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                {t.farmerName} <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="farmerName"
                value={formData.farmerName}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Scheme Name */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                {t.scheme} <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="schemeName"
                value={formData.schemeName}
                onChange={handleInputChange}
                required
                readOnly
                className="w-full px-4 py-3 bg-white/5 border border-white/20 text-gray-300 rounded-lg cursor-not-allowed"
              />
            </div>

            {/* Land Area */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                {t.landArea} <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                name="landArea"
                value={formData.landArea}
                onChange={handleInputChange}
                step="0.1"
                min="0"
                required
                placeholder="2.5"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Crop Type */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                {t.cropType} <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="cropType"
                value={formData.cropType}
                onChange={handleInputChange}
                required
                placeholder={language === 'en' ? 'e.g., Paddy, Wheat' : 'எ.கா., நெல், கோதுமை'}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* District */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                {t.district} <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="district"
                value={formData.district}
                onChange={handleInputChange}
                required
                placeholder={language === 'en' ? 'e.g., Villupuram' : 'எ.கா., விழுப்புரம்'}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Village */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                {t.village} <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="village"
                value={formData.village}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Bank Account */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                {t.bankAccount} <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="bankAccountNo"
                value={formData.bankAccountNo}
                onChange={handleInputChange}
                required
                placeholder="1234567890"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Aadhar Number */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                {t.aadhar} <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="aadharNumber"
                value={formData.aadharNumber}
                onChange={handleInputChange}
                required
                placeholder="XXXX-XXXX-1234"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Remarks */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-200 mb-2">
              {t.remarks} <span className="text-gray-400 text-xs">{t.optional}</span>
            </label>
            <textarea
              name="remarks"
              value={formData.remarks}
              onChange={handleInputChange}
              rows={4}
              placeholder={language === 'en' ? 'Applying for fertilizer support...' : 'உரத்திற்கான ஆதரவிற்கு விண்ணப்பிக்கிறேன்...'}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Declaration */}
          <div className="mt-6 flex items-start space-x-3">
            <input
              type="checkbox"
              name="declaration"
              checked={formData.declaration}
              onChange={handleInputChange}
              required
              className="mt-1 w-5 h-5 text-indigo-600 bg-white/10 border-white/20 rounded focus:ring-2 focus:ring-indigo-500"
            />
            <label className="text-sm text-gray-300">
              {t.declaration} <span className="text-red-400">*</span>
            </label>
          </div>

          {/* Submit Button */}
          <div className="mt-8">
            <button
              type="submit"
              disabled={submitting || !formData.declaration}
              className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white py-4 px-6 rounded-lg font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  <span>{t.submitting}</span>
                </>
              ) : (
                <>
                  <i className="fas fa-paper-plane"></i>
                  <span>{t.submit}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
