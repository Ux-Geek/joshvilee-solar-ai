/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { 
  Zap, 
  Mic, 
  Send, 
  Sun, 
  Battery, 
  ArrowRight, 
  CheckCircle2, 
  MessageSquare, 
  Layout,
  Sparkles,
  RefreshCcw,
  Volume2,
  ChevronRight,
  Info,
  MapPin,
  CreditCard,
  Bell,
  Settings,
  History,
  Heart,
  User,
  Home as HomeIcon,
  HelpCircle,
  TrendingDown,
  Phone,
  QrCode,
  Download,
  Share,
  ShoppingBag,
  LogOut,
  ChevronLeft,
  X,
  Star,
  Share2,
  Clock,
  Trash2,
  Edit,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { processSolarQuery } from './services/geminiService';
import { ChatMessage, OnboardingAnswers, AppStep, ProductSetup, Order, UserProfile, SavedAddress } from './types';

// New Mock Categories for discovery
const CATEGORY_TABS = ['For Home', 'For Business', 'Appliance Specific'];

// Mock Products for the recommendation
const MOCK_PRODUCTS: ProductSetup[] = [
  {
    id: 'p1',
    name: 'LightStart Setup',
    price: 850000,
    backupTime: '6-8 hrs',
    powers: ['Lights', 'Fan', 'TV', 'Laptop'],
    tier: 'Budget',
    inverterKva: 1.5,
    batteryCount: 1,
    panelCount: 2,
    description: 'Perfect for small apartments or shops. Reliable backup for essential devices without breaking the bank.',
    image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'p2',
    name: 'HomeFlow Package',
    price: 1850000,
    backupTime: '12-18 hrs',
    powers: ['Fridge', 'TV', 'Fans', 'Microwave'],
    tier: 'Smart',
    inverterKva: 3.5,
    batteryCount: 2,
    panelCount: 6,
    description: 'Our most popular setup. Designed to keep a modern home running through extended outages with smart lithium efficiency.',
    image: 'https://images.unsplash.com/photo-1548332903-ae355559bb49?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'p3',
    name: 'PowerMax Home',
    price: 4500000,
    backupTime: '24+ hrs',
    powers: ['AC', 'Freezer', 'Cooker', 'Full Home'],
    tier: 'Premium',
    inverterKva: 5,
    batteryCount: 4,
    panelCount: 12,
    description: 'Total independence. Power everything from ACs to heavy appliances indefinitely. The ultimate energy solution.',
    image: 'https://images.unsplash.com/photo-1580619305218-8423a7ef79b4?q=80&w=800&auto=format&fit=crop'
  }
];

export default function App() {
  const [step, setStep] = useState<AppStep>('splash');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [answers, setAnswers] = useState<OnboardingAnswers>({
    location: '',
    outageFrequency: '',
    loadPriority: [],
    monthlySpend: '',
    primaryGoal: ''
  });
  const [analysisText, setAnalysisText] = useState('Checking historical bills...');
  const [selectedProduct, setSelectedProduct] = useState<ProductSetup | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Reiss',
    email: 'reiss@example.com',
    phone: '08123456789',
    address: '123 Victoria Island, Lagos',
    onboardingCompleted: false,
    savingsToDate: 45000
  });
  const [orders, setOrders] = useState<Order[]>([
    {
      id: 'ORD-7721',
      productId: 'p2',
      productName: 'HomeFlow Package',
      status: 'Preparing',
      date: '24 Oct 2026',
      total: 1850000,
      qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=ORD-7721'
    }
  ]);
  const [savedSetups, setSavedSetups] = useState<ProductSetup[]>([]);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([
    {
      id: 'addr-1',
      label: 'Home',
      address: '123 Victoria Island, Lagos',
      isDefault: true
    },
    {
      id: 'addr-2',
      label: 'Office',
      address: '45 Marina Road, Lagos Island, Lagos',
      isDefault: false
    },
    {
      id: 'addr-3',
      label: 'Site 1',
      address: 'Plot 12, Lekki Phase 1, Lagos',
      isDefault: false
    }
  ]);
  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [formLabel, setFormLabel] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formIsDefault, setFormIsDefault] = useState(false);
  const [checkoutAddress, setCheckoutAddress] = useState('123 Victoria Island, Lagos');
  const [activeTab, setActiveTab] = useState('Home');

  const scrollRef = useRef<HTMLDivElement>(null);

  // Splash Screen Timer
  useEffect(() => {
    if (step === 'splash') {
      const timer = setTimeout(() => {
        if (userProfile.onboardingCompleted) {
          setStep('home');
        } else {
          setStep('hook');
        }
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [step]);

  // Scroll to bottom of chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Loading animation rotation
  useEffect(() => {
    if (step === 'analyzing') {
      const texts = [
        "Analyzing your location's grid status...",
        "Identifying savings opportunities...",
        "Calculating optimal battery capacity...",
        "Finalizing your smart power plan..."
      ];
      let i = 0;
      const interval = setInterval(() => {
        i = (i + 1) % texts.length;
        setAnalysisText(texts[i]);
      }, 1200);

      const timer = setTimeout(() => {
        setStep('chat');
        triggerInsight();
      }, 5000);

      return () => {
        clearInterval(interval);
        clearTimeout(timer);
      };
    }
  }, [step]);

  const triggerInsight = () => {
    const insightContent = `I reviewed your answers.
You appear to need reliable daily backup for your ${answers.location.toLowerCase()}.
Based on your current monthly spend of ${answers.monthlySpend}, there are smarter power options that could make a real difference for your budget.

I've prepared 3 Smart Match setups built for your specific usage. Would you like to see them?`;

    setMessages([
      {
        id: 'init',
        role: 'ai',
        content: insightContent,
        timestamp: new Date(),
        type: 'insight'
      }
    ]);
  };

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || inputValue;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      role: 'user',
      content: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI logic
    setTimeout(() => {
      setIsTyping(false);
      if (textToSend.toLowerCase().includes('option') || textToSend.toLowerCase().includes('yes')) {
        addAiMessage("I found 3 strong matches for your needs ⚡", 'recommendation');
      } else {
        addAiMessage("That makes sense. Solar is definitely the best move for those outage situations. I can show you exactly what fits your budget if you're ready?");
      }
    }, 1500);
  };

  const addAiMessage = (content: string, type: ChatMessage['type'] = 'text') => {
    setMessages(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      role: 'ai',
      content,
      timestamp: new Date(),
      type
    }]);
  };

  const toggleVoice = () => {
    setIsListening(true);
    setTimeout(() => {
      setIsListening(false);
      if (step === 'hook') {
        setStep('ques1');
      }
    }, 2000);
  };

  const selectAnswer = (field: keyof OnboardingAnswers, value: any, nextStep: AppStep) => {
    setAnswers(prev => ({ ...prev, [field]: value }));
    setStep(nextStep);
  };

  const toggleLoadPriority = (val: string) => {
    setAnswers(prev => {
      const exists = prev.loadPriority.includes(val);
      if (exists) return { ...prev, loadPriority: prev.loadPriority.filter(v => v !== val) };
      return { ...prev, loadPriority: [...prev.loadPriority, val] };
    });
  };

  const handleSetDefaultAddress = (id: string) => {
    setSavedAddresses(prev => prev.map(addr => {
      const isTarget = addr.id === id;
      if (isTarget) {
        setUserProfile(prevUser => ({ ...prevUser, address: addr.address }));
        setCheckoutAddress(addr.address);
      }
      return {
        ...addr,
        isDefault: isTarget
      };
    }));
  };

  const handleDeleteAddress = (id: string) => {
    setSavedAddresses(prev => {
      const target = prev.find(a => a.id === id);
      const filtered = prev.filter(a => a.id !== id);
      if (target?.isDefault && filtered.length > 0) {
        filtered[0].isDefault = true;
        setUserProfile(prevUser => ({ ...prevUser, address: filtered[0].address }));
        setCheckoutAddress(filtered[0].address);
      }
      return filtered;
    });
  };

  const handleSaveAddress = () => {
    if (!formLabel.trim() || !formAddress.trim()) return;

    if (editingAddressId) {
      setSavedAddresses(prev => {
        const updated = prev.map(addr => {
          if (addr.id === editingAddressId) {
            return {
              ...addr,
              label: formLabel.trim(),
              address: formAddress.trim(),
              isDefault: formIsDefault
            };
          }
          return formIsDefault ? { ...addr, isDefault: false } : addr;
        });

        if (formIsDefault) {
          setUserProfile(prevUser => ({ ...prevUser, address: formAddress.trim() }));
          setCheckoutAddress(formAddress.trim());
        } else {
          const oldDefault = prev.find(a => a.id === editingAddressId)?.isDefault;
          if (oldDefault && !formIsDefault) {
             const firstCandidate = updated.find(a => a.id !== editingAddressId);
             if (firstCandidate) {
                firstCandidate.isDefault = true;
                setUserProfile(prevUser => ({ ...prevUser, address: firstCandidate.address }));
                setCheckoutAddress(firstCandidate.address);
             }
          }
        }
        return updated;
      });
    } else {
      const newId = `addr-${Date.now()}`;
      const newAddressObj: SavedAddress = {
        id: newId,
        label: formLabel.trim(),
        address: formAddress.trim(),
        isDefault: formIsDefault || savedAddresses.length === 0
      };

      setSavedAddresses(prev => {
        const list = (formIsDefault || prev.length === 0)
          ? prev.map(a => ({ ...a, isDefault: false }))
          : prev;
        return [...list, newAddressObj];
      });

      if (formIsDefault || savedAddresses.length === 0) {
        setUserProfile(prev => ({ ...prev, address: formAddress.trim() }));
        setCheckoutAddress(formAddress.trim());
      }
    }

    setFormLabel('');
    setFormAddress('');
    setFormIsDefault(false);
    setAddressFormOpen(false);
    setEditingAddressId(null);
  };

  return (
    <div className="mobile-container overflow-hidden">
      <AnimatePresence mode="wait">
        
        {/* Hook Screen */}
        {step === 'hook' && (
          <motion.div 
            key="hook"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex-1 flex flex-col pt-24 px-8"
          >
            <div className="flex-1">
              <div className="inline-block bg-yellow-100 text-yellow-800 text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-widest mb-6">
                Avoid NEPA Stress ⚡
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-brand-navy leading-tight mb-6">
                You May Be <br /> Overpaying <br /> <span className="text-brand-green italic">for Electricity</span>
              </h1>
              <p className="text-slate-500 font-medium text-lg leading-relaxed mb-12">
                Find out how much you can save in under 60 seconds.
              </p>
            </div>
            
            <div className="space-y-4 pb-12">
              <button 
                onClick={() => {
                  setStep('ques1');
                  setUserProfile(prev => ({ ...prev, onboardingCompleted: true }));
                }}
                className="btn-primary-mobile group"
              >
                Start Smart Check
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <div className="flex items-center gap-4 py-2 opacity-60">
                 <div className="h-[1px] flex-1 bg-slate-300"></div>
                 <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">or use voice</span>
                 <div className="h-[1px] flex-1 bg-slate-300"></div>
              </div>
              <button 
                onClick={toggleVoice}
                className="btn-ghost-mobile border-2 border-brand-navy text-brand-navy"
              >
                {isListening ? 'Listening...' : '🎤 Try With Voice'}
              </button>
            </div>
          </motion.div>
        )}

        {/* Q1: Location */}
        {step === 'ques1' && (
          <motion.div key="ques1" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="flex-1 flex flex-col p-8 pt-20">
             <div className="mb-12">
                <div className="flex gap-1 mb-4">
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                  <div className="h-1 flex-1 bg-slate-100 rounded-full"></div>
                  <div className="h-1 flex-1 bg-slate-100 rounded-full"></div>
                  <div className="h-1 flex-1 bg-slate-100 rounded-full"></div>
                  <div className="h-1 flex-1 bg-slate-100 rounded-full"></div>
                </div>
                <h2 className="text-2xl font-black text-brand-navy">Where do you need power most?</h2>
             </div>
             <div className="grid gap-4">
                {[
                  { label: 'Home', icon: '🏠' },
                  { label: 'Shop', icon: '🏪' },
                  { label: 'Office', icon: '🏢' },
                  { label: 'Other', icon: '📍' }
                ].map(opt => (
                  <button 
                    key={opt.label}
                    onClick={() => selectAnswer('location', opt.label, 'ques2')}
                    className="flex items-center gap-4 p-6 bg-white rounded-3xl border border-slate-100 shadow-sm active:scale-95 transition-all"
                  >
                    <span className="text-2xl">{opt.icon}</span>
                    <span className="font-bold text-lg text-brand-navy">{opt.label}</span>
                  </button>
                ))}
             </div>
          </motion.div>
        )}

        {/* Q2: Outage Frequency */}
        {step === 'ques2' && (
          <motion.div key="ques2" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="flex-1 flex flex-col p-8 pt-20">
             <div className="mb-12">
                <div className="flex gap-1 mb-4">
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                  <div className="h-1 flex-1 bg-slate-100 rounded-full"></div>
                  <div className="h-1 flex-1 bg-slate-100 rounded-full"></div>
                  <div className="h-1 flex-1 bg-slate-100 rounded-full"></div>
                </div>
                <h2 className="text-2xl font-black text-brand-navy">How often does light go out?</h2>
             </div>
             <div className="grid gap-3">
                {['Rarely', 'Sometimes', 'Often', 'Every day'].map(opt => (
                  <button 
                    key={opt}
                    onClick={() => selectAnswer('outageFrequency', opt, 'ques3')}
                    className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm text-left font-bold text-lg text-brand-navy active:scale-95 transition-all"
                  >
                    {opt}
                  </button>
                ))}
             </div>
          </motion.div>
        )}

        {/* Q3: Load Priority */}
        {step === 'ques3' && (
          <motion.div key="ques3" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="flex-1 flex flex-col p-8 pt-20">
             <div className="mb-12">
                <div className="flex gap-1 mb-4">
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                  <div className="h-1 flex-1 bg-slate-100 rounded-full"></div>
                  <div className="h-1 flex-1 bg-slate-100 rounded-full"></div>
                </div>
                <h2 className="text-2xl font-black text-brand-navy">What do you power most?</h2>
                <p className="text-slate-400 font-medium text-sm mt-1">Tap all that apply</p>
             </div>
             <div className="grid grid-cols-2 gap-3 mb-8">
                {[
                  { label: 'Lights', icon: '💡' },
                  { label: 'TV', icon: '📺' },
                  { label: 'Fan', icon: '🌬️' },
                  { label: 'Freezer', icon: '❄️' },
                  { label: 'AC', icon: '🌀' },
                  { label: 'Equipment', icon: '⚙️' }
                ].map(opt => {
                  const isActive = answers.loadPriority.includes(opt.label);
                  return (
                    <button 
                      key={opt.label}
                      onClick={() => toggleLoadPriority(opt.label)}
                      className={`flex flex-col items-center gap-2 p-6 rounded-3xl border transition-all ${isActive ? 'bg-brand-green border-brand-green text-white shadow-xl shadow-green-500/20' : 'bg-white border-slate-100 text-brand-navy shadow-sm'}`}
                    >
                      <span className="text-2xl">{opt.icon}</span>
                      <span className="font-bold text-xs uppercase tracking-widest">{opt.label}</span>
                    </button>
                  );
                })}
             </div>
             <button 
                disabled={answers.loadPriority.length === 0}
                onClick={() => setStep('ques4')}
                className="btn-primary-mobile mt-auto"
             >
               Continue
             </button>
          </motion.div>
        )}

        {/* Splash Screen */}
        {step === 'splash' && (
          <motion.div 
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center bg-brand-navy"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="w-20 h-20 bg-brand-green rounded-[2rem] flex items-center justify-center shadow-2xl shadow-brand-green/30"
            >
              <Zap className="w-10 h-10 text-white fill-current" />
            </motion.div>
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="mt-8 text-center"
            >
              <h2 className="text-2xl font-black text-white tracking-tighter">SunSmart</h2>
              <p className="text-brand-green/60 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Nigeria Energy</p>
            </motion.div>
            <div className="absolute bottom-12">
               <div className="w-1 h-1 bg-brand-green rounded-full animate-bounce"></div>
            </div>
          </motion.div>
        )}

        {/* Home Screen (Return User) */}
        {step === 'home' && (
          <motion.div 
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex flex-col pb-24"
          >
            <header className="px-6 pt-12 pb-6 flex justify-between items-center bg-white sticky top-0 z-40">
               <div>
                  <h1 className="text-xl font-black text-brand-navy">Good evening, {userProfile.name} ⚡</h1>
                  <p className="text-xs font-bold text-slate-400">Your savings: ₦{userProfile.savingsToDate.toLocaleString()}</p>
               </div>
               <button onClick={() => setStep('notifications')} className="relative w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center">
                  <Bell className="w-5 h-5 text-brand-navy" />
                  <div className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></div>
               </button>
            </header>

            <div className="flex-1 overflow-y-auto no-scrollbar px-6 space-y-8 pb-12">
               {/* Activity Cards */}
               <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setStep('savings')}
                    className="p-5 bg-brand-green/10 rounded-3xl text-left space-y-3"
                  >
                     <div className="w-8 h-8 bg-brand-green rounded-xl flex items-center justify-center text-white">
                        <TrendingDown className="w-4 h-4" />
                     </div>
                     <div>
                        <p className="text-[10px] font-black text-brand-green uppercase tracking-widest">Savings Flow</p>
                        <p className="text-lg font-black text-brand-navyTracking-tight">₦45k Total</p>
                     </div>
                  </button>
                  <button 
                    onClick={() => setStep('orders')}
                    className="p-5 bg-brand-navy/5 rounded-3xl text-left space-y-3"
                  >
                     <div className="w-8 h-8 bg-brand-navy rounded-xl flex items-center justify-center text-white">
                        <ShoppingBag className="w-4 h-4" />
                     </div>
                     <div>
                        <p className="text-[10px] font-black text-brand-navy uppercase tracking-widest">My Orders</p>
                        <p className="text-lg font-black text-brand-navy tracking-tight">1 Active</p>
                     </div>
                  </button>
               </div>

               {/* Continue Assessment (The conversion recoverer) */}
               <motion.div 
                 whileTap={{ scale: 0.98 }}
                 onClick={() => setStep('chat')}
                 className="p-6 bg-brand-navy rounded-3xl text-white relative overflow-hidden group"
               >
                  <div className="relative z-10 flex items-center justify-between">
                     <div className="max-w-[70%]">
                        <p className="text-[10px] font-black text-brand-green uppercase tracking-widest mb-1">Pick up where you left</p>
                        <h3 className="text-xl font-black mb-2">Continue Your Assessment</h3>
                        <p className="text-xs text-white/60 font-medium">Your solar matches are still waiting for you ⚡</p>
                        <button className="mt-4 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand-green">
                           Open Assessment <ArrowRight className="w-3 h-3" />
                        </button>
                     </div>
                     <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform">
                        <MessageSquare className="w-8 h-8 text-white" />
                     </div>
                  </div>
                  <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                     <Zap className="w-32 h-32" />
                  </div>
               </motion.div>

               {/* Discovery Catalog Tabs */}
               <div className="space-y-6">
                  <div className="flex items-center justify-between">
                     <h2 className="text-lg font-black text-brand-navy">Power Solutions</h2>
                     <button className="text-[10px] font-black text-slate-400 uppercase border-b border-slate-200">View All</button>
                  </div>
                  
                  <div className="flex gap-2 overflow-x-auto no-scrollbar py-2">
                     {CATEGORY_TABS.map(tab => (
                       <button 
                         key={tab}
                         onClick={() => setActiveTab(tab)}
                         className={`px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] whitespace-nowrap transition-all ${activeTab === tab ? 'bg-brand-navy text-white shadow-lg' : 'bg-slate-50 text-slate-400'}`}
                       >
                         {tab}
                       </button>
                     ))}
                  </div>

                  <div className="grid gap-6">
                     {MOCK_PRODUCTS.slice(0, 2).map(product => (
                       <div 
                         key={product.id}
                         onClick={() => { setSelectedProduct(product); setStep('detail'); }}
                         className="flex gap-4 p-4 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all active:scale-[0.98]"
                       >
                          <div className="w-24 h-24 bg-slate-100 rounded-2xl overflow-hidden flex-shrink-0">
                             <img src={product.image} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 py-1">
                             <p className="text-[8px] font-black text-brand-green uppercase tracking-widest mb-1">{product.tier} Tier</p>
                             <h4 className="font-black text-brand-navy mb-1">{product.name}</h4>
                             <p className="text-xs text-slate-400 font-medium line-clamp-2 leading-relaxed mb-1">{product.description}</p>
                             <p className="font-black text-brand-navy">₦{(product.price/1000).toLocaleString()}k</p>
                          </div>
                       </div>
                     ))}
                  </div>
               </div>
            </div>
          </motion.div>
        )}

        {/* Profile Screen */}
        {step === 'profile' && (
          <motion.div 
            key="profile"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 flex flex-col pb-24"
          >
            <header className="px-6 pt-12 pb-6 border-b border-slate-50 bg-white">
               <h1 className="text-2xl font-black text-brand-navy">My Account</h1>
            </header>
            
            <div className="flex-1 overflow-y-auto no-scrollbar">
               {/* User Info */}
               <div className="p-8 flex flex-col items-center border-b border-slate-50">
                  <div className="w-20 h-20 bg-brand-navy rounded-[2.5rem] flex items-center justify-center text-white text-3xl font-black mb-4">
                     {userProfile.name[0]}
                  </div>
                  <h3 className="text-xl font-black text-brand-navy">{userProfile.name} ⚡</h3>
                  <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Lagos, Nigeria</p>
               </div>

               {/* Profile Links */}
               <div className="p-6 space-y-8">
                  <div className="space-y-4">
                     <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Activities</h4>
                     <div className="space-y-2">
                        {[
                           { icon: ShoppingBag, label: 'My Orders', target: 'orders', color: 'text-blue-500' },
                           { icon: Heart, label: 'Saved Setups', target: 'saved', color: 'text-rose-500' },
                           { icon: MapPin, label: 'Saved Addresses', target: 'addresses', color: 'text-amber-600' },
                           { icon: History, label: 'Past Assessments', target: 'analytics', color: 'text-amber-500' },
                           { icon: TrendingDown, label: 'Savings Dashboard', target: 'savings', color: 'text-brand-green' }
                        ].map((link, idx) => (
                           <button 
                             key={idx}
                             onClick={() => setStep(link.target as any)}
                             className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-2xl active:bg-slate-100 transition-colors"
                           >
                              <div className="flex items-center gap-4">
                                 <link.icon className={`w-5 h-5 ${link.color}`} />
                                 <span className="font-black text-brand-navy text-sm uppercase tracking-widest">{link.label}</span>
                              </div>
                              <ChevronRight className="w-4 h-4 text-slate-300" />
                           </button>
                        ))}
                     </div>
                  </div>

                  <div className="space-y-4">
                     <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Support & Info</h4>
                     <div className="space-y-2">
                        {[
                           { icon: MessageSquare, label: 'Contact Support', target: 'support', color: 'text-emerald-500' },
                           { icon: User, label: 'Referral Program', target: 'referral', color: 'text-purple-500' },
                           { icon: Settings, label: 'App Settings', target: 'settings', color: 'text-slate-500' }
                        ].map((link, idx) => (
                           <button 
                             key={idx}
                             onClick={() => setStep(link.target as any)}
                             className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-2xl active:bg-slate-100 transition-colors"
                           >
                              <div className="flex items-center gap-4">
                                 <link.icon className={`w-5 h-5 ${link.color}`} />
                                 <span className="font-black text-brand-navy text-sm uppercase tracking-widest">{link.label}</span>
                              </div>
                              <ChevronRight className="w-4 h-4 text-slate-300" />
                           </button>
                        ))}
                     </div>
                  </div>

                  <button className="w-full p-4 flex items-center gap-4 text-rose-500 font-black text-sm uppercase tracking-widest">
                     <LogOut className="w-5 h-5" />
                     Logout Account
                  </button>
               </div>
            </div>
          </motion.div>
        )}

        {/* Orders List Screen */}
        {step === 'orders' && (
          <motion.div 
            key="orders"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 flex flex-col pb-24"
          >
            <header className="px-6 pt-12 pb-6 border-b border-slate-50 bg-white flex items-center gap-4">
               <button onClick={() => setStep('profile')} className="p-2 -ml-2 text-brand-navy hover:bg-slate-50 rounded-xl">
                  <ChevronLeft className="w-6 h-6" />
               </button>
               <h1 className="text-2xl font-black text-brand-navy">Order Tracking</h1>
            </header>

            <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6">
               {orders.length === 0 ? (
                 <div className="flex-1 flex flex-col items-center justify-center pt-24 text-center opacity-40">
                    <ShoppingBag className="w-16 h-16 mb-4" />
                    <p className="font-black text-brand-navy uppercase tracking-widest">No active orders</p>
                 </div>
               ) : (
                 orders.map(order => (
                   <div 
                     key={order.id}
                     className="p-6 bg-white border-2 border-slate-100 rounded-3xl space-y-6 shadow-xl shadow-slate-900/5"
                   >
                      <div className="flex justify-between items-start">
                         <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{order.id} • {order.date}</p>
                            <h3 className="text-lg font-black text-brand-navy">{order.productName}</h3>
                         </div>
                         <div className="px-3 py-1 bg-brand-green/10 text-brand-green text-[10px] font-black uppercase tracking-widest rounded-full">
                            {order.status}
                         </div>
                      </div>

                      {/* Progress Tracker UI */}
                      <div className="relative pt-8 pb-12">
                         <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-100 -translate-y-1/2"></div>
                         <div className="absolute top-1/2 left-0 w-1/4 h-1 bg-brand-green -translate-y-1/2"></div>
                         <div className="flex justify-between relative z-10 -top-1">
                            {['Confirmed', 'Preparing', 'Shipped', 'Delivered'].map((s, idx) => (
                              <div key={s} className="flex flex-col items-center gap-2">
                                 <div className={`w-3 h-3 rounded-full ${idx <= 1 ? 'bg-brand-green' : 'bg-slate-200'}`}></div>
                                 <span className={`text-[8px] font-black uppercase tracking-tighter ${idx <= 1 ? 'text-brand-green' : 'text-slate-300'}`}>{s}</span>
                              </div>
                            ))}
                         </div>
                      </div>

                      <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                         <div className="flex items-center gap-8">
                            <button className="flex flex-col items-center gap-1 group">
                               <div className="p-3 bg-slate-50 rounded-2xl text-brand-navy group-active:scale-95 transition-all">
                                  <QrCode className="w-5 h-5" />
                                </div>
                                <span className="text-[8px] font-black uppercase text-slate-400">QR Code</span>
                            </button>
                            <button className="flex flex-col items-center gap-1 group">
                               <div className="p-3 bg-slate-50 rounded-2xl text-brand-navy group-active:scale-95 transition-all">
                                  <Download className="w-5 h-5" />
                                </div>
                                <span className="text-[8px] font-black uppercase text-slate-400">Invoice</span>
                            </button>
                            <button className="flex flex-col items-center gap-1 group">
                               <div className="p-3 bg-slate-50 rounded-2xl text-brand-navy group-active:scale-95 transition-all">
                                  <Phone className="w-5 h-5" />
                                </div>
                                <span className="text-[8px] font-black uppercase text-slate-400">Support</span>
                            </button>
                         </div>
                         <div className="h-full border-l border-slate-50 pl-6 flex flex-col items-center justify-center group opacity-20 cursor-not-allowed">
                            <Share className="w-5 h-5 text-slate-400" />
                            <span className="text-[8px] font-black uppercase text-slate-400 mt-1">Share</span>
                         </div>
                      </div>

                      <div className="flex flex-col items-center pt-8">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Pickup Code</p>
                         <div className="p-4 bg-white border border-slate-100 rounded-3xl shadow-lg">
                            <img src={order.qrCode} alt="Pickup QR" className="w-32 h-32" />
                            <p className="mt-3 text-center text-sm font-black text-brand-navy font-mono">228-990</p>
                         </div>
                      </div>
                   </div>
                 ))
               )}
            </div>
          </motion.div>
        )}

        {/* Support Screen */}
        {step === 'support' && (
           <motion.div 
            key="support"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col bg-slate-50"
          >
             <header className="p-6 pt-12 flex items-center justify-between bg-white border-b border-slate-100">
                <button onClick={() => setStep('profile')} className="text-brand-navy"><ChevronLeft className="w-6 h-6"/></button>
                <h2 className="text-lg font-black text-brand-navy">Support Center</h2>
                <div className="w-6"></div>
             </header>

             <div className="p-6 space-y-6">
                <div className="p-8 bg-brand-navy rounded-3xl text-white text-center space-y-4 shadow-2xl shadow-brand-navy/20">
                   <div className="w-16 h-16 bg-brand-green rounded-2xl flex items-center justify-center mx-auto">
                      <Zap className="w-8 h-8 fill-current" />
                   </div>
                   <h3 className="text-xl font-black">Need a Solar Expert?</h3>
                   <p className="text-sm text-white/60 font-medium">Our team is active daily from 8am to 8pm.</p>
                   <div className="flex gap-3">
                      <button className="flex-1 bg-brand-green py-4 rounded-2xl text-white font-black uppercase tracking-widest text-[11px] shadow-lg shadow-green-500/20 active:scale-95 transition-all">Chat Now</button>
                      <button className="flex-1 bg-white/10 py-4 rounded-2xl text-white font-black uppercase tracking-widest text-[11px] active:scale-95 transition-all">Call Team</button>
                   </div>
                </div>

                <div className="grid gap-4">
                   <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Other Options</h4>
                   {[
                      { icon: MessageSquare, label: 'Official WhatsApp', sub: 'Instant responses', color: 'bg-green-500' },
                      { icon: HelpCircle, label: 'Frequently Asked', sub: 'Find answers fast', color: 'bg-blue-500' },
                      { icon: Phone, label: 'Request Call Back', sub: 'Expert consult', color: 'bg-slate-500' }
                   ].map((item, idx) => (
                      <button key={idx} className="w-full flex items-center justify-between p-5 bg-white border border-slate-100 rounded-3xl active:bg-slate-50 transition-colors">
                         <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 ${item.color} rounded-xl flex items-center justify-center text-white`}>
                               <item.icon className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                               <p className="font-black text-brand-navy text-sm uppercase tracking-widest">{item.label}</p>
                               <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{item.sub}</p>
                            </div>
                         </div>
                         <ChevronRight className="w-4 h-4 text-slate-300" />
                      </button>
                   ))}
                </div>
             </div>
          </motion.div>
        )}

        {/* Saved Setups Screen */}
        {step === 'saved' && (
          <motion.div 
            key="saved"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 flex flex-col pb-24"
          >
            <header className="px-6 pt-12 pb-6 border-b border-slate-50 bg-white flex items-center gap-4">
               <button onClick={() => setStep('profile')} className="p-2 -ml-2 text-brand-navy hover:bg-slate-50 rounded-xl">
                  <ChevronLeft className="w-6 h-6" />
               </button>
               <h1 className="text-2xl font-black text-brand-navy">Saved Power Plans</h1>
            </header>

            <div className="flex-1 overflow-y-auto no-scrollbar p-6">
               {savedSetups.length === 0 ? (
                 <div className="flex-1 flex flex-col items-center justify-center pt-24 text-center opacity-40">
                    <Heart className="w-16 h-16 mb-4 text-rose-500" />
                    <p className="font-black text-brand-navy uppercase tracking-widest">No plans saved yet</p>
                    <button onClick={() => setStep('chat')} className="mt-4 text-xs font-black text-brand-green uppercase tracking-widest border-b border-brand-green">Explore Matches</button>
                 </div>
               ) : (
                 <div className="grid gap-6">
                    {savedSetups.map(product => (
                       <div 
                         key={product.id}
                         onClick={() => { setSelectedProduct(product); setStep('detail'); }}
                         className="p-6 bg-white border-2 border-slate-50 rounded-3xl space-y-4"
                       >
                          <div className="flex justify-between items-start">
                             <h3 className="text-lg font-black text-brand-navy">{product.name}</h3>
                             <button 
                               onClick={(e) => { 
                                 e.stopPropagation(); 
                                 setSavedSetups(prev => prev.filter(p => p.id !== product.id)); 
                               }}
                               className="text-rose-500"
                             >
                                <Heart className="w-5 h-5 fill-current" />
                             </button>
                          </div>
                          <div className="flex gap-4">
                             <div className="w-20 h-20 bg-slate-100 rounded-2xl overflow-hidden">
                                <img src={product.image} className="w-full h-full object-cover" />
                             </div>
                             <div className="flex-1 justify-center flex flex-col">
                                <p className="text-xl font-black text-brand-navy">₦{(product.price/1000).toLocaleString()}k</p>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{product.backupTime} Backup</p>
                             </div>
                          </div>
                       </div>
                    ))}
                 </div>
               )}
            </div>
          </motion.div>
        )}

        {/* Saved Addresses Screen */}
        {step === 'addresses' && (
          <motion.div 
            key="addresses"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col pb-24 font-sans"
          >
            <header className="px-6 pt-12 pb-6 border-b border-slate-50 bg-white flex items-center justify-between sticky top-0 z-40">
               <div className="flex items-center gap-4">
                  <button onClick={() => { setStep('profile'); setAddressFormOpen(false); }} className="p-2 -ml-2 text-brand-navy hover:bg-slate-50 rounded-xl">
                     <ChevronLeft className="w-6 h-6" />
                  </button>
                  <h1 className="text-2xl font-black text-brand-navy">Saved Addresses</h1>
               </div>
               {!addressFormOpen && (
                 <button 
                   onClick={() => {
                     setEditingAddressId(null);
                     setFormLabel('');
                     setFormAddress('');
                     setFormIsDefault(false);
                     setAddressFormOpen(true);
                   }}
                   className="w-10 h-10 bg-brand-navy text-white rounded-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-md"
                 >
                    <Plus className="w-5 h-5" />
                 </button>
               )}
            </header>

            <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6">
               {addressFormOpen && (
                 <motion.div 
                   initial={{ opacity: 0, y: 15 }} 
                   animate={{ opacity: 1, y: 0 }}
                   className="bg-white border-2 border-slate-100 rounded-3xl p-6 space-y-5 shadow-xl shadow-slate-900/5 mb-6"
                 >
                    <div className="flex justify-between items-center pb-2 border-b border-slate-50">
                       <h3 className="font-extrabold text-brand-navy uppercase tracking-widest text-xs">
                          {editingAddressId ? 'Edit Delivery Location' : 'New Delivery Location'}
                       </h3>
                       <button 
                         onClick={() => setAddressFormOpen(false)}
                         className="text-slate-400 hover:text-slate-600 text-xs font-bold uppercase tracking-widest"
                       >
                          Cancel
                       </button>
                    </div>

                    <div className="space-y-4">
                       <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Address Label</label>
                          <input 
                            value={formLabel}
                            onChange={(e) => setFormLabel(e.target.value)}
                            placeholder="e.g. Home, Office, Warehouse"
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-brand-green/20 outline-none transition-all"
                          />
                          <div className="flex flex-wrap gap-2 pt-1">
                             {['Home', 'Office', 'Warehouse', 'Site A', 'Lekki Flat'].map(preset => (
                                <button 
                                  key={preset}
                                  type="button"
                                  onClick={() => setFormLabel(preset)}
                                  className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border ${formLabel === preset ? 'bg-brand-green border-brand-green text-white' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`}
                                >
                                   {preset}
                                </button>
                             ))}
                          </div>
                       </div>

                       <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Full Street Address</label>
                          <textarea 
                            value={formAddress}
                            onChange={(e) => setFormAddress(e.target.value)}
                            placeholder="House No, Street Name, Area, City, State"
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-brand-green/20 outline-none transition-all resize-none h-24"
                          />
                       </div>

                       <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                          <div className="space-y-0.5">
                             <p className="text-xs font-black text-brand-navy uppercase tracking-widest">Set as default</p>
                             <p className="text-[9px] text-slate-400 font-medium">Use primary address for checkout</p>
                          </div>
                          <input 
                            type="checkbox" 
                            checked={formIsDefault}
                            onChange={(e) => setFormIsDefault(e.target.checked)}
                            className="w-5 h-5 accent-brand-green cursor-pointer"
                          />
                       </div>
                    </div>

                    <button 
                      onClick={handleSaveAddress}
                      disabled={!formLabel.trim() || !formAddress.trim()}
                      className="w-full bg-brand-navy text-white text-xs font-black uppercase tracking-widest py-4 rounded-2xl active:scale-[0.98] transition-all disabled:opacity-30 disabled:pointer-events-none shadow-lg shadow-brand-navy/10"
                    >
                       {editingAddressId ? 'Save Changes' : 'Add Address'}
                    </button>
                 </motion.div>
               )}

               <div className="space-y-4">
                  {savedAddresses.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center opacity-40">
                       <MapPin className="w-16 h-16 mb-4 text-slate-300 animate-pulse" />
                       <p className="font-black text-brand-navy uppercase tracking-widest">No saved addresses</p>
                       <p className="text-xs text-slate-400 font-medium mt-1">Add details above for fast checkout delivery.</p>
                    </div>
                  ) : (
                    savedAddresses.map(addr => (
                      <div 
                        key={addr.id}
                        className={`p-6 bg-white border-2 rounded-3xl space-y-4 transition-all relative ${addr.isDefault ? 'border-brand-green/30 shadow-lg shadow-green-950/[0.04]' : 'border-slate-100 shadow-sm'}`}
                      >
                         <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2.5">
                               <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${addr.isDefault ? 'bg-brand-green/10 text-brand-green' : 'bg-slate-100 text-slate-400'}`}>
                                  <MapPin className="w-4 h-4" />
                               </div>
                               <div>
                                  <div className="flex items-center gap-2">
                                     <h3 className="font-black text-brand-navy uppercase tracking-widest text-sm">
                                        {addr.label}
                                     </h3>
                                     {addr.isDefault && (
                                        <span className="text-[8px] font-black uppercase tracking-widest text-brand-green bg-brand-green/10 px-2 py-0.5 rounded-full">Primary</span>
                                     )}
                                  </div>
                               </div>
                            </div>

                            <div className="flex items-center gap-1">
                               <button 
                                 type="button"
                                 onClick={() => {
                                   setEditingAddressId(addr.id);
                                   setFormLabel(addr.label);
                                   setFormAddress(addr.address);
                                   setFormIsDefault(addr.isDefault);
                                   setAddressFormOpen(true);
                                 }}
                                 className="p-2 text-slate-400 hover:text-brand-navy hover:bg-slate-50 rounded-lg transition-colors"
                                 title="Edit"
                               >
                                  <Edit className="w-4.5 h-4.5" />
                               </button>
                               <button 
                                 type="button"
                                 onClick={() => handleDeleteAddress(addr.id)}
                                 className="p-2 text-slate-400 hover:text-rose-500 hover:bg-slate-50 rounded-lg transition-colors"
                                 title="Delete"
                               >
                                  <Trash2 className="w-4.5 h-4.5" />
                               </button>
                            </div>
                         </div>

                         <p className="text-xs text-slate-500 font-bold leading-relaxed pr-6">{addr.address}</p>

                         {!addr.isDefault && (
                            <button 
                              type="button"
                              onClick={() => handleSetDefaultAddress(addr.id)}
                              className="text-[9px] font-black text-brand-green uppercase tracking-widest border border-brand-green/20 px-3 py-1.5 rounded-xl hover:bg-brand-green/5 active:scale-95 transition-all"
                            >
                               Set as Default Address
                            </button>
                         )}
                      </div>
                    ))
                  )}
               </div>
            </div>
          </motion.div>
        )}

        {/* Savings Tracker Screen */}
        {step === 'savings' && (
           <motion.div 
            key="savings"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 flex flex-col pt-12 pb-24"
          >
             <header className="px-6 pb-6 flex items-center gap-4">
                <button onClick={() => setStep('home')} className="p-2 -ml-2 text-brand-navy hover:bg-slate-50 rounded-xl">
                   <ChevronLeft className="w-6 h-6" />
                </button>
                <h1 className="text-xl font-black text-brand-navy">Power Savings</h1>
             </header>

             <div className="px-6 space-y-8 overflow-y-auto no-scrollbar">
                <div className="p-8 bg-brand-green rounded-[3rem] text-white text-center shadow-2xl shadow-green-500/30">
                   <p className="text-[10px] font-black uppercase tracking-widest text-white/60 mb-2">Total Savings to Date</p>
                   <h2 className="text-4xl font-black tracking-tighter mb-1">₦{userProfile.savingsToDate.toLocaleString()}</h2>
                   <p className="text-xs font-bold text-white/50">Compared to monthly generator use</p>
                </div>

                <div className="space-y-4">
                   <h3 className="font-black text-brand-navy uppercase tracking-widest text-xs ml-1">Monthly Trend</h3>
                   <div className="p-6 bg-slate-50 rounded-3xl space-y-6">
                      <div className="flex items-end justify-between h-32 px-4">
                         {[35, 65, 45, 85, 55, 95].map((h, i) => (
                           <div key={i} className="flex flex-col items-center gap-2 flex-1">
                              <motion.div 
                                initial={{ height: 0 }} 
                                animate={{ height: `${h}%` }}
                                transition={{ delay: i * 0.1, duration: 1 }}
                                className={`w-3 rounded-full ${i === 5 ? 'bg-brand-green shadow-[0_0_15px_rgba(22,163,74,0.5)]' : 'bg-brand-navy/10'}`}
                              />
                              <span className="text-[8px] font-black text-slate-400">M{i+1}</span>
                           </div>
                         ))}
                      </div>
                      <div className="pt-6 border-t border-slate-200 grid grid-cols-2 gap-8 text-center">
                         <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Grid Use</p>
                            <p className="text-lg font-black text-brand-navy">-82%</p>
                         </div>
                         <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Fuel Spend</p>
                            <p className="text-lg font-black text-brand-green">-100%</p>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="p-6 bg-brand-navy rounded-3xl text-white flex items-center justify-between">
                   <div className="space-y-1">
                      <h4 className="text-sm font-black uppercase tracking-widest">Share Your Report</h4>
                      <p className="text-[10px] text-white/50 font-medium">Show your friends how much you saved.</p>
                   </div>
                   <button className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center active:scale-95 transition-all">
                      <Share2 className="w-5 h-5 text-brand-green" />
                   </button>
                </div>
             </div>
          </motion.div>
        )}

        {/* Q4: Spend */}
        {step === 'ques4' && (
          <motion.div key="ques4" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="flex-1 flex flex-col p-8 pt-20">
             <div className="mb-12">
                <div className="flex gap-1 mb-4">
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                  <div className="h-1 flex-1 bg-slate-100 rounded-full"></div>
                </div>
                <h2 className="text-2xl font-black text-brand-navy">Monthly Light Bill / Fuel Spend?</h2>
             </div>
             <div className="grid gap-3">
                {['Under ₦10k', '₦10k–₦25k', '₦25k–₦50k', '₦50k+'].map(opt => (
                  <button 
                    key={opt}
                    onClick={() => selectAnswer('monthlySpend', opt, 'ques5')}
                    className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm text-left font-bold text-lg text-brand-navy active:scale-95 transition-all"
                  >
                    {opt}
                  </button>
                ))}
             </div>
          </motion.div>
        )}

        {/* Q5: Goal */}
        {step === 'ques5' && (
          <motion.div key="ques5" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="flex-1 flex flex-col p-8 pt-20">
             <div className="mb-12">
                <div className="flex gap-1 mb-4">
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                  <div className="h-1 flex-1 bg-brand-green rounded-full"></div>
                </div>
                <h2 className="text-2xl font-black text-brand-navy">What matters most to you?</h2>
             </div>
             <div className="grid gap-3">
                {['Lower bills', 'Constant power', 'Replace generator', 'Business uptime'].map(opt => (
                  <button 
                    key={opt}
                    onClick={() => selectAnswer('primaryGoal', opt, 'analyzing')}
                    className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm text-left font-bold text-lg text-brand-navy active:scale-95 transition-all"
                  >
                    {opt}
                  </button>
                ))}
             </div>
          </motion.div>
        )}

        {/* Analyzing */}
        {step === 'analyzing' && (
          <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col items-center justify-center p-12">
             <div className="w-full max-w-[240px] h-3 bg-slate-100 rounded-full overflow-hidden mb-12">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 5, ease: 'linear' }}
                  className="h-full bg-brand-green shadow-[0_0_20px_rgba(22,163,74,0.3)]"
                />
             </div>
             <p className="text-xl font-black text-brand-navy mb-3 animate-pulse text-center">{analysisText}</p>
             <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Generating your solar match...</p>
          </motion.div>
        )}

        {/* Chat Interface */}
        {step === 'chat' && (
          <motion.div 
            key="chat"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 h-full flex flex-col relative min-h-0"
          >
             <header className="p-6 pt-12 flex items-center justify-between border-b border-slate-50 bg-white sticky top-0 z-30">
               <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-brand-green rounded-2xl flex items-center justify-center text-white">
                   <Zap className="w-5 h-5 fill-current" />
                 </div>
                 <div>
                   <h1 className="font-extrabold text-brand-navy">Solar Consultant</h1>
                   <div className="flex items-center gap-1.5">
                     <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Insight</span>
                   </div>
                 </div>
               </div>
               <button onClick={() => setStep('hook')} className="text-slate-400 hover:text-brand-navy"><RefreshCcw className="w-5 h-5"/></button>
             </header>

             <div ref={scrollRef} className="flex-1 p-6 space-y-6 overflow-y-auto pb-48 min-h-0 scroll-smooth">
                {messages.map(m => (
                  <div key={m.id} className="space-y-4">
                    <div className={m.role === 'user' ? 'chat-bubble-user-artistic' : 'chat-bubble-ai-artistic'}>
                      {m.content}
                    </div>

                    {/* Product Cards Reveal */}
                    {m.type === 'recommendation' && (
                      <div className="space-y-4 pt-2">
                        {MOCK_PRODUCTS.map(product => (
                          <motion.div 
                            key={product.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white border-2 border-slate-100 rounded-3xl p-6 shadow-xl shadow-slate-900/5 relative overflow-hidden"
                          >
                             <div className="flex justify-between items-start mb-6">
                                <div>
                                   <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md mb-2 inline-block ${product.tier === 'Smart' ? 'bg-green-100 text-brand-green' : 'bg-slate-100 text-slate-500'}`}>
                                     {product.tier} MATCH
                                   </span>
                                   <h4 className="text-xl font-black text-brand-navy">{product.name}</h4>
                                </div>
                                <div className="text-right">
                                   <p className="text-2xl font-black text-brand-navy">₦{(product.price / 1000).toFixed(0)}k</p>
                                   <p className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Est. Cost</p>
                                </div>
                             </div>

                             <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="bg-slate-50 p-3 rounded-2xl">
                                   <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Backup</p>
                                   <p className="font-bold text-brand-navy">{product.backupTime}</p>
                                </div>
                                <div className="bg-slate-50 p-3 rounded-2xl">
                                   <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Capacity</p>
                                   <p className="font-bold text-brand-navy">{product.inverterKva} KVA</p>
                                </div>
                             </div>

                             <div className="mb-6">
                               <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Powers Efficiently:</p>
                               <div className="flex flex-wrap gap-1.5">
                                 {product.powers.map(p => (
                                   <span key={p} className="text-[9px] font-black text-slate-500 bg-white border border-slate-100 px-2 py-1 rounded-full uppercase">{p}</span>
                                 ))}
                               </div>
                             </div>

                             <button 
                               onClick={() => {
                                 setSelectedProduct(product);
                                 setStep('detail');
                               }}
                               className="w-full bg-brand-navy text-white font-bold py-4 rounded-2xl shadow-lg shadow-brand-navy/10 hover:bg-black transition-all"
                             >
                               Select This Setup
                             </button>
                             
                             <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                                <Sun className="w-24 h-24 rotate-12" />
                             </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div className="chat-bubble-ai-artistic flex gap-1 items-center py-4">
                    <div className="w-1.5 h-1.5 bg-slate-200 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-1.5 h-1.5 bg-slate-200 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-1.5 h-1.5 bg-slate-200 rounded-full animate-bounce"></div>
                  </div>
                )}
             </div>

             <div className="p-6 bg-white border-t border-slate-50 space-y-4 absolute bottom-0 w-full z-40">
                {/* Contextual Actions */}
                {messages.length === 1 && !isTyping && (
                   <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                      {['Show My Options', 'Cheaper Setup', 'Stronger Setup', 'Ask Question'].map(btn => (
                        <button 
                          key={btn}
                          onClick={() => handleSend(btn)}
                          className="flex-shrink-0 bg-white border-2 border-slate-100 px-4 py-2 rounded-2xl text-[11px] font-black text-slate-500 uppercase tracking-widest hover:border-brand-green hover:text-brand-green transition-all"
                        >
                          {btn}
                        </button>
                      ))}
                   </div>
                )}

                <div className="flex items-center gap-2">
                   <div className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl flex items-center px-4 focus-within:ring-2 focus-within:ring-brand-green/20 focus-within:bg-white transition-all">
                      <input 
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Type to ask anything..."
                        className="flex-1 bg-transparent py-4 text-sm font-medium focus:outline-none"
                      />
                      <button onClick={toggleVoice} className="text-slate-400 hover:text-brand-navy p-1">
                        <Mic className={`w-5 h-5 ${isListening ? 'text-red-500 animate-pulse' : ''}`}/>
                      </button>
                   </div>
                   <button 
                    onClick={() => handleSend()}
                    disabled={!inputValue.trim()}
                    className="bg-brand-green text-white p-4 rounded-2xl shadow-xl shadow-green-500/20 disabled:opacity-20 active:scale-95 transition-all"
                   >
                     <Send className="w-5 h-5" />
                   </button>
                </div>
             </div>
          </motion.div>
        )}

        {/* Product Detail Page (E-commerce Style) */}
        {step === 'detail' && selectedProduct && (
          <motion.div 
            key="detail"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 overflow-y-auto min-h-0 bg-white"
          >
             {/* Header Overlay */}
             <div className="fixed top-0 left-0 right-0 p-6 flex justify-between items-center z-50 mix-blend-difference">
                <button 
                  onClick={() => setStep('chat')}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white bg-black/20 backdrop-blur-md"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="flex gap-4">
                  <button className="w-10 h-10 rounded-full flex items-center justify-center text-white bg-black/20 backdrop-blur-md">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
             </div>

             {/* Main Image Stage */}
             <div className="relative h-[65vh] w-full bg-slate-100 flex items-center justify-center overflow-hidden">
                <motion.img 
                  initial={{ scale: 1.1 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.5 }}
                  src={selectedProduct.image} 
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent pointer-events-none"></div>
                
                {/* Product Meta Badge */}
                <div className="absolute bottom-12 left-8">
                   <div className="flex items-center gap-2 mb-2">
                     <div className="flex text-yellow-400">
                        {[1,2,3,4,5].map(s => <Star key={s} className="w-3 h-3 fill-current" />)}
                     </div>
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">4.9 (12 reviews)</span>
                   </div>
                   <h2 className="text-4xl font-black text-brand-navy tracking-tighter">{selectedProduct.name}</h2>
                </div>
             </div>

             {/* Content Partition */}
             <div className="px-8 pb-32 -mt-8 relative z-10">
                <div className="flex justify-between items-baseline mb-8">
                   <p className="text-3xl font-black text-brand-navy">₦{(selectedProduct.price / 1000).toFixed(0)}k</p>
                   <span className="text-xs font-black text-slate-400 uppercase tracking-widest">In Stock, Ships in 24h</span>
                </div>

                <div className="space-y-8">
                   <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">The Insight</h4>
                      <p className="text-slate-600 font-medium leading-relaxed">
                        {selectedProduct.description}
                      </p>
                   </div>

                   {/* Why this setup? Built trust */}
                   <div className="p-6 bg-brand-green/5 border border-brand-green/10 rounded-3xl space-y-4">
                      <h4 className="text-[10px] font-black text-brand-green uppercase tracking-widest flex items-center gap-2">
                        <Sparkles className="w-3 h-3" /> Why we recommend this
                      </h4>
                      <ul className="space-y-3">
                         <li className="flex items-start gap-3 text-xs font-bold text-brand-navy">
                            <div className="w-1.5 h-1.5 bg-brand-green rounded-full mt-1.5 flex-shrink-0"></div>
                            Matches your freezer + TV power needs perfectly.
                         </li>
                         <li className="flex items-start gap-3 text-xs font-bold text-brand-navy">
                            <div className="w-1.5 h-1.5 bg-brand-green rounded-full mt-1.5 flex-shrink-0"></div>
                            Optimized for daily outages in your area.
                         </li>
                         <li className="flex items-start gap-3 text-xs font-bold text-brand-navy">
                            <div className="w-1.5 h-1.5 bg-brand-green rounded-full mt-1.5 flex-shrink-0"></div>
                            Pays for itself in 18 months of fuel savings.
                         </li>
                      </ul>
                   </div>

                   {/* Components Grid (Like Rains Color Selection) */}
                   <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Setup Configuration</h4>
                      <div className="grid grid-cols-3 gap-3">
                         <div className="flex flex-col gap-2 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <Zap className="w-5 h-5 text-brand-green" />
                            <div className="space-y-0.5">
                               <p className="text-[8px] font-bold text-slate-400 uppercase">Inverter</p>
                               <p className="text-xs font-black text-brand-navy">{selectedProduct.inverterKva} KVA</p>
                            </div>
                         </div>
                         <div className="flex flex-col gap-2 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <Battery className="w-5 h-5 text-brand-green" />
                            <div className="space-y-0.5">
                               <p className="text-[8px] font-bold text-slate-400 uppercase">Batteries</p>
                               <p className="text-xs font-black text-brand-navy">{selectedProduct.batteryCount} Units</p>
                            </div>
                         </div>
                         <div className="flex flex-col gap-2 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <Sun className="w-5 h-5 text-brand-green" />
                            <div className="space-y-0.5">
                               <p className="text-[8px] font-bold text-slate-400 uppercase">Solar Panels</p>
                               <p className="text-xs font-black text-brand-navy">{selectedProduct.panelCount} Units</p>
                            </div>
                         </div>
                      </div>
                   </div>

                   <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Included Installations</h4>
                      <ul className="space-y-3">
                         {['Certified Technician Install', 'Smart Monitoring App', '2-Year Waranty', 'Circuit Protection'].map(inc => (
                           <li key={inc} className="flex items-center gap-3 text-xs font-bold text-brand-navy">
                              <CheckCircle2 className="w-4 h-4 text-brand-green" />
                              {inc}
                           </li>
                         ))}
                      </ul>
                   </div>
                </div>
             </div>

             {/* Sticky Footer Action */}
             <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/80 backdrop-blur-xl border-t border-slate-100 flex gap-4 z-50">
                <button className="w-14 h-14 bg-slate-50 border border-slate-100 flex items-center justify-center rounded-2xl text-brand-navy active:scale-95 transition-all">
                   <Clock className="w-6 h-6" />
                </button>
                <button 
                  onClick={() => setStep('checkout')}
                  className="flex-1 bg-brand-navy text-white text-sm font-black uppercase tracking-widest rounded-2xl shadow-2xl shadow-brand-navy/20 active:scale-95 transition-all"
                >
                  Configure My Order
                </button>
             </div>
          </motion.div>
        )}

        {/* Checkout Modal / Bottom Sheet */}
        {step === 'checkout' && selectedProduct && (
          <motion.div 
            key="checkout"
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="flex-1 flex flex-col bg-white"
          >
             <header className="p-6 pt-12 flex items-center justify-between border-b border-slate-50">
                <button onClick={() => setStep('chat')} className="w-10 h-10 flex items-center justify-center text-slate-400"><X className="w-6 h-6"/></button>
                <h2 className="text-xl font-extrabold text-brand-navy">Confirm Setup</h2>
                <div className="w-10"></div>
             </header>

             <div className="flex-1 overflow-y-auto p-8 space-y-8 pb-32 min-h-0">
                <div className="bg-slate-50 rounded-3xl p-6 flex justify-between items-center">
                   <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Your Selection</p>
                      <h3 className="font-extrabold text-brand-navy">{selectedProduct.name}</h3>
                   </div>
                   <div className="text-right">
                      <p className="text-xl font-black text-brand-green">₦{(selectedProduct.price / 1000).toFixed(0)}k</p>
                      <button onClick={() => setStep('chat')} className="text-[10px] font-black text-slate-400 uppercase border-b border-slate-200">Change</button>
                   </div>
                </div>

                <div className="space-y-6">
                   <h4 className="font-black text-brand-navy uppercase tracking-widest text-[10px]">Customer Details</h4>
                   <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                        <input className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-brand-green/20 outline-none transition-all" placeholder="Enter your name" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                        <input className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-brand-green/20 outline-none transition-all" placeholder="080XXXXXXXX" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center ml-1">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Delivery Address</label>
                          <button 
                            type="button"
                            onClick={() => setStep('addresses')}
                            className="text-[10px] font-bold text-brand-green uppercase tracking-widest border-b border-brand-green"
                          >
                            Manage Addresses
                          </button>
                        </div>
                        {savedAddresses.length > 0 && (
                          <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                            {savedAddresses.map(addr => {
                              const isActive = checkoutAddress === addr.address;
                              return (
                                <button
                                  key={addr.id}
                                  type="button"
                                  onClick={() => setCheckoutAddress(addr.address)}
                                  className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border whitespace-nowrap ${isActive ? 'bg-brand-green border-brand-green text-white' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`}
                                >
                                  📍 {addr.label}
                                </button>
                              );
                            })}
                          </div>
                        )}
                        <textarea 
                          value={checkoutAddress}
                          onChange={(e) => setCheckoutAddress(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-brand-green/20 outline-none transition-all resize-none h-24" 
                          placeholder="House no, Street, Area, City" 
                        />
                      </div>
                   </div>
                </div>

                <div className="p-6 bg-blue-50 rounded-3xl flex gap-4 items-start">
                   <Info className="w-5 h-5 text-blue-500 mt-0.5" />
                   <p className="text-xs font-bold text-blue-700 leading-relaxed">No upfront payment needed now. An expert will call you within 2 hours to confirm details before we ship.</p>
                </div>
             </div>

             <div className="p-6 bg-white border-t border-slate-50 sticky bottom-0">
                <button 
                  onClick={() => setStep('success')}
                  className="btn-primary-mobile shadow-2xl shadow-green-500/20"
                >
                  Secure Order
                </button>
             </div>
          </motion.div>
        )}

       {/* Success */}
        {step === 'success' && (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col items-center justify-center p-12 text-center"
          >
             <div className="w-24 h-24 bg-brand-green rounded-3xl flex items-center justify-center text-white mb-8 shadow-2xl shadow-green-500/30 rotate-12">
                <CheckCircle2 className="w-12 h-12" />
             </div>
             <h2 className="text-3xl font-black text-brand-navy mb-4">Order Confirmed!</h2>
             <p className="text-slate-500 font-medium mb-12">
               Your smart power setup is being prepared. View your tracking code and pickup QR in your orders list.
             </p>
             <button 
              onClick={() => {
                setStep('orders');
                setUserProfile(prev => ({ ...prev, onboardingCompleted: true }));
              }}
              className="btn-primary-mobile max-w-xs"
             >
               Track My Order
             </button>
          </motion.div>
        )}

      </AnimatePresence>

      {/* Global Bottom Navigation */}
      {['home', 'chat', 'profile', 'saved', 'orders', 'addresses'].includes(step) && (
        <div className="fixed bottom-0 left-0 right-0 h-20 bg-white border-t border-slate-100 flex justify-around items-center px-4 z-50">
           {[
              { icon: HomeIcon, label: 'Home', target: 'home' },
              { icon: MessageSquare, label: 'Expert', target: 'chat' },
              { icon: ShoppingBag, label: 'Orders', target: 'orders' },
              { icon: User, label: 'Profile', target: 'profile' }
           ].map((nav, idx) => {
              const isActive = step === nav.target;
              return (
                <button 
                  key={idx}
                  onClick={() => setStep(nav.target as any)}
                  className={`flex flex-col items-center gap-1 flex-1 py-1 transition-all ${isActive ? 'text-brand-green' : 'text-slate-300'}`}
                >
                   <nav.icon className={`w-5 h-5 ${isActive ? 'fill-current opacity-20 absolute' : ''}`} />
                   <nav.icon className="w-5 h-5 relative z-10" />
                   <span className="text-[9px] font-black uppercase tracking-widest">{nav.label}</span>
                </button>
              );
           })}
        </div>
      )}
    </div>
  );
}
