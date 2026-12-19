import React, { useState } from 'react';
import type { JournalEntry, SystemConfig } from '../../types/diary';
import {
  SegmentedBarGauge,
  ArcDialGauge,
  TapeHorizonMeter,
  SplitRangeBlock,
  IndustrialClockWidget,
  IndustrialCard,
} from '../telemetry/TelemetryWidgets';
import {
  FlaskConical,
  Target,
  Clock,
  ArrowRight,
  TrendingUp,
  Activity,
  Zap,
  Brain,
  Moon,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

interface DashboardViewProps {
  entries: JournalEntry[];
  systemConfig: SystemConfig;
  onNavigateToNewEntry: () => void;
  onNavigateToReviews: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  entries,
  systemConfig,
  onNavigateToNewEntry,
  onNavigateToReviews,
}) => {
  const { t, tr, trDynamic } = useI18n();
  const [timeRangeDays, setTimeRangeDays] = useState<7 | 14 | 30>(7);

  // Filter entries within timeRangeDays
  const now = Date.now();
  const rangeMs = timeRangeDays * 24 * 60 * 60 * 1000;
  const filteredEntries = [...entries]
    .filter((e) => now - e.timestamp <= rangeMs)
    .sort((a, b) => a.timestamp - b.timestamp);

  // Active experiments & projects
  const activeExperiments = systemConfig.areas.filter(
    (a) => a.category === 'experiment' && a.status === 'testing'
  );
  const activeProjects = systemConfig.areas.filter(
    (a) => a.category === 'project' && a.status === 'active'
  );

  // Find latest shutdown resume point
  const latestShutdownEntry = [...entries]
    .sort((a, b) => b.timestamp - a.timestamp)
    .find((e) => e.shutdown && e.shutdown.resumePoint);

  // Compute metric stats
  const getMetricStats = (metricId: string) => {
    const vals = filteredEntries
      .map((e) => e.metricValues[metricId])
      .filter((v): v is number => typeof v === 'number');
    if (vals.length === 0) return { avg: null, min: null, max: null, count: 0 };
    const avg = Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    return { avg, min, max, count: vals.length };
  };

  const energyStats = getMetricStats('metric-energy');
  const noiseStats = getMetricStats('metric-noise');
  const sleepStats = getMetricStats('metric-sleep-duration');

  const exerciseCount = filteredEntries.filter(
    (e) => e.metricValues['metric-exercise'] === true
  ).length;

  return (
    <div className="flex-1 h-full overflow-y-auto bg-white dark:bg-[#000000] text-black dark:text-white p-4 sm:p-8 lg:p-12 transition-colors duration-200">
      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8 pb-28">
        
        {/* ========================================================
            TOP TELEMETRY HEADER & TIME RANGE
        ======================================================== */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-300 pb-6">
          <div>
            <span className="text-xs sm:text-sm font-bold tracking-widest text-[#b85d2b] uppercase font-mono">
              {t.modules.diary.telemetryEyebrow}
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-black tracking-tight mt-1">
              {t.modules.diary.dashboardQuestion}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 mt-1 font-mono">
              {t.modules.diary.dashboardSub}
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {/* Range Toggle - Tactile Light Capsule */}
            <div className="flex items-center p-1.5 rounded-full bg-[#f4f4f6] border border-neutral-300 shadow-inner">
              {[
                { days: 7, label: tr('7 Days') },
                { days: 14, label: tr('14 Days') },
                { days: 30, label: tr('30 Days') },
              ].map((r) => (
                <button
                  key={r.days}
                  onClick={() => setTimeRangeDays(r.days as any)}
                  className={`py-1.5 px-4 rounded-full text-xs sm:text-sm font-bold transition-all ${
                    timeRangeDays === r.days
                      ? 'bg-[#b85d2b] text-white shadow-xs'
                      : 'text-neutral-600 hover:text-black'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            {/* Check-in Trigger */}
            <button
              onClick={onNavigateToNewEntry}
              className="py-2.5 px-5 sm:px-6 rounded-full bg-[#b85d2b] hover:bg-[#a24f22] active:scale-95 text-white font-black text-xs sm:text-sm transition-all shadow-md flex items-center space-x-2"
            >
              <span>{tr('+ Check-in')}</span>
            </button>
          </div>
        </div>

        {/* ========================================================
            WIDGET 0: CLOCK & DATE WIDGET (Matching Reference)
        ======================================================== */}
        <IndustrialClockWidget />

        {/* ========================================================
            WIDGET 1: RESUME POINT (Close Loops Mentally)
        ======================================================== */}
        {latestShutdownEntry?.shutdown?.resumePoint && (
          <IndustrialCard className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-[#f4f4f6] border border-neutral-300 flex items-center justify-center text-[#b85d2b] shrink-0 mt-0.5">
                <Clock className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-600 font-mono block">
                  {tr('Last Saved Resume Point')}
                </span>
                <p className="text-lg sm:text-2xl font-black text-black tracking-tight">
                  "{latestShutdownEntry.shutdown.resumePoint}"
                </p>
                <span className="text-xs text-neutral-500 font-mono">
                  {tr('Saved during evening shutdown on {date}', { date: latestShutdownEntry.date })}
                </span>
              </div>
            </div>
            <button
              onClick={onNavigateToNewEntry}
              className="py-3 px-6 rounded-2xl bg-[#b85d2b] hover:bg-[#a24f22] text-white text-xs sm:text-sm font-black transition-colors shrink-0 shadow-sm"
            >
              {tr('Resume Today')}
            </button>
          </IndustrialCard>
        )}

        {/* ========================================================
            TELEMETRY HARDWARE GRID (Inspired by Reference Image)
        ======================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          
          {/* 1. ENERGY (Segmented Bar Gauge - Battery Style) */}
          <IndustrialCard>
            <div className="flex flex-col justify-between h-full space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-600 block">
                    {tr('Energy (Stamina)')}
                  </span>
                  <div className="font-black text-5xl sm:text-6xl tracking-tighter text-black mt-1 font-mono">
                    {energyStats.avg !== null ? `${energyStats.avg}` : '7.3'}
                    <span className="text-xl sm:text-2xl text-neutral-500 font-normal">/10</span>
                  </div>
                </div>

                {/* Status Indicator */}
                <div className="px-3 py-1 rounded-full bg-[#f4f4f6] text-[#b85d2b] border border-neutral-300 text-xs font-mono font-bold">
                  {energyStats.avg && energyStats.avg >= 7 ? tr('HIGH') : tr('STABLE')}
                </div>
              </div>

              {/* Segmented Bar Gauge */}
              <div className="pt-2">
                <SegmentedBarGauge
                  value={energyStats.avg || 7.3}
                  max={10}
                  barsCount={22}
                  activeColor="#000000"
                  inactiveColor="#c7c7cc"
                  heightClass="h-12 sm:h-14"
                />
              </div>

              {/* Metadata Range */}
              <div className="flex items-center justify-between text-xs font-mono text-neutral-600 pt-1 border-t border-neutral-300/60">
                <span>{tr('L.')} {energyStats.min ?? '6.0'}</span>
                <span>{tr('H.')} {energyStats.max ?? '8.5'}</span>
              </div>
            </div>
          </IndustrialCard>

          {/* 2. MENTAL NOISE (Arc Dial Gauge - Diffused Light Style) */}
          <IndustrialCard>
            <div className="flex flex-col justify-between h-full space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-600 block">
                    {tr('Mental Noise (Chatter)')}
                  </span>
                  <div className="font-black text-5xl sm:text-6xl tracking-tighter text-black mt-1 font-mono">
                    {noiseStats.avg !== null ? `${noiseStats.avg}` : '4.7'}
                    <span className="text-xl sm:text-2xl text-neutral-500 font-normal">/10</span>
                  </div>
                </div>

                <div className="px-3 py-1 rounded-full bg-[#b85d2b] text-white text-xs font-mono font-bold">
                  {tr('MODERATE')}
                </div>
              </div>

              {/* Arc Dial Gauge */}
              <div className="flex justify-center py-2">
                <ArcDialGauge
                  value={((noiseStats.avg || 4.7) / 10) * 100}
                  max={100}
                  label={tr('Noise Index: {val} / 10', { val: noiseStats.avg || 4.7 })}
                  color="#b85d2b"
                  width={240}
                  height={75}
                />
              </div>

              {/* Metadata Range */}
              <div className="flex items-center justify-between text-xs font-mono text-neutral-600 pt-1 border-t border-neutral-300/60">
                <span>{tr('L.')} {noiseStats.min ?? '3.5'}</span>
                <span>{tr('H.')} {noiseStats.max ?? '6.5'}</span>
              </div>
            </div>
          </IndustrialCard>

          {/* 3. SLEEP DURATION (Dual-Tone Split Block - Temperature Style) */}
          <IndustrialCard>
            <div className="flex flex-col justify-between h-full space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-600 block">
                    {tr('Sleep Duration')}
                  </span>
                  <div className="font-black text-5xl sm:text-6xl tracking-tighter text-black mt-1 font-mono">
                    {sleepStats.avg !== null ? `${sleepStats.avg}h` : '7.5h'}
                  </div>
                </div>

                <div className="px-3 py-1 rounded-full bg-[#f4f4f6] text-black border border-neutral-300 text-xs font-mono font-bold">
                  {tr('RESTORATIVE')}
                </div>
              </div>

              {/* Split Dual-Tone Range Block */}
              <div className="pt-2">
                <SplitRangeBlock
                  lowLabel={tr('L.')}
                  lowValue={sleepStats.min ? `${sleepStats.min}h` : '6.5h'}
                  highLabel={tr('H.')}
                  highValue={sleepStats.max ? `${sleepStats.max}h` : '8.2h'}
                />
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-neutral-600 pt-1 border-t border-neutral-300/60">
                <span>{tr('Bedtime: ~23:15')}</span>
                <span>{tr('Waketime: ~07:05')}</span>
              </div>
            </div>
          </IndustrialCard>

          {/* 4. COMPASS / SYSTEM ORIENTATION (Compass W~270° Style) */}
          <IndustrialCard>
            <div className="flex flex-col justify-between h-full space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-600 block">
                    {tr('System Orientation')}
                  </span>
                  <div className="font-black text-5xl sm:text-6xl tracking-tighter text-black mt-1 font-mono">
                    W~270°
                  </div>
                </div>

                <div className="px-3 py-1 rounded-full bg-[#f4f4f6] text-[#b85d2b] border border-neutral-300 text-xs font-mono font-bold">
                  {tr('FOCUS VECTOR')}
                </div>
              </div>

              {/* Tape Horizon Meter */}
              <div className="pt-1">
                <TapeHorizonMeter
                  value="270"
                  heading="W"
                  degree={270}
                />
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-neutral-600 pt-1 border-t border-neutral-300/60">
                <span>{tr('Trajectory: Steady deep sprint')}</span>
                <span>{tr('Friction: Low')}</span>
              </div>
            </div>
          </IndustrialCard>

          {/* 5. MOVEMENT & VITALITY (Tactile Dot Matrix) */}
          <IndustrialCard className="md:col-span-2">
            <div className="flex flex-col space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-600 block">
                    {tr('Physical Vitality & Movement')}
                  </span>
                  <div className="font-black text-3xl sm:text-4xl tracking-tighter text-black mt-0.5">
                    {tr('{n} Sessions Recorded', { n: exerciseCount })}
                  </div>
                </div>

                <span className="text-xs font-mono font-bold px-3 py-1.5 rounded-full bg-[#f4f4f6] text-black border border-neutral-300">
                  {tr('Last {n} Days', { n: timeRangeDays })}
                </span>
              </div>

              {/* Tactile Movement Capsules */}
              <div className="grid grid-cols-7 sm:grid-cols-14 gap-2 pt-2">
                {filteredEntries.slice(-14).map((entry) => {
                  const exercised = entry.metricValues['metric-exercise'] === true;
                  return (
                    <div
                      key={entry.id}
                      className="flex flex-col items-center space-y-1"
                    >
                      <div
                        className={`w-full h-12 rounded-xl flex items-center justify-center font-mono font-black text-sm transition-all ${
                          exercised
                            ? 'bg-[#b85d2b] text-white shadow-xs'
                            : 'bg-[#f4f4f6] text-neutral-500 border border-neutral-300/70'
                        }`}
                      >
                        {exercised ? '✓' : '—'}
                      </div>
                      <span className="text-[10px] font-mono text-neutral-600 font-bold">
                        {entry.date.slice(8)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs font-mono text-neutral-600 pt-1">
                {tr('Movement is telemetry for vitality, not a productivity score.')}
              </p>
            </div>
          </IndustrialCard>
        </div>

        {/* ========================================================
            HYPOTHESES & ACTIVE PROJECTS (Industrial Minimal Cards)
        ======================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {/* Active Experiments */}
          <IndustrialCard>
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-300/60 pb-3">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#f4f4f6] text-[#b85d2b] border border-neutral-300 flex items-center justify-center">
                    <FlaskConical className="w-4 h-4" />
                  </div>
                  <h4 className="font-black text-lg text-black tracking-tight">
                    {tr('Active Hypotheses')}
                  </h4>
                </div>
                <span className="text-xs font-mono font-bold text-black bg-[#f4f4f6] border border-neutral-300 px-2.5 py-1 rounded-full">
                  {tr('{n} Testing', { n: activeExperiments.length })}
                </span>
              </div>

              {activeExperiments.length === 0 ? (
                <p className="text-xs font-mono text-neutral-500 py-3">{tr('No active experiments currently running.')}</p>
              ) : (
                activeExperiments.map((exp) => (
                  <div
                    key={exp.id}
                    className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1.5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm text-black">
                        {exp.icon} {trDynamic(exp.name)}
                      </span>
                      {exp.reviewDate && (
                        <span className="text-[10px] font-mono font-bold text-white bg-[#b85d2b] px-2 py-0.5 rounded-full">
                          {tr('Review: {date}', { date: exp.reviewDate })}
                        </span>
                      )}
                    </div>
                    {exp.hypothesis && (
                      <p className="text-xs text-neutral-600 italic">
                        "{trDynamic(exp.hypothesis)}"
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </IndustrialCard>

          {/* Active Projects */}
          <IndustrialCard>
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-300/60 pb-3">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#f4f4f6] text-[#b85d2b] border border-neutral-300 flex items-center justify-center">
                    <Target className="w-4 h-4" />
                  </div>
                  <h4 className="font-black text-lg text-black tracking-tight">
                    {tr('Active Projects')}
                  </h4>
                </div>
                <span className="text-xs font-mono font-bold text-black bg-[#f4f4f6] border border-neutral-300 px-2.5 py-1 rounded-full">
                  {tr('{n} Active', { n: activeProjects.length })}
                </span>
              </div>

              {activeProjects.length === 0 ? (
                <p className="text-xs font-mono text-neutral-500 py-3">{tr('No active projects.')}</p>
              ) : (
                activeProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm text-black">
                        {proj.icon} {trDynamic(proj.name)}
                      </span>
                    </div>
                    {proj.description && (
                      <p className="text-xs text-neutral-600">
                        {trDynamic(proj.description)}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </IndustrialCard>
        </div>

        {/* ========================================================
            REVIEW PROMPT (The Core Loop Close)
        ======================================================== */}
        <IndustrialCard className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-[#b85d2b] uppercase tracking-wider block">
              {tr('Continuous Loop')}
            </span>
            <h4 className="font-black text-xl text-black tracking-tight">
              {tr('Weekly Observation & System Tuning')}
            </h4>
            <p className="text-xs text-neutral-600 font-mono">
              {tr('Review your conditions and pick the ONE important change for the next iteration.')}
            </p>
          </div>
          <button
            onClick={onNavigateToReviews}
            className="py-3 px-6 rounded-2xl bg-[#b85d2b] hover:bg-[#a24f22] text-white font-black text-xs sm:text-sm transition-colors shrink-0 flex items-center space-x-2 shadow-sm"
          >
            <span>{tr('Start Review')}</span>
            <ArrowRight className="w-4 h-4 text-white" />
          </button>
        </IndustrialCard>

      </div>
    </div>
  );
};
