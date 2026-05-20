import { useEffect } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

/**
 * Animated counter for KPI hero numbers.
 * @param {{ value: number, format?: (n: number) => string, className?: string }} props
 * @returns {JSX.Element}
 */
export default function AnimatedNumber({ value, format = (n) => String(Math.round(n)), className = '' }) {
  const spring = useSpring(value, { stiffness: 80, damping: 20 });
  const display = useTransform(spring, (v) => format(v));

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return <motion.span className={className}>{display}</motion.span>;
}
