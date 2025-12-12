import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CalculatorState, 
  ProjectType, 
  DesignTier, 
  Urgency, 
  SupportTier,
  CalculationResult,
  Currency
} from './types';
import { 
  PROJECT_TYPES, 
  DESIGN_TIERS, 
  URGENCY_LEVELS, 
  SUPPORT_PLANS, 
  FEATURES_LIST, 
  INTEGRATIONS_LIST 
} from './constants';
import { calculateEstimate } from './services/pricingEngine';
import { updateUrl, getUrlState } from './services/urlManager';
import { generatePDF } from './services/pdfGenerator';
import { SegmentedControl, Stepper, CheckboxCard } from './components/ui/Controls';
import { SummarySidebar } from './components/SummarySidebar';
import { LeadModal } from './components/LeadModal';
import { Background } from './components/ui/Background';
import { Button, IconButton } from './components/ui/Button'; 
import { Layout, CheckCircle, FileText, Zap, Globe, Package, Layers, Info, Moon, Sun, Sparkles, RefreshCw } from 'lucide-react';

// Default State
const DEFAULT_STATE: CalculatorState = {
  type: ProjectType.LANDING,
  pages: 1,
  languages: 1,
  designTier: DesignTier.SEMI_CUSTOM,
  features: [],
  forms: 1,
  integrations: [],
  urgency: Urgency.STANDARD,
  support: SupportTier.NONE,
  currency: 'USD'
};

function App() {
  const [formData, setFormData] = useState<CalculatorState>(DEFAULT_STATE);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(true);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'info'} | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Initialize from URL
  useEffect(() => {
    const savedState = getUrlState();
    if (savedState) {
        setFormData(savedState);
    }
    setInitialized(true);
  }, []);

  // Sync to URL
  useEffect(() => {
    if (initialized) {
        const timer = setTimeout(() => {
            updateUrl(formData);
        }, 1000);
        return () => clearTimeout(timer);
    }
  }, [formData, initialized]);

  // Calculation Logic
  useEffect(() => {
    setIsCalculating(true);
    const timer = setTimeout(() => {
      calculateEstimate(formData)
        .then((res) => {
          setResult(res);
        })
        .catch((err) => {
          console.error("Calculation failed", err);
          // Optional: handle error UI
        })
        .finally(() => {
          setIsCalculating(false);
        });
    }, 600);
    return () => clearTimeout(timer);
  }, [formData]);

  const handleFeatureToggle = useCallback((id: string, type: 'feature' | 'integration') => {
    setFormData(prev => {
      const list = type === 'feature' ? prev.features : prev.integrations;
      const newList = list.includes(id) 
        ? list.filter(item => item !== id)
        : [...list, id];
      
      return {
        ...prev,
        [type === 'feature' ? 'features' : 'integrations']: newList
      };
    });
  }, []);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleGenerateQuote = () => {
    if (result) {
        showToast('Preparing PDF Quote...', 'info');
        generatePDF({
            result,
            state: formData
        });
    }
  };

  const handleSendRequest = () => {
    setIsModalOpen(true);
  };

  const handleLeadSubmit = (data: { name: string, email: string, logoUrl?: string }) => {
    console.log("Lead captured:", data);
    // Auto-generate PDF with their details after submission as a "Thank You"
    if (result) {
        generatePDF({
            result,
            state: formData,
            clientName: data.name,
            clientEmail: data.email,
            logoUrl: data.logoUrl
        });
    }
  };

  const handleShare = () => {
      updateUrl(formData); 
      navigator.clipboard.writeText(window.location.href);
      showToast('Link copied to clipboard!');
  }

  const handleReset = () => {
      setFormData(DEFAULT_STATE);
      showToast('Calculator reset to default');
  }

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  // Helper for Project Icons
  const getProjectIcon = (id: string) => {
      switch(id) {
          case ProjectType.LANDING: return <Layout size={20} />;
          case ProjectType.MULTIPAGE: return <Layers size={20} />;
          case ProjectType.WEBAPP: return <Zap size={20} />;
          case ProjectType.ECOMMERCE: return <Package size={20} />;
          default: return <Layout size={20} />;
      }
  }

  // --- GLASS STYLE HELPER (Brighter Dark Mode) ---
  const cardGlassStyle = "bg-white/70 dark:bg-slate-800/80 backdrop-blur-xl rounded-[24px] p-5 sm:p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none border border-white/60 dark:border-white/10 transition-colors duration-300";

  return (
    <div className={`${isDarkMode ? 'dark' : ''}`}>
      <div className="min-h-screen relative font-sans selection:bg-blue-100 dark:selection:bg-blue-900 selection:text-blue-900 dark:selection:text-blue-100 bg-[#F5F5F7] dark:bg-slate-950 transition-colors duration-500">
        
        {/* Animated Background */}
        <Background />
          
        {/* Navbar */}
        <nav className="fixed top-0 w-full h-12 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md z-40 border-b border-white/20 dark:border-white/5 flex items-center justify-between px-6 lg:px-8 shadow-sm transition-colors duration-300">
            <div className="font-bold text-base tracking-tight flex items-center gap-2 text-slate-900 dark:text-white transition-colors">
              <div className="w-5 h-5 bg-black dark:bg-white rounded-md text-white dark:text-black flex items-center justify-center font-serif italic text-xs transition-colors">Q</div>
              QuoteFlow
            </div>
            
            <div className="flex items-center gap-4">
                <IconButton 
                    onClick={handleReset}
                    title="Reset Calculator"
                >
                    <RefreshCw size={14} />
                </IconButton>
                <IconButton 
                  onClick={toggleTheme} 
                >
                  {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
                </IconButton>
                <a href="#" className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-black dark:hover:text-white transition-colors">Contact</a>
            </div>
        </nav>

        <main className="relative z-10 pt-24 pb-32 lg:pb-16 px-4 sm:px-6 max-w-[1100px] mx-auto">
        
          {/* Header */}
          <header className="mb-12 text-center">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-300 text-[10px] font-bold uppercase tracking-widest mb-4 border border-blue-100 dark:border-blue-500/20 shadow-sm"
              >
                  <Sparkles size={10} /> 
                  Trusted by 500+ Agencies
              </motion.div>
              <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white tracking-tight mb-4 transition-colors"
              >
              Price your next idea.
              </motion.h1>
              <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-base sm:text-lg text-slate-500 dark:text-slate-300 max-w-xl mx-auto font-medium leading-relaxed transition-colors"
              >
              Get a precise estimate based on real market data.
              <br className="hidden sm:block"/> Export to PDF in seconds.
              </motion.p>
          </header>

          {/* --- MAIN GRID --- */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
              
              {/* LEFT: FORM INPUTS */}
              <div className="lg:col-span-7 space-y-6">
              
              {/* 1. Project Type */}
              <section>
                  <div className="flex items-center justify-between mb-3 px-1">
                      <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest">Type</h3>
                      <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Step 1/5</div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {PROJECT_TYPES.map(type => (
                          <button
                              key={type.id}
                              onClick={() => setFormData({ ...formData, type: type.id })}
                              className={`group relative p-5 rounded-[20px] border text-left transition-all duration-300 ease-out overflow-hidden backdrop-blur-md ${
                                  formData.type === type.id 
                                  ? 'bg-white/90 dark:bg-white/10 border-slate-900 dark:border-white ring-1 ring-slate-900 dark:ring-white shadow-xl scale-[1.01]' 
                                  : 'bg-white/60 dark:bg-slate-800/40 border-transparent hover:border-white/50 dark:hover:border-white/20 shadow-sm hover:shadow-md hover:bg-white/80 dark:hover:bg-slate-800/60'
                              }`}
                          >
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-colors ${
                                  formData.type === type.id ? 'bg-slate-900 dark:bg-white text-white dark:text-black' : 'bg-slate-100/80 dark:bg-white/5 text-slate-600 dark:text-slate-400 group-hover:bg-slate-200 dark:group-hover:bg-white/10'
                              }`}>
                                  {getProjectIcon(type.id)}
                              </div>
                              <div className="font-bold text-base text-slate-900 dark:text-white mb-0.5 transition-colors">{type.label}</div>
                              <div className="text-xs text-slate-500 dark:text-slate-400 font-medium transition-colors">
                                  {/* Just showing base price logic here simplified for UI */}
                                  Starts at ${type.basePrice}
                              </div>
                          </button>
                      ))}
                  </div>
              </section>

              {/* 2. Scope */}
              <section className={cardGlassStyle}>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-5 flex items-center gap-2 transition-colors">
                      <Globe size={18} className="text-slate-400" /> 
                      Scope & Volume
                  </h3>
                  <div className="space-y-4 divide-y divide-slate-200/50 dark:divide-white/10">
                      <div className="pb-1">
                          <Stepper 
                              label="Unique Pages" 
                              value={formData.pages} 
                              onChange={(val) => setFormData({...formData, pages: val})} 
                              min={1} max={50} 
                          />
                      </div>
                      <div className="py-1">
                          <Stepper 
                              label="Languages" 
                              value={formData.languages} 
                              onChange={(val) => setFormData({...formData, languages: val})} 
                              min={1} max={10} 
                          />
                      </div>
                      <div className="pt-1">
                          <Stepper 
                              label="Functional Forms" 
                              value={formData.forms} 
                              onChange={(val) => setFormData({...formData, forms: val})} 
                              min={0} max={10} 
                          />
                      </div>
                  </div>
              </section>

              {/* 3. Design Tier */}
              <section className={cardGlassStyle}>
                  <div className="flex justify-between items-end mb-5">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white transition-colors">Design Level</h3>
                      <span className="text-[10px] font-bold text-blue-600 dark:text-blue-200 bg-blue-50/80 dark:bg-blue-500/20 px-2 py-1 rounded-md uppercase tracking-wider backdrop-blur-sm transition-colors">
                          Multiplier: x{DESIGN_TIERS.find(t => t.id === formData.designTier)?.multiplier}
                      </span>
                  </div>
                  <SegmentedControl 
                      options={DESIGN_TIERS} 
                      value={formData.designTier} 
                      onChange={(val) => setFormData({...formData, designTier: val})} 
                  />
                  <div className="mt-4 flex gap-3 items-start p-3 bg-slate-50/50 dark:bg-white/5 rounded-xl border border-slate-100/50 dark:border-white/5 transition-colors">
                      <Info size={16} className="text-slate-400 flex-shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-500 dark:text-slate-300 font-medium transition-colors">
                          {formData.designTier === DesignTier.TEMPLATE && "Best for MVPs. We use a premium UI kit adjusted to your brand colors."}
                          {formData.designTier === DesignTier.SEMI_CUSTOM && "Best for Businesses. Custom hero sections mixed with standard content blocks."}
                          {formData.designTier === DesignTier.CUSTOM && "Best for Brands. Every pixel designed from scratch. Bespoke animations and interactions."}
                      </p>
                  </div>
              </section>

              {/* 4. Features */}
              <section>
                  <div className="flex items-center justify-between mb-3 px-1">
                      <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest">Capabilities</h3>
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Optional</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[...FEATURES_LIST, ...INTEGRATIONS_LIST].map(item => (
                          <div key={item.id} className="bg-white/60 dark:bg-slate-800/80 backdrop-blur-lg rounded-[14px]">
                              <CheckboxCard 
                                  id={item.id}
                                  label={item.label}
                                  price={item.price}
                                  selected={formData.features.includes(item.id) || formData.integrations.includes(item.id)}
                                  onChange={(id) => handleFeatureToggle(id, FEATURES_LIST.find(f => f.id === id) ? 'feature' : 'integration')}
                              />
                          </div>
                      ))}
                  </div>
              </section>

              {/* 5. Timeline */}
              <section className={cardGlassStyle}>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-5 transition-colors">Timeline & Care</h3>
                  
                  <div className="mb-6">
                      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider transition-colors">Urgency</label>
                      <div className="grid grid-cols-3 gap-2">
                          {URGENCY_LEVELS.map(urg => (
                              <button
                                  key={urg.id}
                                  onClick={() => setFormData({...formData, urgency: urg.id})}
                                  className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                                      formData.urgency === urg.id 
                                      ? 'bg-slate-900 dark:bg-white text-white dark:text-black shadow-md'
                                      : 'bg-slate-50/50 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/10'
                                  }`}
                              >
                                  {urg.label.split(' ')[0]}
                              </button>
                          ))}
                      </div>
                  </div>

                  <div>
                      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider transition-colors">Support Plan</label>
                      <div className="relative">
                          <select 
                              className="w-full appearance-none bg-slate-50/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-slate-900 dark:text-white font-semibold text-sm py-3 px-4 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
                              value={formData.support}
                              onChange={(e) => setFormData({...formData, support: e.target.value as SupportTier})}
                          >
                              {SUPPORT_PLANS.map(plan => (
                                  <option key={plan.id} value={plan.id} className="dark:bg-slate-900">{plan.label} (+${plan.price})</option>
                              ))}
                          </select>
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 dark:text-slate-400">
                              <Layers size={16} />
                          </div>
                      </div>
                  </div>
              </section>

              </div>

              {/* RIGHT: STICKY SIDEBAR */}
              <div className="lg:col-span-5 relative z-10">
                  <SummarySidebar 
                      result={result} 
                      loading={isCalculating}
                      onGenerateQuote={handleGenerateQuote}
                      onSendRequest={handleSendRequest}
                      onShare={handleShare}
                      currency={formData.currency}
                      setCurrency={(c) => setFormData({...formData, currency: c})}
                  />
              </div>
          </div>

          {/* --- MODAL --- */}
          <LeadModal 
              isOpen={isModalOpen} 
              onClose={() => setIsModalOpen(false)} 
              onSubmit={handleLeadSubmit}
              totalPrice={result?.price.recommended || 0}
              currentState={formData}
          />

          {/* --- TOAST --- */}
          <AnimatePresence>
              {toast && (
                  <motion.div 
                      initial={{ opacity: 0, y: 50, x: '-50%', scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }}
                      exit={{ opacity: 0, y: 20, x: '-50%', scale: 0.9 }}
                      className="fixed bottom-24 lg:bottom-10 left-1/2 transform -translate-x-1/2 z-[60]"
                  >
                      <div className="bg-slate-900/90 dark:bg-white/90 backdrop-blur-md text-white dark:text-slate-900 px-5 py-3 rounded-full shadow-2xl flex items-center gap-2.5 border border-white/10 dark:border-black/10 whitespace-nowrap">
                          {toast.type === 'info' ? <FileText size={16} className="text-blue-400 dark:text-blue-600"/> : <CheckCircle size={16} className="text-emerald-400 dark:text-emerald-600"/>}
                          <span className="font-semibold text-sm">{toast.message}</span>
                      </div>
                  </motion.div>
              )}
          </AnimatePresence>

        </main>
      </div>
    </div>
  );
}

export default App;