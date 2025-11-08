import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl -top-48 -left-48 animate-pulse"></div>
        <div className="absolute w-96 h-96 bg-blue-500/20 rounded-full blur-3xl -bottom-48 -right-48 animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="w-full max-w-6xl mx-auto relative z-10">
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden flex">
          {/* Left Side - Branding */}
          <div className="hidden lg:flex flex-1 bg-gradient-to-br from-emerald-900/50 to-emerald-700/50 backdrop-blur-sm p-12 flex-col justify-center relative overflow-hidden border-r border-white/20">
            <div className="relative z-10">
              <div className="flex items-center mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-emerald-600 to-emerald-500 rounded-xl flex items-center justify-center mr-4 shadow-lg shadow-emerald-500/50">
                  <i className="fas fa-leaf text-2xl text-white"></i>
                </div>
                <h1 className="text-4xl font-bold text-white">FarmWise</h1>
              </div>
              <p className="text-xl text-gray-200 mb-8 leading-relaxed">
                Cultivating the future of smart agriculture with AI-powered insights
              </p>
              <div className="space-y-4">
                <div className="flex items-center text-gray-200 group hover:text-white transition-colors">
                  <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center mr-3 group-hover:bg-emerald-500/30 transition-all">
                    <i className="fas fa-brain text-emerald-400"></i>
                  </div>
                  <span>Advanced AI crop recommendations</span>
                </div>
                <div className="flex items-center text-gray-200 group hover:text-white transition-colors">
                  <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center mr-3 group-hover:bg-emerald-500/30 transition-all">
                    <i className="fas fa-flask text-emerald-400"></i>
                  </div>
                  <span>Smart fertilizer optimization</span>
                </div>
                <div className="flex items-center text-gray-200 group hover:text-white transition-colors">
                  <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center mr-3 group-hover:bg-emerald-500/30 transition-all">
                    <i className="fas fa-chart-line text-emerald-400"></i>
                  </div>
                  <span>Accurate yield predictions</span>
                </div>
                <div className="flex items-center text-gray-200 group hover:text-white transition-colors">
                  <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center mr-3 group-hover:bg-emerald-500/30 transition-all">
                    <i className="fas fa-microscope text-emerald-400"></i>
                  </div>
                  <span>Plant disease detection (98.8% accuracy)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Sign In Form */}
          <div className="flex-1 p-8 md:p-12 flex items-center justify-center bg-white/5 backdrop-blur-sm">
            <div className="w-full max-w-md">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-emerald-600 to-emerald-500 rounded-full mb-4 shadow-lg shadow-emerald-500/50">
                  <i className="fas fa-user text-2xl text-white"></i>
                </div>
                <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
                <p className="text-gray-300">Sign in to access your agricultural dashboard</p>
              </div>
              
              <SignIn 
                appearance={{
                  elements: {
                    // Main container
                    rootBox: 'w-full',
                    card: 'bg-transparent shadow-none border-0 p-0',
                    
                    // Header
                    headerTitle: 'text-white text-2xl font-bold hidden',
                    headerSubtitle: 'text-gray-300 hidden',
                    
                    // Form
                    form: 'space-y-4',
                    formFieldInput: 'knight-input w-full',
                    formFieldLabel: 'text-white font-medium mb-2',
                    
                    // Buttons
                    formButtonPrimary: 'knight-button w-full',
                    
                    // Social buttons
                    socialButtons: 'w-full',
                    socialButtonsBlockButton: 'w-full knight-glass hover:bg-[var(--knight-bg-tertiary)] text-white rounded-lg py-3 transition-all hover:scale-[1.02]',
                    socialButtonsBlockButtonText: 'text-white font-medium',
                    
                    // Divider
                    dividerLine: 'bg-[var(--knight-border)]',
                    dividerText: 'text-[var(--knight-text-secondary)]',
                    
                    // Footer links
                    footer: 'text-center',
                    footerAction: 'text-center',
                    footerActionText: 'text-[var(--knight-text-secondary)]',
                    footerActionLink: 'text-[var(--knight-accent-primary)] hover:text-[var(--knight-accent-secondary)] font-semibold transition-colors ml-1',
                    
                    // Error messages
                    formFieldErrorText: 'text-[var(--knight-error)]',
                    alert: 'bg-red-500/20 border border-[var(--knight-error)] text-red-200',
                    alertText: 'text-red-200',
                    
                    // Hide phone number field
                    formFieldInputPhoneNumber: 'hidden',
                    phoneNumberField: 'hidden',
                    formFieldPhoneNumber: 'hidden',
                    
                    // Additional styling
                    identityPreviewText: 'text-white',
                    identityPreviewEditButtonIcon: 'text-[var(--knight-accent-primary)]',
                    formResendCodeLink: 'text-[var(--knight-accent-primary)] hover:text-[var(--knight-accent-secondary)]',
                    otpCodeFieldInput: 'knight-input'
                  }
                }}
                routing="path"
                path="/sign-in"
                redirectUrl="/"
                signUpUrl="/sign-up"
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Client-side script to remove phone number fields */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            // Function to remove phone number fields
            function removePhoneFields() {
              const phoneSelectors = [
                '[data-clerk-field="phoneNumber"]',
                '[data-testid="phone-number-field"]',
                '.cl-phoneNumber',
                '.cl-phoneNumberField',
                '.cl-formFieldPhoneNumber',
                'input[name="phoneNumber"]',
                'input[placeholder*="phone"]',
                'input[placeholder*="Phone"]',
                'label[for*="phone"]',
                'div[class*="phone"]',
                '[name="phoneNumber"]'
              ];
              
              phoneSelectors.forEach(selector => {
                const elements = document.querySelectorAll(selector);
                elements.forEach(element => {
                  if (element) {
                    element.style.display = 'none';
                    element.style.visibility = 'hidden';
                    element.style.height = '0px';
                    element.style.margin = '0px';
                    element.style.padding = '0px';
                    // Also remove parent container if it exists
                    const parent = element.closest('.cl-formField');
                    if (parent) {
                      parent.style.display = 'none';
                    }
                  }
                });
              });
            }
            
            // Run immediately and after DOM changes
            removePhoneFields();
            
            // Use MutationObserver to catch dynamically added elements
            const observer = new MutationObserver(function(mutations) {
              mutations.forEach(function(mutation) {
                if (mutation.addedNodes.length > 0) {
                  removePhoneFields();
                }
              });
            });
            
            // Start observing
            observer.observe(document.body, {
              childList: true,
              subtree: true
            });
            
            // Also run after a delay to catch late-loading elements
            setTimeout(removePhoneFields, 1000);
            setTimeout(removePhoneFields, 2000);
          `
        }}
      />
    </div>
  )
}