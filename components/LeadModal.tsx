import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, Check, Upload, Mail, AlertCircle } from 'lucide-react';
import { Button } from './ui/Button';
import { sendLeadToBackend, generateMailtoFallback } from '../services/contactService';
import { CalculatorState } from '../types';

interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; email: string; note: string; logoUrl?: string }) => void;
  totalPrice: number;
  // We need the full state to send to backend, but we'll mock it if not passed or assume parent handles it
  // ideally pass full state here, but for now we trust the pricing logic
  currentState?: CalculatorState; 
}

export const LeadModal: React.FC<LeadModalProps> = ({ isOpen, onClose, onSubmit, totalPrice, currentState }) => {
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [formData, setFormData] = useState({ name: '', email: '', note: '' });
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = (ev) => {
              setLogoUrl(ev.target?.result as string);
          };
          reader.readAsDataURL(file);
      }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMessage("");

    // Use the service to send data
    // We pass a dummy state if currentState isn't provided (though it should be)
    const result = await sendLeadToBackend(
        { ...formData, logoUrl }, 
        { total: totalPrice, state: currentState as any }
    );

    setIsSubmitting(false);

    if (result.success) {
        // Backend success
        handleSuccess("Request sent successfully to server!");
    } else if (result.fallbackAction === 'mailto') {
        // Fallback
        const mailto = generateMailtoFallback({ ...formData, logoUrl }, totalPrice);
        window.location.href = mailto;
        handleSuccess("Email client opened. Please click send!");
    } else {
        setStatusMessage("Something went wrong. Please try again.");
    }
  };

  const handleSuccess = (msg: string) => {
    setStep('success');
    setStatusMessage(msg);
    setTimeout(() => {
        onSubmit({ ...formData, logoUrl });
        setTimeout(() => {
            onClose();
            setStep('form');
            setLogoUrl(undefined);
            setFormData({ name: '', email: '', note: '' });
            setStatusMessage("");
        }, 2000);
    }, 1500);
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-md z-[100]"
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="bg-white dark:bg-slate-800 w-full max-w-md rounded-[32px] shadow-2xl pointer-events-auto overflow-hidden relative border border-white/20 dark:border-white/10"
            >
              {/* Close Button */}
              <button 
                onClick={onClose}
                className="absolute top-5 right-5 p-2 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 rounded-full text-slate-500 dark:text-slate-400 transition-colors z-10"
              >
                <X size={18} />
              </button>

              <div className="p-8">
                {step === 'form' ? (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <ArrowRight size={24} />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Finalize Request</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">
                        Estimated Quote: <span className="text-slate-900 dark:text-white font-bold">${totalPrice.toLocaleString()}</span>
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Name</label>
                        <input
                          required
                          type="text"
                          value={formData.name}
                          onChange={e => setFormData({...formData, name: e.target.value})}
                          placeholder="Jane Doe"
                          className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl px-4 py-3.5 outline-none font-semibold text-slate-900 dark:text-white transition-all placeholder:text-slate-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Work Email</label>
                        <input
                          required
                          type="email"
                          value={formData.email}
                          onChange={e => setFormData({...formData, email: e.target.value})}
                          placeholder="jane@company.com"
                          className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl px-4 py-3.5 outline-none font-semibold text-slate-900 dark:text-white transition-all placeholder:text-slate-400"
                        />
                      </div>
                      
                      {/* Logo Upload */}
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Company Logo (For PDF)</label>
                        <div className="flex items-center gap-3">
                            <label className="flex-1 cursor-pointer group">
                                <input type="file" className="hidden" accept="image/png, image/jpeg" onChange={handleFileChange} />
                                <div className="w-full bg-slate-50 dark:bg-black/20 border border-dashed border-slate-300 dark:border-white/20 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-500/10 rounded-xl px-4 py-3 flex items-center justify-center gap-2 transition-all">
                                    {logoUrl ? (
                                        <>
                                            <img src={logoUrl} className="w-6 h-6 object-contain rounded-md" />
                                            <span className="text-sm font-semibold text-slate-700 dark:text-white">Logo Added</span>
                                        </>
                                    ) : (
                                        <>
                                            <Upload size={16} className="text-slate-400 group-hover:text-blue-500" />
                                            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 group-hover:text-blue-500">Upload Logo</span>
                                        </>
                                    )}
                                </div>
                            </label>
                            {logoUrl && (
                                <button type="button" onClick={() => setLogoUrl(undefined)} className="p-3 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-xl hover:bg-red-100 transition-colors">
                                    <X size={16} />
                                </button>
                            )}
                        </div>
                      </div>

                      <div>
                         <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Project Notes (Optional)</label>
                         <textarea
                            rows={2}
                            value={formData.note}
                            onChange={e => setFormData({...formData, note: e.target.value})}
                            className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl px-4 py-3 outline-none font-medium text-slate-900 dark:text-white transition-all resize-none placeholder:text-slate-400"
                         />
                      </div>
                    </div>

                    {statusMessage && (
                        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-medium flex items-center gap-2">
                            <AlertCircle size={14} /> {statusMessage}
                        </div>
                    )}

                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      isLoading={isSubmitting}
                      className="w-full py-4 text-sm"
                      icon={<Mail size={16} />}
                    >
                       Send Request
                    </Button>
                  </form>
                ) : (
                  <div className="py-12 text-center">
                    <motion.div 
                        initial={{ scale: 0 }} 
                        animate={{ scale: 1 }}
                        className="w-20 h-20 bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6"
                    >
                        <Check size={40} strokeWidth={3} />
                    </motion.div>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Success!</h3>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">{statusMessage || "We've received your request."}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};