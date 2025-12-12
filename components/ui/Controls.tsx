import React from 'react';
import { motion } from 'framer-motion';
import { Check, Plus, Minus } from 'lucide-react';

// --- IOS Segmented Control ---
interface SegmentedControlProps<T> {
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}
export const SegmentedControl = <T extends string | number>({ options, value, onChange }: SegmentedControlProps<T>) => {
  return (
    <div className="bg-slate-200/50 dark:bg-white/10 p-1 rounded-lg flex relative z-0 backdrop-blur-md transition-colors">
      {options.map((opt) => {
        const isActive = opt.id === value;
        return (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            className={`flex-1 relative py-2 text-xs font-semibold transition-colors duration-300 rounded-[6px] z-10 ${
              isActive 
                ? 'text-black dark:text-white' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="segment-bg"
                className="absolute inset-0 bg-white dark:bg-slate-700 shadow-[0_1px_2px_rgba(0,0,0,0.12)] rounded-[6px] -z-10"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};

// --- Minimal Stepper ---
interface StepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (val: number) => void;
  label: string;
}
export const Stepper: React.FC<StepperProps> = ({ value, min = 0, max = 100, onChange, label }) => {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-slate-900 dark:text-white font-medium text-sm transition-colors">{label}</span>
      <div className="flex items-center gap-3 bg-slate-50 dark:bg-white/5 p-0.5 pr-2.5 pl-0.5 rounded-full border border-slate-200/50 dark:border-white/10 transition-colors">
        <button
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-white/5 text-slate-600 dark:text-slate-300 hover:text-black dark:hover:text-white disabled:opacity-30 disabled:shadow-none transition-all active:scale-95"
        >
          <Minus size={12} strokeWidth={2.5} />
        </button>
        <span className="w-5 text-center font-bold text-sm text-slate-900 dark:text-white tabular-nums transition-colors">{value}</span>
        <button
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-white/5 text-slate-600 dark:text-slate-300 hover:text-black dark:hover:text-white disabled:opacity-30 disabled:shadow-none transition-all active:scale-95"
        >
          <Plus size={12} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
};

// --- Premium Feature Card ---
interface CheckboxCardProps {
  id: string;
  label: string;
  price?: number;
  selected: boolean;
  onChange: (id: string) => void;
}
export const CheckboxCard: React.FC<CheckboxCardProps> = ({ id, label, price, selected, onChange }) => {
  return (
    <div
      onClick={() => onChange(id)}
      className={`cursor-pointer group relative p-3 rounded-[14px] border transition-all duration-300 ease-out ${
        selected
          ? 'bg-blue-600 border-blue-600 shadow-md shadow-blue-500/20'
          : 'bg-white/60 dark:bg-slate-800/40 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className={`block font-semibold text-[13px] mb-0.5 transition-colors ${selected ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
            {label}
          </span>
          {price && (
            <div className={`text-[11px] font-medium transition-colors ${selected ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'}`}>
              +${price}
            </div>
          )}
        </div>
        
        <div
          className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all duration-300 ${
            selected 
              ? 'bg-white border-white scale-110' 
              : 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-white/5 group-hover:border-slate-400'
          }`}
        >
          <Check 
            size={10} 
            className={`transition-transform duration-300 ${selected ? 'text-blue-600 scale-100' : 'scale-0'}`} 
            strokeWidth={4}
          />
        </div>
      </div>
    </div>
  );
};