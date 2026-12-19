import React from 'react';
import { useI18n } from '../../i18n/I18nContext';

// ============================================================================
// 1. SEGMENTED BAR GAUGE (Inspired by "Battery 78% ||||||||||" Widget)
// ============================================================================
interface SegmentedBarGaugeProps {
  value: number; // e.g. 7.3 out of 10 or 78 out of 100
  max?: number; // default 10
  barsCount?: number; // default 20
  activeColor?: string; // hex or tailwind class
  inactiveColor?: string;
  heightClass?: string; // default h-12
  barWidthClass?: string; // default w-1.5
  className?: string;
}

export const SegmentedBarGauge: React.FC<SegmentedBarGaugeProps> = ({
  value,
  max = 10,
  barsCount = 20,
  activeColor,
  inactiveColor,
  heightClass = 'h-11 sm:h-13',
  barWidthClass = 'w-1.5 sm:w-2',
  className = '',
}) => {
  const normalized = Math.min(Math.max(value / max, 0), 1);
  const activeBars = Math.round(normalized * barsCount);

  return (
    <div className={`flex items-center space-x-1 sm:space-x-1.5 select-none ${className}`}>
      {Array.from({ length: barsCount }).map((_, idx) => {
        const isActive = idx < activeBars;
        return (
          <div
            key={idx}
            className={`rounded-full transition-all duration-200 ${barWidthClass} ${heightClass} ${
              isActive
                ? (!activeColor ? 'bg-black dark:bg-white' : '')
                : (!inactiveColor ? 'bg-neutral-300/80 dark:bg-neutral-800' : '')
            }`}
            style={{
              ...(isActive && activeColor ? { backgroundColor: activeColor } : {}),
              ...(!isActive && inactiveColor ? { backgroundColor: inactiveColor } : {}),
            }}
          />
        );
      })}
    </div>
  );
};

// ============================================================================
// 2. ARC DIAL GAUGE (Inspired by "Diffused light ON int. 80%" Widget)
// ============================================================================
interface ArcDialGaugeProps {
  value: number; // 0 to 100 or 0 to max
  max?: number;
  label?: string; // e.g. "int. 80%"
  color?: string; // default terracotta #b85d2b
  width?: number; // default 240
  height?: number; // default 80
  className?: string;
}

export const ArcDialGauge: React.FC<ArcDialGaugeProps> = ({
  value,
  max = 100,
  label,
  color = '#b85d2b',
  width = 240,
  height = 80,
  className = '',
}) => {
  const normalized = Math.min(Math.max(value / max, 0), 1);
  // Semicircle parameters
  const strokeWidth = 14;
  const radius = width / 2 - strokeWidth;
  const cx = width / 2;
  const cy = height;

  // Arc path from left to right (180deg to 0deg)
  const pathD = `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`;
  const totalLength = Math.PI * radius;
  const activeLength = normalized * totalLength;

  // Position of indicator knob
  const angleRad = Math.PI - normalized * Math.PI;
  const knobX = cx + radius * Math.cos(angleRad);
  const knobY = cy - radius * Math.sin(angleRad);

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        {/* Background Track */}
        <path
          d={pathD}
          fill="none"
          stroke="#000000"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Terracotta Active Portion */}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${activeLength} ${totalLength}`}
          strokeLinecap="round"
        />

        {/* Indicator Dot / Knob */}
        <circle
          cx={knobX}
          cy={knobY}
          r="4.5"
          fill="#1c1c1e"
          stroke="#ffffff"
          strokeWidth="1.5"
        />
      </svg>

      {label && (
        <span className="text-xs sm:text-sm font-bold tracking-tight text-[#000000] mt-2 font-mono">
          {label}
        </span>
      )}
    </div>
  );
};

// ============================================================================
// 3. COMPASS / HORIZON TAPE METER (Inspired by "Compas W~270°" Widget)
// ============================================================================
interface TapeHorizonMeterProps {
  value: string | number; // e.g. "270" or "W"
  heading?: string; // e.g. "W"
  degree?: number;
  label?: string; // e.g. "Compass"
  className?: string;
}

export const TapeHorizonMeter: React.FC<TapeHorizonMeterProps> = ({
  value = '270',
  heading = 'W',
  degree = 270,
  className = '',
}) => {
  return (
    <div
      className={`relative h-20 sm:h-24 rounded-2xl sm:rounded-3xl overflow-hidden flex items-center bg-[#b85d2b] text-white px-5 sm:px-6 select-none ${className}`}
      style={{
        boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.25)',
      }}
    >
      {/* Tape Tick Marks */}
      <div className="absolute inset-y-0 left-0 w-24 flex items-center justify-between px-2 bg-gradient-to-r from-neutral-200/90 to-transparent pointer-events-none">
        <div className="flex items-center space-x-1 opacity-70">
          <div className="w-0.5 h-6 bg-neutral-900 rounded-full" />
          <div className="w-0.5 h-3 bg-neutral-700 rounded-full" />
          <div className="w-0.5 h-4 bg-neutral-800 rounded-full" />
          <div className="w-0.5 h-3 bg-neutral-700 rounded-full" />
          <div className="w-0.5 h-6 bg-neutral-900 rounded-full" />
        </div>
      </div>

      <div className="flex items-center justify-between w-full z-10">
        <div className="flex items-center space-x-2">
          <div className="h-0.5 w-6 bg-neutral-900" />
          <span className="font-mono text-sm sm:text-base font-bold text-neutral-900">{degree}°</span>
        </div>
        <span className="font-black text-3xl sm:text-4xl tracking-tighter text-neutral-900">
          {heading}
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// 4. SPLIT DUAL-TONE RANGE BLOCK (Inspired by "Temperature 24° L. 18° H. 29°")
// ============================================================================
interface SplitRangeBlockProps {
  lowLabel: string;
  lowValue: string | number;
  highLabel: string;
  highValue: string | number;
  terracottaRatio?: number; // 0 to 1
  className?: string;
}

export const SplitRangeBlock: React.FC<SplitRangeBlockProps> = ({
  lowLabel = 'L.',
  lowValue = '18°',
  highLabel = 'H.',
  highValue = '29°',
  className = '',
}) => {
  return (
    <div className={`flex flex-col space-y-1.5 select-none ${className}`}>
      {/* Dual Blocks */}
      <div className="flex items-center space-x-2 h-12 sm:h-14">
        {/* Dark Charcoal Block */}
        <div
          className="flex-1 h-full rounded-2xl bg-[#000000] flex items-center justify-center shadow-inner"
          style={{
            background: 'linear-gradient(90deg, #000000 0%, #303034 100%)',
          }}
        />
        {/* Terracotta Block */}
        <div className="w-20 sm:w-24 h-full rounded-2xl bg-[#b85d2b] shadow-inner" />
      </div>

      {/* Metadata Labels Below */}
      <div className="flex items-center justify-between px-1 text-xs sm:text-sm font-mono font-bold text-[#000000]">
        <span>
          {lowLabel} {lowValue}
        </span>
        <span>
          {highLabel} {highValue}
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// 5. INDUSTRIAL CLOCK & DATE WIDGET (Inspired by "19:53 Thursday 26 September")
// ============================================================================
export const IndustrialClockWidget: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [now, setNow] = React.useState(new Date());
  const { languageMeta, timeFormat } = useI18n();

  React.useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const rawHours = now.getHours();
  const displayHours =
    timeFormat === '12h'
      ? String(rawHours % 12 || 12).padStart(2, '0')
      : String(rawHours).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const period = timeFormat === '12h' ? (rawHours >= 12 ? 'PM' : 'AM') : '';

  const dayName = now.toLocaleDateString(languageMeta.locale, { weekday: 'long' });
  const dateLabel = now.toLocaleDateString(languageMeta.locale, {
    day: 'numeric',
    month: 'long',
  });

  return (
    <div
      className={`rounded-[28px] sm:rounded-[32px] bg-white dark:bg-[#18181b] text-black dark:text-white p-6 sm:p-7 flex items-center justify-between shadow-xs border border-neutral-300/80 dark:border-neutral-800 select-none ${className}`}
    >
      <div className="flex items-baseline space-x-2">
        <div className="font-black text-5xl sm:text-7xl tracking-tight font-mono tabular-nums text-black dark:text-white">
          {displayHours}:{minutes}
        </div>
        {period && (
          <span className="font-mono font-black text-sm sm:text-base text-[#b85d2b]">
            {period}
          </span>
        )}
      </div>
      <div className="text-right">
        <p className="font-black text-xl sm:text-2xl tracking-tight text-black dark:text-white capitalize">
          {dayName}
        </p>
        <p className="font-bold text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-0.5 font-mono">
          {dateLabel}
        </p>
      </div>
    </div>
  );
};

// ============================================================================
// 6. INDUSTRIAL HARDWARE CARD WRAPPER
// ============================================================================
interface IndustrialCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const IndustrialCard: React.FC<IndustrialCardProps> = ({
  children,
  className = '',
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`rounded-[28px] sm:rounded-[32px] bg-white dark:bg-[#18181b] text-black dark:text-white p-6 sm:p-7 shadow-xs border border-neutral-300/80 dark:border-neutral-800 transition-all ${
        onClick ? 'cursor-pointer hover:border-neutral-400 dark:hover:border-neutral-700 active:scale-[0.99]' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};
