import React, { useState } from 'react';
import type { FullReviewReport } from '../../types/review';
import {
  Calendar,
  Zap,
  Brain,
  Moon,
  Activity,
  Trash2,
  ChevronRight,
  Sparkles,
  TrendingUp,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

interface HistoricalReviewsViewProps {
  reviews: FullReviewReport[];
  onSelectReview: (review: FullReviewReport) => void;
  onDeleteReview: (id: string) => void;
}

export const HistoricalReviewsView: React.FC<HistoricalReviewsViewProps> = ({
  reviews,
  onSelectReview,
  onDeleteReview,
}) => {
  const { tr, trDynamic } = useI18n();
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);

  if (reviews.length === 0) {
    return (
      <div className="py-20 text-center rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 p-8 space-y-3 shadow-xs">
        <Clock className="w-12 h-12 text-neutral-400 mx-auto" />
        <h3 className="font-black text-xl text-black">
          {tr('No Historical Reviews Saved Yet')}
        </h3>
        <p className="text-xs sm:text-sm text-neutral-600 font-mono max-w-md mx-auto">
          {tr('Generate a review for any period and click ')}
          <strong>"{tr('Save Review')}"</strong>
          {tr(' to accumulate historical system comparisons.')}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 animate-in fade-in duration-200 pb-16">
      {/* Longitudinal Trends Header */}
      <div className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
            {tr('Historical System Telemetry')}
          </span>
          <h3 className="font-black text-2xl sm:text-3xl text-black mt-0.5">
            {tr('Saved Reviews & Multi-Period Trends')}
          </h3>
          <p className="text-xs sm:text-sm text-neutral-600 font-mono mt-0.5">
            {tr('Compare period-over-period system iterations to observe how variables shift over months.')}
          </p>
        </div>

        {/* High-Level Longitudinal Insights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs text-neutral-600 uppercase font-mono font-bold">{tr('Total Reviews')}</span>
            <p className="text-2xl font-black text-black font-mono">
              {tr('{n} saved', { n: reviews.length })}
            </p>
            <span className="text-xs text-neutral-500 font-mono">{tr('longitudinal iterations')}</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs text-neutral-600 uppercase font-mono font-bold">{tr('System Stability')}</span>
            <p className="text-2xl font-black text-emerald-700 font-mono">
              {tr('{n}% stable', {
                n: Math.round(
                  (reviews.filter((r) => r.reflections?.overloadStatus === 'stable').length /
                    reviews.length) *
                    100
                ),
              })}
            </p>
            <span className="text-xs text-neutral-500 font-mono">{tr('overload avoidance')}</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs text-neutral-600 uppercase font-mono font-bold">{tr('Core Decisions')}</span>
            <p className="text-2xl font-black text-[#b85d2b] font-mono">
              {reviews.filter((r) => r.decision?.nextAction === 'modify_one_variable').length}
            </p>
            <span className="text-xs text-neutral-500 font-mono">{tr('single-variable adjustments')}</span>
          </div>
        </div>
      </div>

      {/* List of Saved Reviews */}
      <div className="space-y-4">
        <h4 className="font-black text-lg text-black px-1">
          {tr('Review Log ({n})', { n: reviews.length })}
        </h4>

        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              onClick={() => onSelectReview(rev)}
              className="p-5 sm:p-6 rounded-[28px] bg-white text-black border border-neutral-300 shadow-xs hover:border-neutral-400 transition-all cursor-pointer space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-300/80 pb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-xl bg-[#f4f4f6] border border-neutral-300 flex items-center justify-center text-[#b85d2b] font-bold text-sm">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-black text-base text-black">
                      {trDynamic(rev.period.label)}
                    </h5>
                    <span className="text-xs text-neutral-600 font-mono">
                      {tr('{start} to {end}', { start: rev.period.startDate, end: rev.period.endDate })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(tr('Delete this saved review?'))) {
                        onDeleteReview(rev.id);
                      }
                    }}
                    className="p-2 rounded-xl text-neutral-500 hover:text-red-600 hover:bg-neutral-200 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <span className="p-2 rounded-xl text-black">
                    <ChevronRight className="w-5 h-5" />
                  </span>
                </div>
              </div>

              {/* Metrics Summary Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs sm:text-sm font-mono">
                <div className="flex items-center space-x-2 text-black">
                  <Zap className="w-4 h-4 text-[#b85d2b] shrink-0" />
                  <span>
                    {tr('Energy')}:{' '}
                    <strong>{rev.snapshot.avgEnergy !== null ? `${rev.snapshot.avgEnergy}/10` : '—'}</strong>
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-black">
                  <Brain className="w-4 h-4 text-indigo-700 shrink-0" />
                  <span>
                    {tr('Noise')}:{' '}
                    <strong>{rev.snapshot.avgNoise !== null ? `${rev.snapshot.avgNoise}/10` : '—'}</strong>
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-black">
                  <Moon className="w-4 h-4 text-sky-700 shrink-0" />
                  <span>
                    {tr('Sleep')}: <strong>{rev.snapshot.sleepDurationAvgFormatted || '7h 12m'}</strong>
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-black">
                  <Activity className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    {tr('Exercise')}: <strong>{tr('{n} sessions', { n: rev.snapshot.exerciseSessionsCount })}</strong>
                  </span>
                </div>
              </div>

              {/* Decision / One Variable Badge */}
              {rev.decision?.oneVariable && (
                <div className="p-3 rounded-xl bg-white border border-neutral-300 text-xs text-black flex items-center justify-between">
                  <span className="font-semibold text-neutral-600 font-mono">{tr('Single Variable Decided:')}</span>
                  <strong className="text-[#b85d2b] font-mono font-bold truncate ml-2">
                    "{trDynamic(rev.decision.oneVariable)}"
                  </strong>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
