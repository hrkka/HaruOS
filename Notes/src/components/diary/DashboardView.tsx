import React, { useState } from 'react';
import type { JournalEntry, SystemConfig } from '../../types/diary';
import {
  FlaskConical,
  Target,
  Clock,
  ArrowRight,
} from 'lucide-react';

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

  // Helper to extract series data for a metric
  const getMetricSeries = (metricId: string): { date: string; value: number | null }[] => {
    return filteredEntries.map((e) => {
      const val = e.metricValues[metricId];
      return {
        date: e.date.slice(5), // MM-DD
        value: typeof val === 'number' ? val : val === true ? 1 : val === false ? 0 : null,
      };
    });
  };

  const energySeries = getMetricSeries('metric-energy');
  const noiseSeries = getMetricSeries('metric-noise');
  const sleepSeries = getMetricSeries('metric-sleep-duration');

  // Scaled SVG line chart component for MacBook Pro resolution
  const renderLineChart = (
    title: string,
    icon: string,
    series: { date: string; value: number | null }[],
    minVal: number,
    maxVal: number,
    colorClass: string,
    unit: string = ''
  ) => {
    const validPoints = series.filter((p) => p.value !== null);
    if (validPoints.length === 0) {
      return (
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-center items-center h-64 text-neutral-400 text-sm">
          <span>{icon} No data recorded in the last {timeRangeDays} days</span>
        </div>
      );
    }

    const avg =
      validPoints.reduce((acc, p) => acc + (p.value || 0), 0) / validPoints.length;

    // SVG coordinates calibrated for wide display
    const width = 480;
    const height = 160;
    const padding = 24;

    const points = series.map((pt, idx) => {
      const x =
        padding + (idx / Math.max(1, series.length - 1)) * (width - 2 * padding);
      const val = pt.value !== null ? pt.value : minVal;
      const normalized = (val - minVal) / (maxVal - minVal || 1);
      const y = height - padding - normalized * (height - 2 * padding);
      return { x, y, pt };
    });

    const pathD = points.reduce((acc, curr, idx) => {
      return idx === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`;
    }, '');

    return (
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800/80 space-y-4 shadow-sm hover:shadow-md transition-all">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{icon}</span>
            <span className="font-extrabold text-base sm:text-lg text-neutral-900 dark:text-neutral-100 tracking-tight">
              {title}
            </span>
          </div>
          <div className="text-sm font-semibold text-neutral-500">
            Avg: <span className="font-extrabold text-base sm:text-xl text-neutral-900 dark:text-neutral-100">{avg.toFixed(1)}{unit}</span>
          </div>
        </div>

        {/* SVG Chart */}
        <div className="w-full overflow-hidden pt-2">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-36 sm:h-44 overflow-visible">
            {/* Guide lines */}
            <line
              x1={padding}
              y1={padding}
              x2={width - padding}
              y2={padding}
              stroke="currentColor"
              strokeDasharray="4 4"
              className="text-neutral-200 dark:text-neutral-800"
            />
            <line
              x1={padding}
              y1={height - padding}
              x2={width - padding}
              y2={height - padding}
              stroke="currentColor"
              strokeDasharray="4 4"
              className="text-neutral-200 dark:text-neutral-800"
            />

            {/* Line Path */}
            <path
              d={pathD}
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={colorClass}
            />

            {/* Data points */}
            {points.map((pt, i) => (
              <g key={i}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="5"
                  className={`${colorClass} fill-white dark:fill-[#1c1c1f] stroke-[3]`}
                />
              </g>
            ))}
          </svg>
        </div>

        {/* Date Labels */}
        <div className="flex justify-between text-xs text-neutral-400 px-3 font-mono font-medium">
          <span>{series[0]?.date}</span>
          <span>{series[Math.floor(series.length / 2)]?.date}</span>
          <span>{series[series.length - 1]?.date}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 h-full overflow-y-auto bg-neutral-50 dark:bg-[#141416] p-4 sm:p-8 lg:p-12 transition-colors duration-200">
      <div className="max-w-6xl xl:max-w-7xl mx-auto space-y-8 sm:space-y-10 pb-24">
        {/* Top Header - Sized for MacBook Pro */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/60 dark:border-neutral-800/80 pb-6">
          <div>
            <span className="text-xs sm:text-sm font-bold tracking-wider text-amber-600 dark:text-amber-400 uppercase">
              System Telemetry
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-neutral-900 dark:text-neutral-100 tracking-tight mt-1">
              How is my system doing?
            </h2>
            <p className="text-sm sm:text-base text-neutral-500 dark:text-neutral-400 mt-1">
              Observing patterns and conditions • Not a productivity score
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {/* Range Toggle */}
            <div className="flex items-center p-1.5 rounded-2xl bg-white dark:bg-[#1c1c1f] border border-neutral-200 dark:border-neutral-700/80 shadow-xs">
              {[
                { days: 7, label: '7 Days' },
                { days: 14, label: '14 Days' },
                { days: 30, label: '30 Days' },
              ].map((r) => (
                <button
                  key={r.days}
                  onClick={() => setTimeRangeDays(r.days as any)}
                  className={`py-1.5 px-3.5 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    timeRangeDays === r.days
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <button
              onClick={onNavigateToNewEntry}
              className="py-2.5 px-5 sm:px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-sm transition-all shadow-md flex items-center space-x-2"
            >
              <span>+ Check-in</span>
            </button>
          </div>
        </div>

        {/* RESUME POINT BANNER (Mentally Close Loops) */}
        {latestShutdownEntry?.shutdown?.resumePoint && (
          <div className="p-6 sm:p-7 rounded-3xl bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200/80 dark:border-indigo-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                <Clock className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Last Saved Resume Point
                </span>
                <p className="text-base sm:text-xl font-bold text-neutral-900 dark:text-neutral-100">
                  "{latestShutdownEntry.shutdown.resumePoint}"
                </p>
                <span className="text-xs text-neutral-400">
                  Saved during evening shutdown on {latestShutdownEntry.date}
                </span>
              </div>
            </div>
            <button
              onClick={onNavigateToNewEntry}
              className="py-2.5 px-5 rounded-2xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition-colors shrink-0 shadow-xs"
            >
              Resume Today
            </button>
          </div>
        )}

        {/* TELEMETRY CHARTS GRID (2 Wide Columns on Desktop, 1 on Mobile) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Energy */}
          {renderLineChart(
            'Energy (Physiological Stamina)',
            '⚡',
            energySeries,
            1,
            10,
            'text-amber-500',
            '/10'
          )}

          {/* Mental Noise */}
          {renderLineChart(
            'Mental Noise (Chatter / Anxiety)',
            '🧠',
            noiseSeries,
            1,
            10,
            'text-purple-500',
            '/10'
          )}

          {/* Sleep Duration */}
          {renderLineChart(
            'Sleep Duration',
            '😴',
            sleepSeries,
            4,
            10,
            'text-blue-500',
            'h'
          )}

          {/* Exercise / Movement Summary */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-4 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">🏃</span>
                <span className="font-extrabold text-base sm:text-lg text-neutral-900 dark:text-neutral-100 tracking-tight">
                  Movement / Physical Vitality
                </span>
              </div>
              <span className="text-sm font-semibold text-neutral-500">
                Last {timeRangeDays} days
              </span>
            </div>

            {/* Daily Movement Dots */}
            <div className="grid grid-cols-7 gap-2.5 sm:gap-3 pt-3">
              {filteredEntries.slice(-14).map((entry) => {
                const exercised = entry.metricValues['metric-exercise'] === true;
                return (
                  <div
                    key={entry.id}
                    title={`${entry.date}: ${exercised ? 'Movement recorded' : 'Rest'}`}
                    className="flex flex-col items-center space-y-1.5"
                  >
                    <div
                      className={`w-11 sm:w-14 h-11 sm:h-14 rounded-2xl flex items-center justify-center text-sm sm:text-base font-extrabold transition-all ${
                        exercised
                          ? 'bg-emerald-500 text-white shadow-xs'
                          : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400'
                      }`}
                    >
                      {exercised ? '✓' : '—'}
                    </div>
                    <span className="text-xs text-neutral-400 font-mono font-medium">
                      {entry.date.slice(8)}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="text-xs sm:text-sm text-neutral-400 pt-2">
              Movement is telemetry for vitality, not a strict streak.
            </p>
          </div>
        </div>

        {/* SYSTEM RADAR: ACTIVE EXPERIMENTS & PROJECTS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Experiments */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800/80 pb-3">
              <div className="flex items-center space-x-2.5">
                <FlaskConical className="w-5 h-5 text-emerald-500" />
                <h4 className="font-extrabold text-base sm:text-lg text-neutral-900 dark:text-neutral-100">
                  Active Hypotheses
                </h4>
              </div>
              <span className="text-xs font-bold text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-2.5 py-1 rounded-full">
                {activeExperiments.length} Testing
              </span>
            </div>

            {activeExperiments.length === 0 ? (
              <p className="text-sm text-neutral-400 py-4">No active experiments currently running.</p>
            ) : (
              activeExperiments.map((exp) => (
                <div
                  key={exp.id}
                  className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-700/60 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm sm:text-base text-neutral-900 dark:text-neutral-100">
                      {exp.icon} {exp.name}
                    </span>
                    {exp.reviewDate && (
                      <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-0.5 rounded-full">
                        Review: {exp.reviewDate}
                      </span>
                    )}
                  </div>
                  {exp.hypothesis && (
                    <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 italic">
                      "{exp.hypothesis}"
                    </p>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Active Projects */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800/80 pb-3">
              <div className="flex items-center space-x-2.5">
                <Target className="w-5 h-5 text-blue-500" />
                <h4 className="font-extrabold text-base sm:text-lg text-neutral-900 dark:text-neutral-100">
                  Active Projects
                </h4>
              </div>
              <span className="text-xs font-bold text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-2.5 py-1 rounded-full">
                {activeProjects.length} Active
              </span>
            </div>

            {activeProjects.length === 0 ? (
              <p className="text-sm text-neutral-400 py-4">No active projects.</p>
            ) : (
              activeProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-700/60 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm sm:text-base text-neutral-900 dark:text-neutral-100">
                      {proj.icon} {proj.name}
                    </span>
                  </div>
                  {proj.description && (
                    <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
                      {proj.description}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* REVIEW CALLOUT */}
        <div className="p-6 sm:p-8 rounded-3xl bg-neutral-100 dark:bg-[#1c1c1f] border border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="font-extrabold text-base sm:text-lg text-neutral-900 dark:text-neutral-100">
              Weekly Observation & System Tuning
            </h4>
            <p className="text-xs sm:text-sm text-neutral-500">
              Review your conditions and pick the ONE important change for the next iteration.
            </p>
          </div>
          <button
            onClick={onNavigateToReviews}
            className="py-3 px-6 rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-bold text-sm hover:opacity-90 transition-opacity shrink-0 flex items-center space-x-2 shadow-sm"
          >
            <span>Start Review</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
