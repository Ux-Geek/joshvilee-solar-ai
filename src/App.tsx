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
  Package,
  Share2,
  Star,
  Clock,
  X,
  Plus,
  Minus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { processSolarQuery } from './services/geminiService';
import { ChatMessage, OnboardingAnswers, AppStep, ProductSetup } from './types';

// Mock Products for the recommendation
const MOCK_PRODUCTS: ProductSetup[] = [
  {
    id: 'p1',
    name: 'Smart Home Basic',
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
    name: 'Home Power Pro',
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
    name: 'Full Home Premium',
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
  const [step, setStep] = useState<AppStep>('hook');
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

  const scrollRef = useRef<HTMLDivElement>(null);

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
                onClick={() => setStep('ques1')}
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
            className="flex-1 flex flex-col bg-white overflow-y-auto no-scrollbar"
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
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Delivery Address</label>
                        <textarea className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-brand-green/20 outline-none transition-all resize-none h-24" placeholder="House no, Street, Area, City" />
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
                <Package className="w-12 h-12" />
             </div>
             <h2 className="text-3xl font-black text-brand-navy mb-4">Request Received!</h2>
             <p className="text-slate-500 font-medium mb-12">
               Your smart power analysis is logged. We'll call you shortly to confirm the setup details and delivery timeline.
             </p>
             <button 
              onClick={() => setStep('hook')}
              className="btn-primary-mobile max-w-xs"
             >
               Explore More
             </button>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
