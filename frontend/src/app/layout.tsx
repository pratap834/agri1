import { ClerkProvider } from '@clerk/nextjs'
import { Inter, Poppins } from 'next/font/google'
import Chatbot from '@/components/Chatbot'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
})

export const metadata = {
  title: 'FarmWise Analytics - Smart Agriculture Dashboard',
  description: 'Empowering farmers with data-driven insights for sustainable and profitable farming',
  keywords: 'agriculture, AI, crop recommendation, fertilizer, yield prediction, disease detection',
  authors: [{ name: 'FarmWise Analytics Team' }],
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: undefined,
        variables: {
          colorPrimary: '#10b981',
          colorBackground: 'rgba(255, 255, 255, 0.1)',
          colorInputBackground: 'rgba(255, 255, 255, 0.1)',
          colorInputText: '#ffffff',
          colorText: '#ffffff',
          colorTextSecondary: '#d1d5db',
          colorDanger: '#ef4444',
          colorSuccess: '#10b981',
          colorWarning: '#f59e0b',
          fontFamily: 'var(--font-poppins)',
          borderRadius: '0.75rem',
        },
        elements: {
          card: 'bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl',
          headerTitle: 'text-white',
          headerSubtitle: 'text-gray-300',
          socialButtonsBlockButton: 'bg-white/10 border border-white/20 text-white hover:bg-white/20',
          formButtonPrimary: 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:shadow-lg',
          formFieldInput: 'bg-white/10 border-white/20 text-white placeholder-gray-400',
          formFieldLabel: 'text-gray-200',
          footerActionLink: 'text-emerald-400 hover:text-emerald-300',
          identityPreviewText: 'text-white',
          identityPreviewEditButton: 'text-emerald-400',
          formFieldInputShowPasswordButton: 'text-gray-400 hover:text-white',
          dividerLine: 'bg-white/20',
          dividerText: 'text-gray-400',
          formHeaderTitle: 'text-white',
          formHeaderSubtitle: 'text-gray-300',
          formFieldSuccessText: 'text-green-400',
          formFieldErrorText: 'text-red-400',
          formFieldHintText: 'text-gray-400',
          otpCodeFieldInput: 'bg-white/10 border-white/20 text-white',
          formResendCodeLink: 'text-emerald-400 hover:text-emerald-300',
          avatarBox: 'border-emerald-500',
          userButtonPopoverCard: 'bg-white/10 backdrop-blur-xl border border-white/20',
          userButtonPopoverActionButton: 'text-white hover:bg-white/10',
          userButtonPopoverActionButtonText: 'text-white',
          userButtonPopoverActionButtonIcon: 'text-gray-400',
          userButtonPopoverFooter: 'border-t border-white/20',
          userPreviewTextContainer: 'text-white',
          userPreviewSecondaryIdentifier: 'text-gray-400',
        },
      }}
    >
      <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
        <head>
          <link rel="icon" href="/favicon.ico" />
          <meta name="theme-color" content="#000000" />
          <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet" />
        </head>
        <body className="font-sans antialiased">
          {children}
          <Chatbot />
        </body>
      </html>
    </ClerkProvider>
  )
}
