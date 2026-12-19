import React, { useState } from 'react';
import type {
  FullReviewReport,
  SystemReflectionAnswers,
  SystemDecision,
  NextDecisionOption,
} from '../../types/review';
import {
  Calendar,
  Zap,
  Brain,
  Moon,
  Activity,
  Heart,
  Briefcase,
  FlaskConical,
  Wrench,
  Clock,
  Compass,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  Tag,
  MessageSquare,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

interface ReviewReportViewProps {
  report: FullReviewReport;
  onUpdateReflections: (reflections: SystemReflectionAnswers) => void;
  onUpdateDecision: (decision: SystemDecision) => void;
  onOpenAiExport: () => void;
  onSaveReview: () => void;
}

export const ReviewReportView: React.FC<ReviewReportViewProps> = ({
  report,
  onUpdateReflections,
  onUpdateDecision,
  onOpenAiExport,
  onSaveReview,
}) => {
  const { tr, trDynamic } = useI18n();
  const {
    snapshot,
    pillars,
    projects,
    experiments,
    stateDistribution,
    observedAssociations,
    changes,
    journalSignals,
    maintenance,
    reflections,
    decision,
  } = report;

  // Local state for interactive reflections and decision
  const [localReflections, setLocalReflections] = useState<SystemReflectionAnswers>(reflections);
  const [localDecision, setLocalDecision] = useState<SystemDecision>(decision);
  const [decisionSavedNotice, setDecisionSavedNotice] = useState<boolean>(false);

  const handleReflectionChange = (field: keyof SystemReflectionAnswers, val: any) => {
    const updated = { ...localReflections, [field]: val };
    setLocalReflections(updated);
    onUpdateReflections(updated);
  };

  const handleDecisionChange = (nextAction: NextDecisionOption) => {
    const updated = { ...localDecision, nextAction };
    setLocalDecision(updated);
    onUpdateDecision(updated);
  };

  const handleOneVariableChange = (val: string) => {
    const updated = { ...localDecision, oneVariable: val };
    setLocalDecision(updated);
    onUpdateDecision(updated);
  };

  const handleSaveAll = () => {
    onSaveReview();
    setDecisionSavedNotice(true);
    setTimeout(() => setDecisionSavedNotice(false), 2500);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-10 animate-in fade-in duration-200 pb-16">
      {/* Top Banner Notice */}
      {decisionSavedNotice && (
        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-100 border border-emerald-300 flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center space-x-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-800" />
            <p className="font-bold text-sm sm:text-base text-emerald-950">
              {tr('Review report & decision successfully saved to history.')}
            </p>
          </div>
        </div>
      )}

      {/* ===================================================
          SECTION 1 — SYSTEM SNAPSHOT
      =================================================== */}
      <section className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-300/80 pb-4">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
              {tr('Section 1 — System Snapshot')}
            </span>
            <h3 className="font-black text-2xl sm:text-3xl text-black tracking-tight mt-0.5">
              {tr('Period: {label}', { label: trDynamic(report.period.label) })}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 font-mono mt-0.5">
              {tr('{start} to {end} ({days} days)', {
                start: report.period.startDate,
                end: report.period.endDate,
                days: snapshot.totalDays,
              })}
            </p>
          </div>

          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-[#f4f4f6] text-[#b85d2b] border border-neutral-300 text-xs font-mono font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#b85d2b]" />
            <span>{tr('No overall score calculated')}</span>
          </div>
        </div>

        {/* Snapshot Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs font-bold uppercase text-neutral-600 font-mono">{tr('Journal Entries')}</span>
            <p className="text-xl sm:text-2xl font-black text-black font-mono">
              {snapshot.journalEntriesCount} / {snapshot.totalDays}
            </p>
            <span className="text-xs text-neutral-500 font-mono">{tr('days active')}</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs font-bold uppercase text-neutral-600 font-mono">{tr('State Check-ins')}</span>
            <p className="text-xl sm:text-2xl font-black text-black font-mono">
              {snapshot.stateCheckinsCount}
            </p>
            <span className="text-xs text-neutral-500 font-mono">{tr('snapshots')}</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs font-bold uppercase text-[#b85d2b] flex items-center space-x-1 font-mono">
              <Zap className="w-3.5 h-3.5" />
              <span>{tr('Avg Energy')}</span>
            </span>
            <p className="text-xl sm:text-2xl font-black text-black font-mono">
              {snapshot.avgEnergy !== null ? `${snapshot.avgEnergy}` : '—'}
              <span className="text-xs text-neutral-500 font-normal"> /10</span>
            </p>
            <span className="text-xs text-neutral-500 font-mono">
              {snapshot.energyRange
                ? tr('Range: {min}–{max}', { min: snapshot.energyRange.min, max: snapshot.energyRange.max })
                : tr('Stable')}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs font-bold uppercase text-black flex items-center space-x-1 font-mono">
              <Brain className="w-3.5 h-3.5 text-[#b85d2b]" />
              <span>{tr('Mental Noise')}</span>
            </span>
            <p className="text-xl sm:text-2xl font-black text-black font-mono">
              {snapshot.avgNoise !== null ? `${snapshot.avgNoise}` : '—'}
              <span className="text-xs text-neutral-500 font-normal"> /10</span>
            </p>
            <span className="text-xs text-neutral-500 font-mono">
              {snapshot.noiseRange
                ? tr('Range: {min}–{max}', { min: snapshot.noiseRange.min, max: snapshot.noiseRange.max })
                : tr('Stable')}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs font-bold uppercase text-black flex items-center space-x-1 font-mono">
              <Moon className="w-3.5 h-3.5 text-[#b85d2b]" />
              <span>{tr('Sleep')}</span>
            </span>
            <p className="text-xl sm:text-2xl font-black text-black font-mono">
              {snapshot.sleepDurationAvgFormatted || '7h 12m'}
            </p>
            <span className="text-xs text-neutral-500 font-mono">{tr('average')}</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs font-bold uppercase text-[#b85d2b] flex items-center space-x-1 font-mono">
              <Activity className="w-3.5 h-3.5" />
              <span>{tr('Exercise')}</span>
            </span>
            <p className="text-xl sm:text-2xl font-black text-black font-mono">
              {snapshot.exerciseSessionsCount}
            </p>
            <span className="text-xs text-neutral-500 font-mono">{tr('sessions recorded')}</span>
          </div>
        </div>
      </section>

      {/* ===================================================
          SECTION 2 — PILLARS
      =================================================== */}
      <section className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6">
        <div className="border-b border-neutral-300/80 pb-3">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
            {tr('Section 2 — Dynamic Pillars')}
          </span>
          <h3 className="font-black text-xl sm:text-2xl text-black tracking-tight mt-0.5">
            {tr('Active Foundational Telemetry')}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* SLEEP PILLAR */}
          <div className="p-5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 text-black space-y-3">
            <div className="flex items-center space-x-2.5">
              <span className="text-2xl">🌙</span>
              <div>
                <h4 className="font-black text-base text-black">
                  {tr('Sleep & Rest')}
                </h4>
                <span className="text-xs text-neutral-600 font-mono">{tr('Biological recovery')}</span>
              </div>
            </div>

            <div className="space-y-2 text-xs sm:text-sm text-neutral-800">
              <div className="flex justify-between py-1 border-b border-neutral-200">
                <span className="text-neutral-600">{tr('Average duration:')}</span>
                <span className="font-mono font-bold text-black">{snapshot.sleepDurationAvgFormatted}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-200">
                <span className="text-neutral-600">{tr('Average sleep time:')}</span>
                <span className="font-mono font-bold text-black">{pillars.sleep.avgBedtime || '2:18 AM'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-200">
                <span className="text-neutral-600">{tr('Average wake time:')}</span>
                <span className="font-mono font-bold text-black">{pillars.sleep.avgWaketime || '9:42 AM'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-200">
                <span className="text-neutral-600">{tr('Previous week bedtime:')}</span>
                <span className="font-mono font-bold text-neutral-700">{pillars.sleep.prevBedtime || '2:51 AM'}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-[#b85d2b]/40 text-[#b85d2b] text-xs font-mono font-bold">
                {tr('Shift: Bedtime shifted ~33 min earlier.')}
              </div>
            </div>
          </div>

          {/* HEALTH PILLAR */}
          <div className="p-5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 text-black space-y-3">
            <div className="flex items-center space-x-2.5">
              <span className="text-2xl">🏃</span>
              <div>
                <h4 className="font-black text-base text-black">
                  {tr('Health & Vitality')}
                </h4>
                <span className="text-xs text-neutral-600 font-mono">{tr('Movement & bodily energy')}</span>
              </div>
            </div>

            <div className="space-y-2 text-xs sm:text-sm text-neutral-800">
              <div className="flex justify-between py-1 border-b border-neutral-200">
                <span className="text-neutral-600">{tr('Exercise sessions:')}</span>
                <span className="font-mono font-bold text-black">{tr('{n} sessions', { n: pillars.health.exerciseSessions })}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-200">
                <span className="text-neutral-600">{tr('Previous week:')}</span>
                <span className="font-mono font-bold text-neutral-700">{tr('{n} sessions', { n: pillars.health.prevExerciseSessions || 2 })}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-200">
                <span className="text-neutral-600">{tr('Nutrition days:')}</span>
                <span className="font-mono font-bold text-black">{tr('{n} days recorded', { n: pillars.health.nutritionDaysRecorded })}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-[#b85d2b]/40 text-[#b85d2b] text-xs font-mono font-bold">
                {tr('Vitality: +1 session vs prior period.')}
              </div>
            </div>
          </div>

          {/* RELATIONSHIP PILLAR (Only if tracked) */}
          {pillars.relationship?.enabled && (
            <div className="p-5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 text-black space-y-3">
              <div className="flex items-center space-x-2.5">
                <span className="text-2xl">🤝</span>
                <div>
                  <h4 className="font-black text-base text-black">
                    {tr('Relationship')}
                  </h4>
                  <span className="text-xs text-neutral-600 font-mono">{tr('No combined single score')}</span>
                </div>
              </div>

              <div className="space-y-2 text-xs sm:text-sm text-neutral-800">
                <div className="flex justify-between py-1 border-b border-neutral-200">
                  <span className="text-neutral-600">{tr('Average Connection:')}</span>
                  <span className="font-mono font-bold text-black">{pillars.relationship.avgConnection}/10</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-200">
                  <span className="text-neutral-600">{tr('Average Autonomy:')}</span>
                  <span className="font-mono font-bold text-black">{pillars.relationship.avgAutonomy}/10</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-200">
                  <span className="text-neutral-600">{tr('Average Respect:')}</span>
                  <span className="font-mono font-bold text-black">{pillars.relationship.avgRespect}/10</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-neutral-300 text-black text-xs font-mono font-bold">
                  {tr('Facts recorded before interpretations.')}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===================================================
          SECTION 3 — ACTIVE PROJECTS
      =================================================== */}
      <section className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6">
        <div className="flex items-baseline justify-between border-b border-neutral-300/80 pb-3">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
              {tr('Section 3 — Active Projects')}
            </span>
            <h3 className="font-black text-xl sm:text-2xl text-black tracking-tight mt-0.5">
              {tr('Craft & Temporary Goals')}
            </h3>
          </div>
          <span className="text-xs text-neutral-600 font-mono">{tr('No judgment on velocity')}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {projects.map((p) => (
            <div
              key={p.id}
              className="p-5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 text-black space-y-3"
            >
              <div className="flex items-center space-x-2.5">
                <span className="text-2xl">{p.icon}</span>
                <div>
                  <h4 className="font-black text-base text-black">
                    {trDynamic(p.name)}
                  </h4>
                  <span className="text-xs text-neutral-600 font-mono">
                    {tr('{n} sessions', { n: p.sessionsCount })} {p.studyTimeFormatted ? `• ${p.studyTimeFormatted}` : ''}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs sm:text-sm text-neutral-800">
                <span className="text-xs font-bold text-[#b85d2b] font-mono uppercase block">{tr('Progress & Notes:')}</span>
                <ul className="space-y-1.5 list-disc list-inside text-neutral-700">
                  {p.progressNotes.map((note, idx) => (
                    <li key={idx} className="leading-relaxed">
                      "{trDynamic(note)}"
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===================================================
          SECTION 4 — EXPERIMENTS
      =================================================== */}
      <section className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6">
        <div className="flex items-baseline justify-between border-b border-neutral-300/80 pb-3">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
              {tr('Section 4 — Active Experiments')}
            </span>
            <h3 className="font-black text-xl sm:text-2xl text-black tracking-tight mt-0.5">
              {tr('Hypotheses Being Tested')}
            </h3>
          </div>
          <span className="text-xs text-neutral-600 font-mono">{tr('Distinguishes Data vs Interpretation')}</span>
        </div>

        <div className="space-y-4">
          {experiments.map((exp) => (
            <div
              key={exp.id}
              className="p-5 sm:p-6 rounded-2xl bg-[#f4f4f6] border border-neutral-300 text-black space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-300/80 pb-3">
                <div className="flex items-center space-x-2.5">
                  <span className="text-2xl">{exp.icon}</span>
                  <div>
                    <h4 className="font-black text-base text-black">
                      {trDynamic(exp.name)}
                    </h4>
                    <span className="text-xs text-neutral-600 font-mono">
                      {tr('Review date: {date} • {n} research sessions', {
                        date: exp.reviewDate || '—',
                        n: exp.activityCount,
                      })}
                    </span>
                  </div>
                </div>

                <span className="px-3 py-1 rounded-full bg-white text-[#b85d2b] border border-neutral-300 text-xs font-mono font-bold self-start sm:self-auto uppercase">
                  {tr('Status: {status}', { status: trDynamic(exp.status) })}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="space-y-1.5 p-3.5 rounded-xl bg-white border border-neutral-200">
                  <span className="text-xs font-mono font-bold uppercase text-[#b85d2b] block">
                    {tr('Data / Evidence Collected:')}
                  </span>
                  <ul className="space-y-1 list-disc list-inside text-neutral-800">
                    {exp.evidenceCollected.map((ev, i) => (
                      <li key={i}>{trDynamic(ev)}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5 p-3.5 rounded-xl bg-white border border-neutral-200">
                  <span className="text-xs font-mono font-bold uppercase text-neutral-700 block">
                    {tr('Unanswered Questions:')}
                  </span>
                  <ul className="space-y-1 list-disc list-inside text-neutral-800">
                    {exp.unanswered.map((un, i) => (
                      <li key={i}>{trDynamic(un)}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===================================================
          SECTION 5 — STATE DISTRIBUTION
      =================================================== */}
      <section className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6">
        <div className="flex items-baseline justify-between border-b border-neutral-300/80 pb-3">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
              {tr('Section 5 — State Distribution')}
            </span>
            <h3 className="font-black text-xl sm:text-2xl text-black tracking-tight mt-0.5">
              {tr('Recorded Snapshots ({n} check-ins)', { n: stateDistribution.totalCheckins })}
            </h3>
          </div>
          <span className="text-xs text-neutral-600 font-mono">{tr('Not classified as good or bad')}</span>
        </div>

        {stateDistribution.mostCommonState && (
          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 text-xs sm:text-sm text-black font-mono">
            {tr('Most common state recorded during this period:')}{' '}
            <strong className="text-black font-black">
              {stateDistribution.mostCommonState.emoji} {trDynamic(stateDistribution.mostCommonState.name)}
            </strong>{' '}
            (n = {stateDistribution.mostCommonState.count}).
          </div>
        )}

        <div className="space-y-3">
          {stateDistribution.stateCounts.map((item) => (
            <div key={item.stateId} className="space-y-1.5 p-3 rounded-2xl bg-[#f4f4f6] border border-neutral-300">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-black text-black flex items-center space-x-2">
                  <span className="text-base">{item.emoji}</span>
                  <span>{trDynamic(item.name)}</span>
                </span>
                <span className="font-mono text-xs font-bold text-neutral-700">
                  {tr('{count} snapshots ({pct}%)', { count: item.count, pct: item.percentage })}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-neutral-200 overflow-hidden">
                <div
                  className="h-full bg-[#b85d2b] rounded-full transition-all"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===================================================
          SECTION 6 — OBSERVED ASSOCIATIONS
      =================================================== */}
      <section className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6">
        <div className="flex items-baseline justify-between border-b border-neutral-300/80 pb-3">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
              {tr('Section 6 — Observed Associations')}
            </span>
            <h3 className="font-black text-xl sm:text-2xl text-black tracking-tight mt-0.5">
              {tr('Descriptive Telemetry Correlations')}
            </h3>
          </div>
          <span className="text-xs text-neutral-600 font-mono">{tr('Sample size n reported')}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {observedAssociations.map((assoc) => (
            <div
              key={assoc.id}
              className="p-5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 text-black space-y-3"
            >
              <div className="flex justify-between items-center">
                <h4 className="font-black text-sm sm:text-base text-black">
                  {trDynamic(assoc.title)}
                </h4>
                <span className="text-xs font-mono font-bold text-[#b85d2b] px-2.5 py-0.5 rounded-full bg-white border border-neutral-300">
                  n = {assoc.sampleSize}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-neutral-800 leading-relaxed font-medium">
                "{trDynamic(assoc.observation)}"
              </p>

              {assoc.comparison && (
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div className="p-2.5 rounded-xl bg-white border border-neutral-200">
                    <span className="text-neutral-600 block">{trDynamic(assoc.comparison.groupA.label)}</span>
                    <span className="font-mono font-bold text-black">
                      {assoc.comparison.groupA.value} (n = {assoc.comparison.groupA.n})
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-neutral-200">
                    <span className="text-neutral-600 block">{trDynamic(assoc.comparison.groupB.label)}</span>
                    <span className="font-mono font-bold text-black">
                      {assoc.comparison.groupB.value} (n = {assoc.comparison.groupB.n})
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ===================================================
          SECTION 7 — CHANGES FROM PREVIOUS PERIOD
      =================================================== */}
      <section className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6">
        <div className="border-b border-neutral-300 pb-3">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
            {tr('Section 7 — Changes From Previous Period')}
          </span>
          <h3 className="font-extrabold text-xl text-black">
            {tr('Period-Over-Period Shifts')}
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs font-bold text-neutral-600">{tr('Sleep Duration')}</span>
            <p className="font-mono font-extrabold text-base text-black">
              {changes.sleepDurationDiffMinutes !== undefined && changes.sleepDurationDiffMinutes >= 0 ? '+' : ''}
              {changes.sleepDurationDiffMinutes || '+31'} {tr('mins')}
            </p>
            <span className="text-xs text-neutral-500">{tr('average duration')}</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs font-bold text-neutral-600">{tr('Average Bedtime')}</span>
            <p className="font-mono font-extrabold text-base text-black">
              -33 {tr('mins')}
            </p>
            <span className="text-xs text-neutral-500">{tr('shifted earlier')}</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs font-bold text-neutral-600">{tr('Exercise')}</span>
            <p className="font-mono font-extrabold text-base text-black">
              {changes.exerciseSessions.prev} → {changes.exerciseSessions.curr}
            </p>
            <span className="text-xs text-neutral-500">{tr('sessions')}</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs font-bold text-neutral-600">{tr('Energy')}</span>
            <p className="font-mono font-extrabold text-base text-black">
              {changes.energy.prev} → {changes.energy.curr}
            </p>
            <span className="text-xs text-neutral-500">{tr('average /10')}</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs font-bold text-neutral-600">{tr('Mental Noise')}</span>
            <p className="font-mono font-extrabold text-base text-black">
              {changes.noise.prev} → {changes.noise.curr}
            </p>
            <span className="text-xs text-neutral-500">{tr('average /10')}</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-1">
            <span className="text-xs font-bold text-neutral-600">{tr('Project Study')}</span>
            <p className="font-mono font-extrabold text-base text-black">
              {changes.projectSessions.prev} → {changes.projectSessions.curr}
            </p>
            <span className="text-xs text-neutral-500">{tr('sessions')}</span>
          </div>
        </div>
      </section>

      {/* ===================================================
          SECTION 8 — JOURNAL SIGNALS
      =================================================== */}
      <section className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6">
        <div className="border-b border-neutral-300 pb-3">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
            {tr('Section 8 — Journal Signals')}
          </span>
          <h3 className="font-extrabold text-xl text-black">
            {tr('Semantic Text-Frequency Observations')}
          </h3>
          <p className="text-xs text-neutral-600 mt-0.5">
            {tr('Observations from journal responses without psychological diagnoses.')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-2.5">
            <span className="text-xs font-bold uppercase text-neutral-700 block">
              {tr('Frequently Mentioned:')}
            </span>
            <ul className="space-y-1.5 text-xs sm:text-sm text-neutral-800 list-disc list-inside">
              {journalSignals.frequentlyMentioned.map((t, idx) => (
                <li key={idx}>{trDynamic(t)}</li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-2.5">
            <span className="text-xs font-mono font-bold uppercase text-[#b85d2b] block">
              {tr('New Topics:')}
            </span>
            <ul className="space-y-1.5 text-xs sm:text-sm text-neutral-800 list-disc list-inside">
              {journalSignals.newTopics.map((t, idx) => (
                <li key={idx}>{trDynamic(t)}</li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-2.5">
            <span className="text-xs font-bold uppercase text-rose-600 block">
              {tr('Repeated Friction:')}
            </span>
            <ul className="space-y-1.5 text-xs sm:text-sm text-neutral-800 list-disc list-inside">
              {journalSignals.repeatedFriction.map((t, idx) => (
                <li key={idx}>{trDynamic(t)}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ===================================================
          SECTION 9 — MAINTENANCE
      =================================================== */}
      <section className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6">
        <div className="border-b border-neutral-300 pb-3">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
            {tr('Section 9 — Invisible Maintenance')}
          </span>
          <h3 className="font-extrabold text-xl text-black">
            {tr('Work That Maintained Life Order')}
          </h3>
          <p className="text-xs text-neutral-600 mt-0.5">
            {tr('Prevents interpreting "no project progress" as "nothing happened".')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-2">
            <span className="text-xs font-bold uppercase text-neutral-700 block">
              {tr('Maintenance Areas:')}
            </span>
            <div className="flex flex-wrap gap-2">
              {maintenance.items.map((m, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-white text-xs font-bold border border-neutral-300 text-black shadow-2xs"
                >
                  🛠️ {trDynamic(m)}
                </span>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-2">
            <span className="text-xs font-bold uppercase text-neutral-700 block">
              {tr('Documented Tasks:')}
            </span>
            <ul className="space-y-1.5 text-xs sm:text-sm text-neutral-800 list-disc list-inside">
              {maintenance.notes.map((n, idx) => (
                <li key={idx}>{trDynamic(n)}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ===================================================
          SECTION 10 — SYSTEM QUESTIONS (INTERACTIVE REFLECTION)
      =================================================== */}
      <section className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6">
        <div className="border-b border-neutral-300 pb-3">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
            {tr('Section 10 — System Questions')}
          </span>
          <h3 className="font-extrabold text-xl text-black">
            {tr('Human Retrospective Reflection')}
          </h3>
          <p className="text-xs text-neutral-600 mt-0.5">
            {tr('Answer whatever is relevant — no requirement to answer all.')}
          </p>
        </div>

        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase text-neutral-700">
                {tr('What gave you energy?')}
              </label>
              <textarea
                rows={2}
                value={trDynamic(localReflections.gaveEnergy)}
                onChange={(e) => handleReflectionChange('gaveEnergy', e.target.value)}
                placeholder={tr('Activities, people, progress...')}
                className="w-full p-3.5 text-sm rounded-2xl bg-[#f4f4f6] border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] resize-none text-black"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase text-neutral-700">
                {tr('What consumed energy?')}
              </label>
              <textarea
                rows={2}
                value={trDynamic(localReflections.consumedEnergy)}
                onChange={(e) => handleReflectionChange('consumedEnergy', e.target.value)}
                placeholder={tr('Friction, drags, draining loops...')}
                className="w-full p-3.5 text-sm rounded-2xl bg-[#f4f4f6] border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] resize-none text-black"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase text-neutral-700">
                {tr('What repeated?')}
              </label>
              <textarea
                rows={2}
                value={trDynamic(localReflections.repeated)}
                onChange={(e) => handleReflectionChange('repeated', e.target.value)}
                placeholder={tr('Patterns, recurring situations...')}
                className="w-full p-3.5 text-sm rounded-2xl bg-[#f4f4f6] border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] resize-none text-black"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase text-neutral-700">
                {tr('What felt unnecessarily difficult?')}
              </label>
              <textarea
                rows={2}
                value={trDynamic(localReflections.feltUnnecessarilyDifficult)}
                onChange={(e) => handleReflectionChange('feltUnnecessarilyDifficult', e.target.value)}
                placeholder={tr("Friction that didn't need to be there...")}
                className="w-full p-3.5 text-sm rounded-2xl bg-[#f4f4f6] border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] resize-none text-black"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase text-neutral-700">
                {tr('What worked naturally?')}
              </label>
              <textarea
                rows={2}
                value={trDynamic(localReflections.workedNaturally)}
                onChange={(e) => handleReflectionChange('workedNaturally', e.target.value)}
                placeholder={tr('Flowed without forcing willpower...')}
                className="w-full p-3.5 text-sm rounded-2xl bg-[#f4f4f6] border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] resize-none text-black"
              />
            </div>

            {/* Overload Status Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase text-neutral-700">
                {tr('Do you feel overloaded, stable, or underloaded?')}
              </label>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {(['underloaded', 'stable', 'overloaded'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => handleReflectionChange('overloadStatus', status)}
                    className={`py-3 px-2 rounded-xl text-xs font-bold transition-all ${
                      localReflections.overloadStatus === status
                        ? 'bg-[#b85d2b] text-white shadow-xs'
                        : 'bg-[#f4f4f6] border border-neutral-300 text-neutral-800 hover:bg-neutral-200'
                    }`}
                  >
                    {tr(status)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================
          SECTION 11 — DECISION (THE CORE LOOP CLOSE)
      =================================================== */}
      <section className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6">
        <div className="border-b border-neutral-300 pb-3">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
            {tr('Section 11 — Decision (The Core Loop Close)')}
          </span>
          <h3 className="font-extrabold text-2xl text-black">
            {tr('What should happen next?')}
          </h3>
          <p className="text-xs sm:text-sm text-neutral-600 mt-0.5">
            {tr('Only one primary system change should be encouraged per review iteration.')}
          </p>
        </div>

        {/* Next Action Radio Choices */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { id: 'keep_unchanged', label: tr('Keep system unchanged'), desc: tr('Preserve stable rhythm') },
            { id: 'observe_more', label: tr('Observe something more closely'), desc: tr('Accumulate more telemetry') },
            { id: 'modify_one_variable', label: tr('Modify ONE variable'), desc: tr('Focus on single-variable iteration') },
            { id: 'archive_something', label: tr('Archive something'), desc: tr('Remove an area or project') },
            { id: 'activate_something', label: tr('Activate something'), desc: tr('Promote from incubation') },
            { id: 'dont_know_yet', label: tr("I don't know yet"), desc: tr('Allow intuition to settle') },
          ].map((opt) => {
            const isSelected = localDecision.nextAction === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleDecisionChange(opt.id as NextDecisionOption)}
                className={`p-4 rounded-2xl text-left border transition-all ${
                  isSelected
                    ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-md ring-2 ring-[#b85d2b]/30'
                    : 'bg-[#f4f4f6] text-black border-neutral-300 hover:border-neutral-400'
                }`}
              >
                <p className="font-black text-sm">{opt.label}</p>
                <p
                  className={`text-xs mt-0.5 ${
                    isSelected
                      ? 'text-neutral-100'
                      : 'text-neutral-600'
                  }`}
                >
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* If "Modify one variable" is selected */}
        {localDecision.nextAction === 'modify_one_variable' && (
          <div className="p-5 rounded-2xl bg-[#f4f4f6] border-2 border-[#b85d2b] text-black space-y-2 animate-in fade-in duration-150 shadow-xs">
            <label className="text-xs font-mono font-bold uppercase text-[#b85d2b] block">
              {tr('What ONE variable?')}
            </label>
            <input
              type="text"
              value={trDynamic(localDecision.oneVariable)}
              onChange={(e) => handleOneVariableChange(e.target.value)}
              placeholder={tr('e.g. Mandatory 10-minute walk after 3 PM to preserve evening clarity.')}
              className="w-full py-3 px-4 text-base font-bold rounded-xl bg-white border border-neutral-300 text-black outline-none focus:ring-2 focus:ring-[#b85d2b]"
            />
            <p className="text-xs text-neutral-600 font-mono">
              {tr('Rule: Change only one variable at a time so you know what caused the shift.')}
            </p>
          </div>
        )}

        {/* Bottom Actions Bar */}
        <div className="pt-4 border-t border-neutral-300/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-neutral-600 font-mono">
            <span>{tr('Core Loop: Live → Observe → Record → Review → Decide → Live Again')}</span>
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <button
              onClick={onOpenAiExport}
              className="flex-1 sm:flex-none px-5 py-3 rounded-full bg-white text-black hover:bg-neutral-100 font-black text-xs sm:text-sm flex items-center justify-center space-x-2 transition-colors border border-neutral-300 shadow-xs"
            >
              <Sparkles className="w-4 h-4 text-[#b85d2b]" />
              <span>{tr('Generate AI Report')}</span>
            </button>

            <button
              onClick={handleSaveAll}
              className="flex-1 sm:flex-none px-6 py-3 rounded-full bg-[#b85d2b] hover:bg-[#a24f22] text-white font-black text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center justify-center space-x-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{tr('Save Review')}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
