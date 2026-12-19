import React from 'react';
import type { MetricConfig } from '../../types/diary';
import { Minus, Plus, Check } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

interface MetricInputProps {
  metric: MetricConfig;
  value: any;
  onChange: (value: any) => void;
}

export const MetricInput: React.FC<MetricInputProps> = ({ metric, value, onChange }) => {
  const { tr, trDynamic } = useI18n();
  switch (metric.trackingMethod) {
    case 'scale_1_10': {
      const currentScore = typeof value === 'number' ? value : null;
      return (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <span className="text-neutral-600 font-bold font-mono">{tr('1 (Low)')}</span>
            {currentScore !== null && (
              <span className="font-mono font-black text-[#b85d2b] text-base">
                {currentScore} / 10
              </span>
            )}
            <span className="text-neutral-600 font-bold font-mono">{tr('10 (Optimal)')}</span>
          </div>
          <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
              const isSelected = currentScore === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => onChange(num)}
                  className={`h-11 sm:h-13 rounded-2xl text-xs sm:text-base font-extrabold transition-all ${
                    isSelected
                      ? 'bg-[#b85d2b] text-white shadow-md scale-105'
                      : 'bg-white border border-neutral-300 text-black hover:bg-neutral-100 active:scale-95'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    case 'boolean': {
      const isYes = value === true;
      const isNo = value === false;
      return (
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => onChange(true)}
            className={`flex-1 py-3 px-5 sm:px-6 rounded-2xl text-sm sm:text-base font-bold flex items-center justify-center space-x-2 transition-all ${
              isYes
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white border border-neutral-300 text-black hover:bg-neutral-100'
            }`}
          >
            <Check className="w-5 h-5 stroke-[2.5]" />
            <span>{tr('Yes')}</span>
          </button>
          <button
            type="button"
            onClick={() => onChange(false)}
            className={`flex-1 py-3 px-5 sm:px-6 rounded-2xl text-sm sm:text-base font-bold flex items-center justify-center space-x-2 transition-all ${
              isNo
                ? 'bg-black text-white shadow-sm'
                : 'bg-white border border-neutral-300 text-black hover:bg-neutral-100'
            }`}
          >
            <span>{tr('No')}</span>
          </button>
        </div>
      );
    }

    case 'duration': {
      const numValue = value !== undefined && value !== null ? value : '';
      return (
        <div className="flex items-center space-x-3">
          <input
            type="number"
            step="0.1"
            min="0"
            placeholder="0"
            value={numValue}
            onChange={(e) => onChange(e.target.value === '' ? null : parseFloat(e.target.value))}
            className="w-36 sm:w-44 py-2.5 px-4 text-base sm:text-lg font-mono font-bold bg-white border border-neutral-300 rounded-2xl text-black outline-none focus:ring-2 focus:ring-[#b85d2b]"
          />
          <span className="text-sm sm:text-base font-bold text-neutral-600">
            {metric.unit ? trDynamic(metric.unit) : tr('hrs / mins')}
          </span>
        </div>
      );
    }

    case 'number': {
      const numValue = value !== undefined && value !== null ? value : '';
      return (
        <div className="flex items-center space-x-3">
          <input
            type="number"
            placeholder="0"
            value={numValue}
            onChange={(e) => onChange(e.target.value === '' ? null : parseFloat(e.target.value))}
            className="w-36 sm:w-44 py-2.5 px-4 text-base sm:text-lg font-mono font-bold bg-white border border-neutral-300 rounded-2xl text-black outline-none focus:ring-2 focus:ring-[#b85d2b]"
          />
          {metric.unit && (
            <span className="text-sm sm:text-base font-bold text-neutral-600">{metric.unit}</span>
          )}
        </div>
      );
    }

    case 'counter': {
      const count = typeof value === 'number' ? value : 0;
      return (
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => onChange(Math.max(0, count - 1))}
            className="w-12 h-12 rounded-2xl bg-white border border-neutral-300 text-black flex items-center justify-center hover:bg-neutral-100 active:scale-95 transition-all shadow-xs"
          >
            <Minus className="w-5 h-5" />
          </button>
          <span className="text-xl font-mono font-black min-w-10 text-center text-black">
            {count}
          </span>
          <button
            type="button"
            onClick={() => onChange(count + 1)}
            className="w-12 h-12 rounded-2xl bg-[#b85d2b] text-white flex items-center justify-center hover:bg-[#a24f22] active:scale-95 transition-all shadow-xs"
          >
            <Plus className="w-5 h-5" />
          </button>
          {metric.unit && (
            <span className="text-sm font-semibold text-neutral-600 ml-1">{metric.unit}</span>
          )}
        </div>
      );
    }

    case 'multiple_choice': {
      const options = metric.options || ['Option A', 'Option B'];
      return (
        <div className="flex flex-wrap gap-2.5">
          {options.map((opt) => {
            const isSelected = value === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => onChange(opt)}
                className={`py-2.5 px-4.5 rounded-2xl text-sm font-bold transition-all ${
                  isSelected
                    ? 'bg-[#b85d2b] text-white shadow-xs'
                    : 'bg-white border border-neutral-300 text-black hover:bg-neutral-100'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      );
    }

    case 'text':
    default: {
      return (
        <input
          type="text"
          placeholder={tr('Brief observation...')}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="w-full py-2.5 px-4 text-base bg-white border border-neutral-300 rounded-2xl text-black outline-none focus:ring-2 focus:ring-[#b85d2b]"
        />
      );
    }
  }
};
