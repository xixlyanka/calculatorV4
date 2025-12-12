import React, { useEffect, useRef, useState } from 'react';
import { 
  useSpring, 
  useMotionValue, 
  useTransform, 
  motion, 
  useVelocity, 
  useAnimationFrame 
} from 'framer-motion';

interface AnimatedPriceProps {
  value: number;
  className?: string;
  currencySymbol?: string; // Passed to handle color unification if needed
}

export const AnimatedPrice: React.FC<AnimatedPriceProps> = ({ value, className = "" }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [direction, setDirection] = useState<'up' | 'down' | 'neutral'>('neutral');
  const prevValue = useRef(value);

  // 1. Motion Value & Physics
  // We use a "stiffer" spring for a snappy, mechanical feel, but with enough damping to settle nicely.
  const motionValue = useMotionValue(value);
  const springValue = useSpring(motionValue, {
    damping: 15,    // Friction: higher = less oscillation
    stiffness: 120, // Tension: higher = faster snap
    mass: 0.8,      // Weight: higher = slower acceleration/deceleration
  });

  // 2. Velocity Tracking for Effects
  const velocity = useVelocity(springValue);

  // 3. Dynamic Transformations based on speed
  // Skew: Tilts the number slightly like a rolling wheel
  const skewX = useTransform(velocity, [-1000, 1000], [-10, 10]);
  
  // Blur: Adds motion blur when changing fast (simulate vertical reel speed)
  // We map high velocity to a small blur value
  const blur = useTransform(velocity, (v) => {
    const amount = Math.abs(v);
    if (amount < 100) return "0px";
    const b = Math.min(amount / 800, 2); // Cap blur at 2px to keep readability
    return `0 ${b}px`; // Vertical blur only
  });

  // Scale: Pops up slightly when active
  const scale = useTransform(velocity, (v) => {
    const amount = Math.abs(v);
    return 1 + Math.min(amount / 5000, 0.05); // Max 1.05x scale
  });

  // Color: Interpolate based on direction
  // Note: We handle color via class state for cleaner Tailwind integration, 
  // but we trigger it via effect.

  useEffect(() => {
    if (value !== prevValue.current) {
      setDirection(value > prevValue.current ? 'up' : 'down');
      motionValue.set(value);
      prevValue.current = value;

      // Reset color to neutral after animation settles (approx 300-500ms)
      const timer = setTimeout(() => setDirection('neutral'), 400);
      return () => clearTimeout(timer);
    }
  }, [value, motionValue]);

  // 4. Update the text content directly (Performance optimization)
  useAnimationFrame(() => {
    if (ref.current) {
      // Get current spring value
      const latest = springValue.get();
      // Format with spaces/commas (e.g. 1,200)
      ref.current.textContent = Math.round(latest).toLocaleString('en-US');
    }
  });

  // Determine dynamic color class
  const colorClass = 
    direction === 'up' ? 'text-emerald-500 dark:text-emerald-400 drop-shadow-sm' : 
    direction === 'down' ? 'text-orange-500 dark:text-orange-400 drop-shadow-sm' : 
    'text-inherit';

  return (
    <motion.span
      style={{ 
        skewX, 
        scale,
        textShadow: blur as any, // Cast to any because Motion types for textShadow can be strict
        filter: useTransform(blur, b => `blur(${b === "0px" ? 0 : parseFloat(b.split(' ')[1])}px)`), 
        display: 'inline-block', // Required for transform
        originY: 0.5
      }}
      className={`tabular-nums transition-colors duration-300 ${colorClass} ${className}`}
    >
      <span ref={ref}>{value.toLocaleString('en-US')}</span>
    </motion.span>
  );
};