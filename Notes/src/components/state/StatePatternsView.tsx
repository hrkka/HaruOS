import React, { useMemo } from 'react';
import type { StateConfig, StateCheckin } from '../../types/state';
import {
  analyzePatterns,
} from '../../services/stateStorage';
import {
  loadJournalEntries,
} from '../../services/diaryStorage';
import {
  BarChart3,
  Brain,
  Zap,
  Clock,
  Compass,
  Sparkles,
  Info,
  Calendar,
  Activity,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

interface StatePatternsViewProps {
  config: StateConfig;
  checkins: StateCheckin[];
}

export const StatePatternsView: React.FC<StatePatternsViewProps> = ({
  config,
  checkins,
}) => {
  const { tr, trDynamic, language } = useI18n();
  const observations = useMemo(() => analyzePatterns(language), [checkins, language]);
  const journalEntries = useMemo(() => loadJournalEntries(), []);

  // Compute Time of Day averages for visual bar chart
  const timeOfDayStats = useMemo(() => {
    const buckets: Record<
      'morning' | 'afternoon' | 'evening' | 'night',
      { energySum: number; energyCount: number; noiseSum: number; noiseCount: number }
    > = {
      morning: { energySum: 0, energyCount: 0, noiseSum: 0, noiseCount: 0 },
      afternoon: { energySum: 0, energyCount: 0, noiseSum: 0, noiseCount: 0 },
      evening: { energySum: 0, energyCount: 0, noiseSum: 0, noiseCount: 0 },
      night: { energySum: 0, energyCount: 0, noiseSum: 0, noiseCount: 0 },
    };

    checkins.forEach((c) => {
      const tod = c.timeOfDay;
      if (tod && buckets[tod]) {
        if (typeof c.energy === 'number') {
          buckets[tod].energySum += c.energy;
          buckets[tod].energyCount += 1;
        }
        if (typeof c.mentalNoise === 'number') {
          buckets[tod].noiseSum += c.mentalNoise;
          buckets[tod].noiseCount += 1;
        }
      }
    });

    return [
      {
        key: 'morning',
        label: tr('Morning'),
        timeRange: '05:00 - 11:59',
        avgEnergy:
          buckets.morning.energyCount > 0
            ? Number((buckets.morning.energySum / buckets.morning.energyCount).toFixed(1))
            : null,
        avgNoise:
          buckets.morning.noiseCount > 0
            ? Number((buckets.morning.noiseSum / buckets.morning.noiseCount).toFixed(1))
            : null,
        n: Math.max(buckets.morning.energyCount, buckets.morning.noiseCount),
      },
      {
        key: 'afternoon',
        label: tr('Afternoon'),
        timeRange: '12:00 - 17:59',
        avgEnergy:
          buckets.afternoon.energyCount > 0
            ? Number((buckets.afternoon.energySum / buckets.afternoon.energyCount).toFixed(1))
            : null,
        avgNoise:
          buckets.afternoon.noiseCount > 0
            ? Number((buckets.afternoon.noiseSum / buckets.afternoon.noiseCount).toFixed(1))
            : null,
        n: Math.max(buckets.afternoon.energyCount, buckets.afternoon.noiseCount),
      },
      {
        key: 'evening',
        label: tr('Evening'),
        timeRange: '18:00 - 22:59',
        avgEnergy:
          buckets.evening.energyCount > 0
            ? Number((buckets.evening.energySum / buckets.evening.energyCount).toFixed(1))
            : null,
        avgNoise:
          buckets.evening.noiseCount > 0
            ? Number((buckets.evening.noiseSum / buckets.evening.noiseCount).toFixed(1))
            : null,
        n: Math.max(buckets.evening.energyCount, buckets.evening.noiseCount),
      },
      {
        key: 'night',
        label: tr('Night'),
        timeRange: '23:00 - 04:59',
        avgEnergy:
          buckets.night.energyCount > 0
            ? Number((buckets.night.energySum / buckets.night.energyCount).toFixed(1))
            : null,
        avgNoise:
          buckets.night.noiseCount > 0
            ? Number((buckets.night.noiseSum / buckets.night.noiseCount).toFixed(1))
            : null,
        n: Math.max(buckets.night.energyCount, buckets.night.noiseCount),
      },
    ];
  }, [checkins, language]);

  // Compute state distribution
  const stateCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    checkins.forEach((c) => {
      const ids =
        Array.isArray(c.stateIds) && c.stateIds.length > 0
          ? c.stateIds
          : c.stateId
          ? [c.stateId]
          : [];
      ids.forEach((sid) => {
        counts[sid] = (counts[sid] || 0) + 1;
      });
    });

    return Object.entries(counts)
      .map(([stateId, count]) => {
        const stateOpt = config.states.find((s) => s.id === stateId);
        return {
          id: stateId,
          name: stateOpt?.name || stateId,
          emoji: stateOpt?.emoji || '⏱️',
          count,
          percentage: Math.round((count / Math.max(1, checkins.length)) * 100),
        };
      })
      .sort((a, b) => b.count - a.count);
  }, [checkins, config.states]);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-300">
        <div>
          <span className="text-xs font-mono font-bold tracking-wider uppercase text-[#b85d2b]">
            {tr('Neutral Longitudinal Analysis')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-black tracking-tight mt-0.5">
            {tr('Patterns & Correlations')}
          </h2>
        </div>

        <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white text-xs text-neutral-800 border border-neutral-300 shadow-xs font-mono">
          <Activity className="w-4 h-4 text-[#b85d2b]" />
          <span>{tr('Total Telemetry:')} <strong className="text-black">n = {checkins.length} {tr('snapshots')}</strong></span>
        </div>
      </div>

      {/* Core Philosophy Notice */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-neutral-300 flex items-start space-x-3.5 shadow-xs text-black">
        <Info className="w-5 h-5 text-[#b85d2b] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-neutral-800 leading-relaxed font-medium">
          <strong className="text-black font-bold">
            {tr('Statistical Principle: Observe first. Interpret later.')}
          </strong>{' '}
          {tr('Observations express recorded mathematical associations, not direct causation. Sample sizes (')}
          <span className="font-mono italic">n</span>
          {tr(') reflect accumulated data points.')}
        </div>
      </div>

      {/* Descriptive Statistical Observations */}
      <div className="space-y-4">
        <h3 className="font-extrabold text-base sm:text-lg text-black flex items-center space-x-2">
          <Compass className="w-5 h-5 text-[#b85d2b]" />
          <span>{tr('Descriptive Observations')}</span>
        </h3>

        <div className="grid grid-cols-1 gap-4">
          {observations.map((obs) => (
            <div
              key={obs.id}
              className="p-6 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
                  {obs.title}
                </span>
                <span className="font-mono text-xs text-black font-bold px-2.5 py-1 rounded-lg bg-[#f4f4f6] border border-neutral-300">
                  n = {obs.sampleSize}
                </span>
              </div>

              <p className="text-base sm:text-lg font-bold text-black leading-relaxed">
                "{obs.observation}"
              </p>

              {obs.metricComparison && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-3.5 rounded-2xl bg-[#f4f4f6] border border-neutral-300">
                    <span className="text-xs text-neutral-600 block font-bold">
                      {obs.metricComparison.groupA.label}
                    </span>
                    <div className="flex items-baseline justify-between mt-1">
                      <span className="font-black text-lg text-black font-mono">
                        {obs.metricComparison.groupA.value}
                      </span>
                      <span className="text-xs font-mono text-neutral-500">
                        n = {obs.metricComparison.groupA.n}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#f4f4f6] border border-neutral-300">
                    <span className="text-xs text-neutral-600 block font-bold">
                      {obs.metricComparison.groupB.label}
                    </span>
                    <div className="flex items-baseline justify-between mt-1">
                      <span className="font-black text-lg text-black font-mono">
                        {obs.metricComparison.groupB.value}
                      </span>
                      <span className="text-xs font-mono text-neutral-500">
                        n = {obs.metricComparison.groupB.n}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Telemetry Visual Distribution: Time of Day Comparison */}
      <div className="p-6 sm:p-7 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-300 pb-3">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
              {tr('Diurnal Pattern')}
            </span>
            <h3 className="font-extrabold text-base sm:text-lg text-black">
              {tr('Average Energy & Mental Noise by Time of Day')}
            </h3>
          </div>
          <span className="text-xs font-mono text-neutral-600">{tr('Scale: 1 – 10')}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {timeOfDayStats.map((slot) => (
            <div
              key={slot.key}
              className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-sm sm:text-base text-black">
                    {slot.label}
                  </h4>
                  <span className="text-xs font-mono font-bold text-neutral-600">
                    n = {slot.n}
                  </span>
                </div>
                <p className="text-xs text-neutral-500 font-mono">{slot.timeRange}</p>
              </div>

              {slot.n === 0 ? (
                <p className="text-xs text-neutral-400 italic py-3">{tr('No data recorded')}</p>
              ) : (
                <div className="space-y-3">
                  {/* Energy Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-neutral-700 flex items-center space-x-1">
                        <Zap className="w-3 h-3 text-[#b85d2b]" />
                        <span>{tr('Energy')}</span>
                      </span>
                      <span className="font-mono font-black text-black">
                        {slot.avgEnergy !== null ? `${slot.avgEnergy}/10` : '—'}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-neutral-200 overflow-hidden">
                      <div
                        className="h-full bg-[#b85d2b] rounded-full"
                        style={{ width: `${((slot.avgEnergy || 0) / 10) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Noise Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-neutral-700 flex items-center space-x-1">
                        <Brain className="w-3 h-3 text-black" />
                        <span>{tr('Mental Noise')}</span>
                      </span>
                      <span className="font-mono font-black text-black">
                        {slot.avgNoise !== null ? `${slot.avgNoise}/10` : '—'}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-neutral-200 overflow-hidden">
                      <div
                        className="h-full bg-black rounded-full"
                        style={{ width: `${((slot.avgNoise || 0) / 10) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* State Frequency Distribution */}
      <div className="p-6 sm:p-7 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-neutral-300 pb-3">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
              {tr('State Distribution')}
            </span>
            <h3 className="font-extrabold text-base sm:text-lg text-black">
              {tr('Recorded Frequency of States')}
            </h3>
          </div>
          <span className="text-xs text-neutral-600 font-mono">{tr('Proportion of all snapshots')}</span>
        </div>

        <div className="space-y-3">
          {stateCounts.map((item) => (
            <div key={item.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-bold text-black flex items-center space-x-2">
                  <span className="text-base">{item.emoji}</span>
                  <span>{trDynamic(item.name)}</span>
                </span>
                <span className="font-mono text-xs font-bold text-neutral-700">
                  {tr('{count} snapshots ({pct}%)', { count: item.count, pct: item.percentage })}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#f4f4f6] border border-neutral-300 overflow-hidden">
                <div
                  className="h-full bg-[#b85d2b] rounded-full transition-all duration-300"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
