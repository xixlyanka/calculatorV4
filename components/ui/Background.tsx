import React from 'react';
import { motion } from 'framer-motion';

export const Background = () => {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#F5F5F7] dark:bg-slate-950 transition-colors duration-500">
      
      {/* Dark Mode Gradient Overlay to make it less "flat" */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent to-slate-900/50 dark:from-slate-900 dark:to-slate-950 opacity-0 dark:opacity-100 transition-opacity duration-500" />

      {/* Orb 1 - Top Left */}
      <motion.div
        animate={{
          x: [-100, 100, -50, -100],
          y: [-50, 50, -100, -50],
          scale: [1, 1.2, 1, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
        className="absolute top-0 left-[-10%] w-[600px] h-[600px] rounded-full blur-[100px] 
                   bg-blue-300/30 mix-blend-multiply dark:bg-blue-500/20 dark:mix-blend-screen"
      />

      {/* Orb 2 - Bottom Right */}
      <motion.div
        animate={{
          x: [50, -100, 50, 50],
          y: [0, -100, 50, 0],
          scale: [1, 1.3, 0.9, 1],
        }}
        transition={{ duration: 25, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
        className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full blur-[100px] 
                   bg-purple-300/30 mix-blend-multiply dark:bg-indigo-500/20 dark:mix-blend-screen"
      />

      {/* Orb 3 - Center */}
      <motion.div
        animate={{
          x: [-50, 50, -100, -50],
          y: [100, -50, 100, 100],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 30, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
        className="absolute top-[40%] left-[30%] w-[400px] h-[400px] rounded-full blur-[80px] 
                   bg-emerald-200/30 mix-blend-multiply dark:bg-teal-500/10 dark:mix-blend-screen"
      />

      {/* Glass Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.07] pointer-events-none" 
           style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}>
      </div>
    </div>
  );
};