import { motion } from 'framer-motion';
import AnimatedNumber from './AnimatedNumber';

/**
 * Glass morphism KPI card (used outside hero if needed).
 * @param {{ label: string, value: number, format?: Function, colorClass?: string, trend?: string }} props
 * @returns {JSX.Element}
 */
export default function MetricCard({
  label,
  value,
  format = (n) => String(Math.round(n)),
  colorClass = 'text-text-primary',
  trend = '→',
}) {
  return (
    <motion.div
      layout
      className="glass-card transition-colors duration-200 hover:bg-black/65"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <p className="text-[0.75rem] uppercase tracking-[0.1em] text-text-secondary">{label}</p>
      <motion.div className="flex items-baseline justify-between mt-2">
        <AnimatedNumber
          value={value}
          format={format}
          className={`text-[3rem] font-bold tracking-tight ${colorClass}`}
        />
        <span className="text-text-secondary">{trend}</span>
      </motion.div>
    </motion.div>
  );
}
