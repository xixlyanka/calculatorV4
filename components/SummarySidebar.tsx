import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalculationResult, PriceBreakdownItem, Currency } from '../types';
import { Download, ArrowRight, FileText, ChevronUp, ChevronDown, Sparkles, Link as LinkIcon, Check, DollarSign, Euro } from 'lucide-react';
import { AnimatedPrice } from './ui/AnimatedPrice';
import { Button } from './ui/Button';

interface SummarySidebarProps {
  result: CalculationResult | null;
  loading: boolean;
  onGenerateQuote: () => void;
  onSendRequest: () => void;
  onShare: () => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
}

const BreakdownRow: React.FC<{ item: PriceBreakdownItem; currencySymbol: string }> = ({ item, currencySymbol }) => (
  <div className="flex justify-between items-center py-2.5 border-b border-dashed border-slate-200 dark:border-white/20 last:border-0 text-[12px]">
    <span className="text-slate-500 dark:text-slate-300 font-semibold">{item.label}</span>
    <div className="flex items-center">
      <span className="font-bold text-slate-900 dark:text-white tabular-nums flex items-center">
        +{currencySymbol}
        <AnimatedPrice value={item.value} className="ml-0.5" />
      </span>
    </div>
  </div>
);

export const SummarySidebar: React.FC<SummarySidebarProps> = ({ 
    result, 
    loading, 
    onGenerateQuote, 
    onSendRequest, 
    onShare,
    currency,
    setCurrency
}) => {
  const [isExpandedMobile, setIsExpandedMobile] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onShare();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currencySymbol = currency === 'USD' ? '$' : '€';

  // Loading skeleton
  if (loading || !result) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-[24px] p-6 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.08)] border border-slate-100 dark:border-white/10 h-[420px] animate-pulse flex flex-col gap-6">
        <div className="h-4 bg-slate-100 dark:bg-white/5 rounded w-24 mx-auto"></div>
        <div className="h-14 bg-slate-100 dark:bg-white/5 rounded-xl w-full"></div>
        <div className="flex-1 space-y-3 pt-6">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-3 bg-slate-50 dark:bg-white/5 rounded w-full"></div>)}
        </div>
      </div>
    );
  }

  const { price, timeline, breakdown } = result;

  return (
    <>
      {/* --- DESKTOP VIEW --- */}
      <div className="hidden lg:block sticky top-28 h-fit transition-all duration-300">
        
        {/* Social Proof Badge */}
        <div className="flex items-center justify-center gap-2 mb-4">
             <div className="flex -space-x-2 overflow-hidden">
                <img className="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-slate-800" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=64&h=64" alt=""/>
                <img className="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-slate-800" src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=64&h=64" alt=""/>
                <img className="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-slate-800" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=64&h=64" alt=""/>
            </div>
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-300">Used by 500+ Agencies</span>
        </div>

        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/80 dark:bg-slate-800/90 backdrop-blur-xl rounded-[24px] p-6 shadow-[0_30px_60px_-12px_rgba(0,0,0,0.08)] dark:shadow-2xl border border-white/60 dark:border-white/10 ring-1 ring-slate-900/5 dark:ring-white/10 overflow-hidden relative transition-colors"
        >
          {/* Decorative Blob */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-400/20 to-purple-400/20 dark:from-blue-500/10 dark:to-purple-500/10 rounded-full blur-3xl -z-10 translate-x-1/3 -translate-y-1/3" />

          {/* Header & Controls */}
          <div className="text-center mb-8 relative">
             <div className="absolute top-0 right-0">
                <div className="bg-slate-100 dark:bg-slate-700/50 p-1 rounded-lg inline-flex border border-slate-200 dark:border-white/5">
                    <button 
                        onClick={() => setCurrency('USD')}
                        className={`p-1.5 rounded-md transition-all ${currency === 'USD' ? 'bg-white dark:bg-slate-600 shadow-sm text-black dark:text-white' : 'text-slate-400 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
                    >
                        <DollarSign size={14} strokeWidth={3}/>
                    </button>
                    <button 
                         onClick={() => setCurrency('EUR')}
                         className={`p-1.5 rounded-md transition-all ${currency === 'EUR' ? 'bg-white dark:bg-slate-600 shadow-sm text-black dark:text-white' : 'text-slate-400 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
                    >
                        <Euro size={14} strokeWidth={3}/>
                    </button>
                </div>
             </div>

            <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-white/80 dark:bg-white/10 mb-5 border border-slate-200/50 dark:border-white/10 shadow-sm mt-2">
               <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
               <span className="text-[10px] font-bold tracking-wide text-slate-600 dark:text-slate-200 uppercase">Live Estimate</span>
            </div>
            
            {/* BIG PRICE DISPLAY */}
            <div className="relative flex justify-center items-center h-20 mb-2">
                <div className="text-[3.5rem] leading-none font-bold text-slate-900 dark:text-white tracking-tighter flex items-center justify-center">
                   <span className="text-slate-400 dark:text-slate-600 mr-1 text-[2.5rem] self-start mt-2 font-medium">
                       {currencySymbol}
                   </span>
                   <AnimatedPrice value={price.recommended} />
                </div>
            </div>
            
            <div className="text-slate-400 dark:text-slate-400 text-xs font-semibold">
               Based on 50+ similar projects
            </div>
          </div>

          {/* Timeline */}
          <div className="mb-6 p-4 bg-slate-50/50 dark:bg-black/20 rounded-2xl border border-slate-100 dark:border-white/5 flex items-center justify-between backdrop-blur-sm transition-colors">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Turnaround</span>
              <span className="text-xs font-bold text-slate-900 dark:text-white">{timeline.minDays} – {timeline.maxDays} Business Days</span>
          </div>

          {/* Breakdown */}
          <div className="mb-6 px-1">
            <div className="flex flex-col">
              {breakdown.map((item) => <BreakdownRow key={item.key} item={item} currencySymbol={currencySymbol} />)}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 flex justify-between items-center px-1">
                <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Total</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center">
                    {currencySymbol}
                    <AnimatedPrice value={price.recommended} className="ml-0.5" />
                </span>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <Button 
                variant="primary"
                onClick={onSendRequest}
                className="w-full py-4 text-sm"
                icon={<Sparkles size={16} className="text-yellow-300 dark:text-yellow-600" />}
            >
              Start Project Request
            </Button>
            
            <div className="grid grid-cols-2 gap-3">
                <Button 
                    variant="outline"
                    onClick={onGenerateQuote}
                    className="py-3 text-sm"
                    icon={<Download size={16} />}
                >
                PDF
                </Button>
                <Button 
                    variant="outline"
                    onClick={handleCopy}
                    className="py-3 text-sm"
                    icon={copied ? <Check size={16} className="text-emerald-500"/> : <LinkIcon size={16} />}
                >
                    {copied ? 'Saved' : 'Save'}
                </Button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* --- MOBILE FIXED BOTTOM BAR --- */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 p-2.5 pointer-events-none">
        <motion.div 
            className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border border-slate-200/50 dark:border-white/10 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] rounded-[18px] pointer-events-auto overflow-hidden transition-colors"
            animate={{ height: isExpandedMobile ? 'auto' : '72px' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        >
            <div 
                className="p-3.5 flex items-center justify-between cursor-pointer"
                onClick={() => setIsExpandedMobile(!isExpandedMobile)}
            >
                <div className="flex flex-col">
                    <div className="text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wide">Estimate</div>
                    <div className="text-xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center">
                        {currencySymbol}
                        <AnimatedPrice value={price.recommended} className="ml-1" />
                    </div>
                </div>
                <div className="flex items-center gap-2">
                   {!isExpandedMobile && (
                     <Button 
                        variant="primary"
                        onClick={(e) => { e.stopPropagation(); onSendRequest(); }}
                        className="px-5 py-2 text-xs"
                     >
                        Order
                     </Button>
                   )}
                   <div className="bg-slate-100 dark:bg-white/10 p-1.5 rounded-full text-slate-500 dark:text-slate-400">
                      {isExpandedMobile ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                   </div>
                </div>
            </div>

            <AnimatePresence>
                {isExpandedMobile && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="px-3.5 pb-4 border-t border-slate-100 dark:border-white/10"
                    >
                         <div className="py-3 space-y-2">
                             <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                                 <span>Duration</span>
                                 <span className="font-bold text-slate-900 dark:text-white">{timeline.minDays}–{timeline.maxDays} days</span>
                             </div>
                             <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                                 <span>Breakdown</span>
                                 <span className="font-bold text-slate-900 dark:text-white underline decoration-slate-300 dark:decoration-slate-500 underline-offset-4">View Details</span>
                             </div>
                         </div>
                         
                         <div className="grid grid-cols-2 gap-2 mt-1">
                            <Button 
                                variant="outline"
                                onClick={onGenerateQuote}
                                className="py-2.5 px-3 text-xs"
                                icon={<FileText size={14} />}
                            >
                                PDF
                            </Button>
                            <Button 
                                variant="secondary"
                                onClick={onSendRequest}
                                className="py-2.5 px-3 text-xs"
                                icon={<ArrowRight size={14} />}
                            >
                                Send Request
                            </Button>
                         </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
      </div>
    </>
  );
};