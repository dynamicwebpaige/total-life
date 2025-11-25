import React, { useState } from 'react';
import { Page, UserProfile } from './types';
import GeminiLive from './components/GeminiLive';
import PhotoBooth from './components/PhotoBooth';
import { 
  ArrowRightIcon, 
  UserIcon, 
  HeartIcon, 
  BuildingOfficeIcon,
  ChevronLeftIcon,
  PhoneIcon,
  CalendarDaysIcon,
  ChatBubbleBottomCenterTextIcon,
  InboxArrowDownIcon,
  CameraIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { VideoCameraIcon } from '@heroicons/react/24/solid';

const App: React.FC = () => {
  const [page, setPage] = useState<Page>(Page.LANDING);
  const [user, setUser] = useState<UserProfile>({
    firstName: '',
    lastName: '',
    role: '',
    feeling: '',
    primaryGoal: '',
    phone: '',
    email: ''
  });
  const [verificationCode, setVerificationCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // --- Handlers ---

  const updateField = (field: keyof UserProfile, value: string) => {
    setUser(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = (nextPage: Page) => {
    window.scrollTo(0, 0);
    setPage(nextPage);
  };

  const handleSendCode = () => {
    setIsVerifying(true);
    // Simulate API delay
    setTimeout(() => {
        setIsVerifying(false);
        setPage(Page.VERIFICATION);
    }, 1500);
  };

  const handleVerify = () => {
      // Simulate verification
      setPage(Page.DASHBOARD);
  };

  // --- Components for Pages ---

  const Landing = () => (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-6 animate-fade-in">
        <h1 className="text-4xl md:text-6xl font-serif text-gray-900 mb-6 tracking-tight">
            Hello, I'm <span className="text-lily-red">Lily</span>
        </h1>
        <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mb-12 leading-relaxed">
            Your AI Life Coach. My goal is to help you feel better each day — mind, body, and spirit.
        </p>
        <button 
            onClick={() => handleNext(Page.ONBOARDING_WHO)}
            className="bg-lily-red hover:bg-lily-red-dark text-white text-lg font-bold py-4 px-10 rounded-full shadow-lg transition-all transform hover:scale-105 flex items-center gap-2"
        >
            Get Started <ArrowRightIcon className="w-5 h-5" />
        </button>
        <div className="mt-16 flex gap-3">
            <div className="w-12 h-1 bg-gray-200 rounded-full"></div>
            <div className="w-12 h-1 bg-lily-red rounded-full"></div>
            <div className="w-12 h-1 bg-gray-200 rounded-full"></div>
        </div>
    </div>
  );

  const OnboardingLayout = ({ step, title, subtitle, children, onBack }: any) => (
      <div className="min-h-screen flex flex-col items-center pt-20 px-6 max-w-2xl mx-auto">
         <div className="w-full bg-gray-100 h-1.5 rounded-full mb-12 relative overflow-hidden">
             <div className="absolute top-0 left-0 h-full bg-lily-red transition-all duration-500" style={{ width: `${step * 20}%`}}></div>
         </div>
         
         <div className="w-full text-center mb-10">
             <p className="text-sm text-gray-400 font-bold uppercase tracking-wider mb-2">Step {step} of 5</p>
             <h2 className="text-4xl font-serif text-gray-900 mb-4">{title}</h2>
             <p className="text-gray-500 text-lg">{subtitle}</p>
         </div>

         <div className="w-full space-y-4">
             {children}
         </div>

         <div className="mt-12 w-full flex justify-between items-center">
             {onBack && (
                 <button onClick={onBack} className="text-gray-500 hover:text-gray-900 font-medium flex items-center gap-2">
                     <ChevronLeftIcon className="w-5 h-5" /> Back
                 </button>
             )}
         </div>
      </div>
  );

  const SelectionButton = ({ icon: Icon, label, selected, onClick }: any) => (
      <button 
        onClick={onClick}
        className={`w-full p-5 rounded-2xl border-2 text-left flex items-center gap-4 transition-all ${selected ? 'border-lily-red bg-red-50' : 'border-gray-200 hover:border-lily-red/50 bg-white'}`}
      >
          {Icon && <Icon className={`w-8 h-8 ${selected ? 'text-lily-red' : 'text-gray-400'}`} />}
          <span className={`text-lg font-medium ${selected ? 'text-gray-900' : 'text-gray-600'}`}>{label}</span>
      </button>
  );

  const Dashboard = () => (
      <div className="min-h-screen bg-gray-50 pb-20">
          <header className="bg-white p-6 shadow-sm sticky top-0 z-40">
              <div className="max-w-6xl mx-auto flex justify-between items-center">
                  <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-lily-red flex items-center justify-center text-white">
                          <span className="font-serif italic font-bold">L</span>
                      </div>
                      <span className="font-serif font-bold text-xl text-lily-red">Total Life</span>
                  </div>
                  <button onClick={() => setPage(Page.LANDING)} className="text-sm font-medium text-gray-500 hover:text-lily-red">Logout</button>
              </div>
          </header>

          <main className="max-w-6xl mx-auto p-6 space-y-8">
              <div className="py-8">
                  <h2 className="text-3xl font-serif text-gray-800 mb-2">Welcome back, {user.firstName || 'Paige'}!</h2>
                  <p className="text-gray-500">Lily is here to support your wellness journey every step of the way.</p>
                  
                  <div className="mt-8 flex flex-col md:flex-row gap-4">
                      <button 
                        onClick={() => setPage(Page.LIVE_CALL)}
                        className="bg-lily-red hover:bg-lily-red-dark text-white px-8 py-4 rounded-xl shadow-lg shadow-red-200 font-bold flex items-center gap-3 transition-transform hover:-translate-y-1"
                      >
                          <VideoCameraIcon className="w-6 h-6" /> Start a Call with Lily
                      </button>
                      <button 
                        onClick={() => setPage(Page.PHOTO_BOOTH)}
                        className="bg-white text-lily-text border border-gray-200 hover:border-lily-red px-8 py-4 rounded-xl shadow-sm font-bold flex items-center gap-3 transition-transform hover:-translate-y-1"
                      >
                          <CameraIcon className="w-6 h-6 text-indigo-500" /> Visit Memory Lane
                      </button>
                  </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                      { label: 'Total Calls', val: '0', icon: PhoneIcon },
                      { label: 'Upcoming Calls', val: '1', icon: CalendarDaysIcon },
                      { label: 'Sent Messages', val: '13', icon: ChatBubbleBottomCenterTextIcon },
                      { label: 'Received', val: '25', icon: InboxArrowDownIcon },
                  ].map((stat, idx) => (
                      <div key={idx} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                          <div className="flex justify-between items-start mb-2">
                              <span className="text-gray-500 text-sm font-bold">{stat.label}</span>
                              <stat.icon className="w-5 h-5 text-lily-red/50" />
                          </div>
                          <div className="text-3xl font-serif text-gray-800">{stat.val}</div>
                      </div>
                  ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Left Column */}
                  <div className="md:col-span-2 space-y-6">
                      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                          <div className="flex items-center gap-4 mb-6">
                              <div className="bg-red-50 p-3 rounded-full">
                                  <CalendarDaysIcon className="w-6 h-6 text-lily-red" />
                              </div>
                              <div>
                                  <h3 className="font-bold text-lg text-gray-800">Initial Check-in</h3>
                                  <p className="text-sm text-gray-500">Coming up in 1 day</p>
                              </div>
                          </div>
                          <div className="pl-16">
                             <div className="text-gray-700 font-medium">Tuesday, November 25, 2025</div>
                             <div className="text-gray-500 text-sm mt-1">6:00 PM</div>
                          </div>
                      </div>

                      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                          <div className="flex justify-between items-center mb-6">
                              <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 bg-lily-red rounded-lg flex items-center justify-center text-white font-serif">J</div>
                                  <h3 className="font-bold text-lg text-gray-800">Wellness Journal</h3>
                              </div>
                              <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded">TOTAL LIFE</span>
                          </div>
                          <div className="bg-gray-50 rounded-xl p-8 text-center border-2 border-dashed border-gray-200">
                               <div className="w-12 h-12 mx-auto bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                                   <span className="text-2xl text-lily-red">📖</span>
                               </div>
                               <h4 className="font-bold text-gray-700 mb-2">No Journal Entry</h4>
                               <p className="text-gray-500 text-sm">No journal entry found for today. You can talk to Lily anytime to add one.</p>
                          </div>
                      </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-6">
                       <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                           <h3 className="font-bold text-gray-400 uppercase text-xs tracking-wider mb-4">Active Goal</h3>
                           <div className="flex items-center gap-4">
                               <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-2xl">
                                   ⚡️
                               </div>
                               <div>
                                   <div className="font-bold text-gray-800">{user.primaryGoal || 'Boost Energy'}</div>
                                   <div className="text-xs text-gray-500">Since Nov 24, 2025</div>
                               </div>
                           </div>
                       </div>

                       <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                           <div className="flex justify-between items-center mb-4">
                               <h3 className="font-bold text-gray-400 uppercase text-xs tracking-wider">Escalations</h3>
                               <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded-full">3 Active</span>
                           </div>
                           <div className="space-y-4">
                               {[
                                   { title: 'Missed medication', priority: 'HIGH' },
                                   { title: 'Reported pain increase', priority: 'MEDIUM' },
                               ].map((item, i) => (
                                   <div key={i} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                                       <div className="text-sm font-medium text-gray-800 mb-1">{item.title}</div>
                                       <div className={`text-[10px] font-bold inline-block px-1.5 py-0.5 rounded ${item.priority === 'HIGH' ? 'bg-red-50 text-red-500' : 'bg-orange-50 text-orange-500'}`}>{item.priority}</div>
                                   </div>
                               ))}
                           </div>
                       </div>
                  </div>
              </div>
          </main>
      </div>
  );

  // --- Rendering Logic ---

  if (page === Page.LIVE_CALL) {
    return (
      <div className="h-screen w-screen bg-black flex items-center justify-center p-4">
        <div className="w-full max-w-4xl h-[90vh]">
            <GeminiLive 
                userName={user.firstName} 
                onEndCall={() => setPage(Page.DASHBOARD)} 
            />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-lily-bg min-h-screen text-lily-text font-sans">
      {page === Page.PHOTO_BOOTH && <PhotoBooth onClose={() => setPage(Page.DASHBOARD)} />}

      {/* Persistent Header for non-landing/dashboard pages */}
      {page !== Page.LANDING && page !== Page.DASHBOARD && page !== Page.LIVE_CALL && page !== Page.VERIFICATION && (
        <header className="fixed top-0 w-full p-6 flex justify-between items-center z-50 bg-lily-bg/80 backdrop-blur-sm">
             <div className="flex items-center gap-2">
                 <span className="text-lily-red text-2xl">🌸</span>
                 <span className="font-serif font-bold text-xl text-lily-red">Total Life</span>
             </div>
             <div className="flex gap-4">
                 <button className="px-4 py-2 border border-lily-red text-lily-red rounded-lg font-medium hover:bg-red-50 transition-colors">Schedule a Demo</button>
                 <button className="px-4 py-2 text-gray-500 hover:text-gray-900 font-medium">Login</button>
             </div>
        </header>
      )}

      {page === Page.LANDING && <Landing />}

      {page === Page.ONBOARDING_WHO && (
        <OnboardingLayout 
            step={1} 
            title="Who is this for?" 
            subtitle="Let us know how we can help you"
            onBack={() => setPage(Page.LANDING)}
        >
            <SelectionButton icon={UserIcon} label="My Self" selected={user.role === 'SELF'} onClick={() => { updateField('role', 'SELF'); handleNext(Page.ONBOARDING_NAME); }} />
            <SelectionButton icon={HeartIcon} label="Someone I care about" selected={user.role === 'OTHER'} onClick={() => { updateField('role', 'OTHER'); handleNext(Page.ONBOARDING_NAME); }} />
            <SelectionButton icon={BuildingOfficeIcon} label="Company / Enterprise" selected={user.role === 'COMPANY'} onClick={() => { updateField('role', 'COMPANY'); handleNext(Page.ONBOARDING_NAME); }} />
        </OnboardingLayout>
      )}

      {page === Page.ONBOARDING_NAME && (
        <OnboardingLayout 
            step={1} 
            title="What's your name?" 
            subtitle="Let's get to know each other"
            onBack={() => setPage(Page.ONBOARDING_WHO)}
        >
            <div className="flex gap-4 mt-6">
                <div className="flex-1">
                    <label className="block text-sm font-bold text-gray-500 mb-1">First name</label>
                    <input 
                        type="text" 
                        value={user.firstName}
                        onChange={(e) => updateField('firstName', e.target.value)}
                        placeholder="Jane"
                        className="w-full p-4 rounded-xl border-2 border-gray-200 focus:border-lily-red outline-none text-lg bg-white"
                    />
                </div>
                <div className="flex-1">
                    <label className="block text-sm font-bold text-gray-500 mb-1">Last name</label>
                    <input 
                        type="text" 
                        value={user.lastName}
                        onChange={(e) => updateField('lastName', e.target.value)}
                        placeholder="Doe"
                        className="w-full p-4 rounded-xl border-2 border-gray-200 focus:border-lily-red outline-none text-lg bg-white"
                    />
                </div>
            </div>
            <button 
                disabled={!user.firstName}
                onClick={() => handleNext(Page.ONBOARDING_FEELING)}
                className={`w-full mt-8 py-4 rounded-full font-bold text-white transition-all ${user.firstName ? 'bg-lily-red shadow-lg hover:scale-105' : 'bg-gray-300 cursor-not-allowed'}`}
            >
                Next →
            </button>
        </OnboardingLayout>
      )}

    {page === Page.ONBOARDING_FEELING && (
        <OnboardingLayout 
            step={2} 
            title={<span>Hey 🌸 I'm Lily — your Total Life Coach.</span>}
            subtitle="You seem like someone who gives a lot to others but rarely takes time to recharge. Sound right?"
            onBack={() => setPage(Page.ONBOARDING_NAME)}
        >
            <div className="grid grid-cols-3 gap-4 mt-8">
                {[
                    { label: 'Yes', emoji: '💛' },
                    { label: 'A little', emoji: '😌' },
                    { label: 'Not really', emoji: '😐' },
                ].map((opt) => (
                    <button 
                        key={opt.label}
                        onClick={() => { updateField('feeling', opt.label); handleNext(Page.ONBOARDING_GOAL); }}
                        className="flex flex-col items-center justify-center p-6 bg-white border-2 border-gray-100 rounded-2xl hover:border-lily-red hover:shadow-md transition-all group"
                    >
                        <span className="text-4xl mb-3 group-hover:scale-110 transition-transform">{opt.emoji}</span>
                        <span className="font-medium text-gray-700">{opt.label}</span>
                    </button>
                ))}
            </div>
        </OnboardingLayout>
      )}

      {page === Page.ONBOARDING_GOAL && (
        <OnboardingLayout 
            step={3} 
            title="If we focused on one thing this week, what would help you feel your best?"
            subtitle=""
            onBack={() => setPage(Page.ONBOARDING_FEELING)}
        >
            {[
                { label: 'Sleep better', icon: '😴' },
                { label: 'Stress less', icon: '🧘‍♀️' },
                { label: 'Boost energy', icon: '⚡️' },
                { label: 'Improve relationships', icon: '💛' },
                { label: 'Eat better', icon: '🥗' },
            ].map((goal) => (
                <SelectionButton 
                    key={goal.label}
                    onClick={() => { updateField('primaryGoal', goal.label); handleNext(Page.ONBOARDING_CONTACT); }}
                    label={goal.label}
                    icon={() => <span className="text-2xl">{goal.icon}</span>}
                    selected={user.primaryGoal === goal.label}
                />
            ))}
        </OnboardingLayout>
      )}

      {page === Page.ONBOARDING_CONTACT && (
         <OnboardingLayout 
            step={5} 
            title="Amazing 🌸 I can't wait to start coaching you."
            subtitle="What's the best number for me to reach you?"
            onBack={() => setPage(Page.ONBOARDING_GOAL)}
        >
            <div className="space-y-4 mt-4">
                <div>
                    <label className="block text-sm font-bold text-gray-500 mb-1">Phone number (required)</label>
                    <div className="flex">
                        <div className="bg-gray-100 p-4 rounded-l-xl border-y-2 border-l-2 border-gray-200 font-medium text-gray-600">+1</div>
                        <input 
                            type="tel" 
                            value={user.phone}
                            onChange={(e) => updateField('phone', e.target.value)}
                            placeholder="(555) 000-0000"
                            className="flex-1 p-4 rounded-r-xl border-2 border-gray-200 focus:border-lily-red outline-none text-lg bg-white"
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-500 mb-1">Email (optional)</label>
                    <input 
                        type="email" 
                        value={user.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="you@email.com"
                        className="w-full p-4 rounded-xl border-2 border-gray-200 focus:border-lily-red outline-none text-lg bg-white"
                    />
                </div>
                <div className="flex items-start gap-3 mt-6">
                    <input type="checkbox" className="mt-1 w-5 h-5 text-lily-red rounded focus:ring-lily-red" defaultChecked />
                    <p className="text-xs text-gray-500">
                        I agree to receive messages from Total Life and Lily. Message and data rates may apply. Text STOP to end or HELP for help.
                    </p>
                </div>
            </div>
             <button 
                disabled={!user.phone}
                onClick={handleSendCode}
                className={`w-full mt-8 py-4 rounded-full font-bold text-white transition-all flex items-center justify-center gap-2 ${user.phone ? 'bg-lily-red shadow-lg hover:bg-lily-red-dark' : 'bg-gray-300 cursor-not-allowed'}`}
            >
                {isVerifying ? 'Sending...' : 'Start with Lily'}
            </button>
        </OnboardingLayout>
      )}

      {page === Page.VERIFICATION && (
          <div className="min-h-screen flex flex-col items-center justify-center bg-lily-bg p-6">
              <div className="w-full max-w-md text-center">
                  <h2 className="text-3xl font-serif text-gray-900 mb-2">Welcome back</h2>
                  <p className="text-gray-500 mb-8">We sent a 6-digit code to {user.phone || '+1 555-0199'}</p>
                  
                  <div className="mb-8">
                       <label className="block text-left text-sm font-bold text-gray-500 mb-1">Verification Code</label>
                       <input 
                            type="text" 
                            value={verificationCode}
                            onChange={(e) => setVerificationCode(e.target.value)}
                            placeholder="0 0 0 0 0 0"
                            className="w-full p-4 rounded-xl border-2 border-gray-200 focus:border-lily-red outline-none text-center text-2xl tracking-widest bg-white"
                            maxLength={6}
                        />
                  </div>

                  <div className="flex gap-4">
                      <button onClick={() => setPage(Page.ONBOARDING_CONTACT)} className="flex-1 py-4 rounded-full bg-gray-100 text-gray-700 font-bold hover:bg-gray-200">
                          Back
                      </button>
                      <button 
                        onClick={handleVerify}
                        disabled={verificationCode.length < 4}
                        className={`flex-1 py-4 rounded-full font-bold text-white transition-all ${verificationCode.length >= 4 ? 'bg-lily-red hover:bg-lily-red-dark shadow-lg' : 'bg-gray-300'}`}
                    >
                          Verify
                      </button>
                  </div>
                  <p className="mt-6 text-sm text-gray-400">Resend code in 45s</p>
              </div>
          </div>
      )}

      {page === Page.DASHBOARD && <Dashboard />}
    </div>
  );
};

export default App;
