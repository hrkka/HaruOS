import React, { useState } from 'react';
import type {
  SystemConfig,
  JournalEntry,
  EntryType,
  JournalMode,
} from '../../types/diary';
import { MetricInput } from './MetricInput';
import {
  Sun,
  Moon,
  Sparkles,
  Heart,
  Brain,
  Zap,
  Target,
  FlaskConical,
  Wrench,
  Lightbulb,
  CheckCircle2,
  Lock,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { getTodayCheckins, loadStateConfig } from '../../services/stateStorage';
import type { StateCheckin } from '../../types/state';
import { useI18n } from '../../i18n/I18nContext';

interface JournalEntryViewProps {
  systemConfig: SystemConfig;
  onSaveEntry: (entry: JournalEntry) => void;
  onEntrySavedSuccess: () => void;
}

export const JournalEntryView: React.FC<JournalEntryViewProps> = ({
  systemConfig,
  onSaveEntry,
  onEntrySavedSuccess,
}) => {
  const { tr, trDynamic } = useI18n();
  const todayStr = new Date().toISOString().slice(0, 10);
  const [entryDate, setEntryDate] = useState(todayStr);

  const currentHour = new Date().getHours();
  const defaultEntryType: EntryType = currentHour < 14 ? 'morning' : 'evening';
  const [entryType, setEntryType] = useState<EntryType>(defaultEntryType);

  const [mode, setMode] = useState<JournalMode>('normal');
  const [metricValues, setMetricValues] = useState<Record<string, any>>({});

  const [responses, setResponses] = useState<{
    anythingImportant?: string;
    tomorrowPlan?: string;
    howAreYou?: string;
    whatMattered?: string;
    movedForward?: string;
    needsAttentionTomorrow?: string;
    mentalDump?: string;
    friction?: string;
    pattern?: string;
    invisibleMaintenance?: string;
    incubation?: string;
    stateReflection?: string;
    reflectedStateIds?: string[];
  }>({});

  // State Telemetry Integration
  const stateConfig = React.useMemo(() => loadStateConfig(), []);
  const todayStates = React.useMemo(() => getTodayCheckins(entryDate), [entryDate]);
  const [selectedReflectStateIds, setSelectedReflectStateIds] = useState<string[]>([]);
  const [showStateReflectMode, setShowStateReflectMode] = useState<boolean>(false);
  const [stateReflectionText, setStateReflectionText] = useState<string>('');

  const [activeSections, setActiveSections] = useState<Record<string, boolean>>({});

  const [showRelationship, setShowRelationship] = useState(false);
  const [relationshipData, setRelationshipData] = useState<{
    connection: number;
    autonomy: number;
    respect: number;
    broughtCloser: string;
    createdDistance: string;
    followUpNeeded: boolean;
    selfContribution: string;
  }>({
    connection: 8,
    autonomy: 8,
    respect: 8,
    broughtCloser: '',
    createdDistance: '',
    followUpNeeded: false,
    selfContribution: '',
  });

  const [hasUnsolvedItems, setHasUnsolvedItems] = useState(false);
  const [unsolvedThought, setUnsolvedThought] = useState('');
  const [canWaitUntilTomorrow, setCanWaitUntilTomorrow] = useState(true);
  const [resumePoint, setResumePoint] = useState('');

  const [isSaved, setIsSaved] = useState(false);

  const relevantMetrics = systemConfig.metrics.filter((m) => {
    if (!m.active) return false;
    if (entryType === 'morning') {
      return m.askDuring === 'morning' || m.askDuring === 'both';
    } else {
      return m.askDuring === 'evening' || m.askDuring === 'both';
    }
  });

  const handleMetricChange = (metricId: string, value: any) => {
    setMetricValues((prev) => ({ ...prev, [metricId]: value }));
  };

  const toggleSection = (sectionKey: string) => {
    setActiveSections((prev) => ({ ...prev, [sectionKey]: !prev[sectionKey] }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const newEntry: JournalEntry = {
      id: `entry-${Date.now()}`,
      date: entryDate,
      timestamp: Date.now(),
      entryType,
      mode,
      metricValues,
      responses: {
        ...responses,
        stateReflection: stateReflectionText.trim() || undefined,
        reflectedStateIds: selectedReflectStateIds.length > 0 ? selectedReflectStateIds : undefined,
      },
      relationship: showRelationship
        ? {
            reflected: true,
            ...relationshipData,
          }
        : undefined,
      shutdown:
        entryType === 'evening'
          ? {
              hasUnsolvedItems,
              unsolvedThought: hasUnsolvedItems ? unsolvedThought : undefined,
              canWaitUntilTomorrow: hasUnsolvedItems ? canWaitUntilTomorrow : undefined,
              resumePoint: hasUnsolvedItems ? resumePoint : undefined,
            }
          : undefined,
    };

    onSaveEntry(newEntry);
    setIsSaved(true);
    setTimeout(() => {
      onEntrySavedSuccess();
    }, 1200);
  };

  const activeProjects = systemConfig.areas.filter(
    (a) => a.category === 'project' && a.status === 'active'
  );
  const activeExperiments = systemConfig.areas.filter(
    (a) => a.category === 'experiment' && a.status === 'testing'
  );

  return (
    <div className="flex-1 h-full overflow-y-auto bg-white dark:bg-[#000000] text-black dark:text-white p-4 sm:p-8 lg:p-12 transition-colors duration-200">
      <div className="max-w-5xl xl:max-w-6xl mx-auto space-y-8 sm:space-y-10 pb-24">
        {/* Header & Date / Time Selection */}
        <div className="space-y-6 border-b border-neutral-300 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs sm:text-sm font-mono font-bold tracking-wider text-[#b85d2b] uppercase">
                {tr('Life Telemetry & Journal')}
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-black tracking-tight mt-1">
                {entryType === 'morning' ? tr('Morning Check-In 🌅') : tr('Evening Journal 🌙')}
              </h2>
            </div>

            <div className="flex items-center space-x-3">
              <input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="py-2 px-3.5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 text-sm font-bold text-black outline-none shadow-xs font-mono"
              />

              {/* Morning vs Evening switch */}
              <div className="flex items-center p-1.5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 shadow-xs">
                <button
                  type="button"
                  onClick={() => setEntryType('morning')}
                  className={`py-1.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-1.5 transition-all ${
                    entryType === 'morning'
                      ? 'bg-[#b85d2b] text-white shadow-xs'
                      : 'text-neutral-600 hover:text-black'
                  }`}
                >
                  <Sun className="w-4 h-4" />
                  <span className="hidden sm:inline">{tr('Morning')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEntryType('evening')}
                  className={`py-1.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-1.5 transition-all ${
                    entryType === 'evening'
                      ? 'bg-[#b85d2b] text-white shadow-xs'
                      : 'text-neutral-600 hover:text-black'
                  }`}
                >
                  <Moon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tr('Evening')}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Mode Selector (Progressive Disclosure) */}
          {entryType === 'evening' && (
            <div className="p-6 sm:p-7 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-4">
              <label className="text-xs sm:text-sm font-mono font-bold text-[#b85d2b] uppercase tracking-wider block">
                {tr('How much do you want to write tonight?')}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setMode('quick')}
                  className={`p-4 sm:p-5 rounded-2xl border text-left transition-all ${
                    mode === 'quick'
                      ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-md ring-2 ring-[#b85d2b]/30'
                      : 'bg-white border border-neutral-300 text-black hover:bg-neutral-100'
                  }`}
                >
                  <div className="font-black text-base sm:text-lg">{tr('⚡ Quick')}</div>
                  <div className={`text-xs sm:text-sm mt-1 font-medium ${mode === 'quick' ? 'text-neutral-100' : 'text-neutral-600'}`}>
                    {tr('30-60s • Key metrics & one quick note')}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('normal')}
                  className={`p-4 sm:p-5 rounded-2xl border text-left transition-all ${
                    mode === 'normal'
                      ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-md ring-2 ring-[#b85d2b]/30'
                      : 'bg-white border border-neutral-300 text-black hover:bg-neutral-100'
                  }`}
                >
                  <div className="font-black text-base sm:text-lg">{tr('📝 Normal')}</div>
                  <div className={`text-xs sm:text-sm mt-1 font-medium ${mode === 'normal' ? 'text-neutral-100' : 'text-neutral-600'}`}>
                    {tr('Balanced • Core 4 daily reflections')}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('deep')}
                  className={`p-4 sm:p-5 rounded-2xl border text-left transition-all ${
                    mode === 'deep'
                      ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-md ring-2 ring-[#b85d2b]/30'
                      : 'bg-white border border-neutral-300 text-black hover:bg-neutral-100'
                  }`}
                >
                  <div className="font-black text-base sm:text-lg">{tr('🧠 Deep')}</div>
                  <div className={`text-xs sm:text-sm mt-1 font-medium ${mode === 'deep' ? 'text-neutral-100' : 'text-neutral-600'}`}>
                    {tr('Full space • Mental dump & patterns')}
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-8 sm:space-y-10">
          {/* SECTION 1: DYNAMIC METRICS TELEMETRY */}
          {relevantMetrics.length > 0 && (
            <div className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-neutral-300 pb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">📊</span>
                  <h3 className="font-black text-lg sm:text-xl text-black">
                    {entryType === 'morning' ? tr('Morning Telemetry') : tr('Current State Metrics')}
                  </h3>
                </div>
                <span className="text-xs sm:text-sm font-mono font-bold text-neutral-600">
                  {tr('{n} Active Metrics', { n: relevantMetrics.length })}
                </span>
              </div>

              <div className="space-y-6">
                {relevantMetrics.map((metric) => (
                  <div key={metric.id} className="space-y-2">
                    <div className="flex items-center space-x-2.5">
                      <span className="text-xl">{metric.icon}</span>
                      <span className="text-base font-extrabold text-black">
                        {trDynamic(metric.name)}
                      </span>
                      {metric.description && (
                        <span className="text-xs sm:text-sm text-neutral-600 hidden sm:inline font-medium">
                          — {trDynamic(metric.description)}
                        </span>
                      )}
                    </div>
                    <MetricInput
                      metric={metric}
                      value={metricValues[metric.id]}
                      onChange={(val) => handleMetricChange(metric.id, val)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 2: WRITTEN CONTENT BASED ON MODE */}

          {/* === A) QUICK MODE (30-60 seconds) === */}
          {mode === 'quick' && entryType === 'evening' && (
            <div className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-5 shadow-sm">
              <div className="space-y-2">
                <label className="text-base font-bold text-black block">
                  {tr('Anything important today?')}
                </label>
                <textarea
                  rows={2}
                  placeholder={tr('Optional brief note...')}
                  value={responses.anythingImportant || ''}
                  onChange={(e) =>
                    setResponses((r) => ({ ...r, anythingImportant: e.target.value }))
                  }
                  className="w-full p-4 text-base sm:text-lg rounded-2xl bg-white border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] resize-none text-black placeholder:text-neutral-500 leading-relaxed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-base font-bold text-black block">
                  {tr('Tomorrow:')}
                </label>
                <input
                  type="text"
                  placeholder={tr('One focus for tomorrow...')}
                  value={responses.tomorrowPlan || ''}
                  onChange={(e) =>
                    setResponses((r) => ({ ...r, tomorrowPlan: e.target.value }))
                  }
                  className="w-full py-3 px-4 text-base sm:text-lg rounded-2xl bg-white border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] text-black placeholder:text-neutral-500"
                />
              </div>

              <div className="p-4 rounded-2xl bg-white border border-neutral-300 text-sm text-neutral-800 font-medium">
                ✨ <strong>{tr('Remember:')}</strong> {tr('Quick entries are completely valid entries.')}
              </div>
            </div>
          )}

          {/* === B) MORNING CHECK-IN WRITTEN === */}
          {entryType === 'morning' && (
            <div className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-4 shadow-sm">
              <div className="space-y-2">
                <label className="text-base font-bold text-black block">
                  {tr('Morning Intention or Note (Optional)')}
                </label>
                <input
                  type="text"
                  placeholder={tr('How did you wake up? What is the main priority today?')}
                  value={responses.anythingImportant || ''}
                  onChange={(e) =>
                    setResponses((r) => ({ ...r, anythingImportant: e.target.value }))
                  }
                  className="w-full py-3 px-4 text-base sm:text-lg rounded-2xl bg-white border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] text-black placeholder:text-neutral-500"
                />
              </div>
            </div>
          )}

          {/* === TODAY'S STATES TELEMETRY INTEGRATION === */}
          {entryType === 'evening' && todayStates.length > 0 && (
            <div className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-neutral-300 pb-3">
                <div className="flex items-center space-x-2.5">
                  <span className="text-xl">⏱️</span>
                  <div>
                    <h3 className="font-extrabold text-base sm:text-lg text-black">
                      {tr("Today's states")}
                    </h3>
                    <p className="text-xs text-neutral-600 font-mono">
                      {tr('Snapshots recorded throughout the day')}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono px-2.5 py-1 rounded-xl bg-white border border-neutral-300 text-black font-bold">
                  {tr('{n} snapshots', { n: todayStates.length })}
                </span>
              </div>

              {/* State snapshots list */}
              <div className="flex flex-wrap gap-2.5">
                {todayStates.map((s) => {
                  const sIds =
                    Array.isArray(s.stateIds) && s.stateIds.length > 0
                      ? s.stateIds
                      : s.stateId
                      ? [s.stateId]
                      : [];
                  const stateLabels = sIds
                    .map((id) => {
                      const opt = stateConfig.states.find((o) => o.id === id);
                      return opt ? `${opt.emoji} ${trDynamic(opt.name)}` : id;
                    })
                    .join(' · ');
                  const isSelected = selectedReflectStateIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        if (!showStateReflectMode) setShowStateReflectMode(true);
                        setSelectedReflectStateIds((prev) =>
                          prev.includes(s.id)
                            ? prev.filter((id) => id !== s.id)
                            : [...prev, s.id]
                        );
                      }}
                      className={`px-3.5 py-2 rounded-2xl border text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all duration-150 text-left ${
                        isSelected
                          ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-xs'
                          : 'bg-white text-black border-neutral-300 hover:bg-neutral-100'
                      }`}
                    >
                      <span className={`font-mono font-bold ${isSelected ? 'text-white' : 'text-neutral-500'}`}>
                        {s.time}
                      </span>
                      <span>{stateLabels || `⏱️ ${tr('State')}`}</span>
                      {s.energy !== undefined && (
                        <span className={`text-xs font-mono font-bold ${isSelected ? 'text-white' : 'text-[#b85d2b]'}`}>
                          ⚡{s.energy}
                        </span>
                      )}
                      {s.mentalNoise !== undefined && (
                        <span className={`text-xs font-mono font-bold ${isSelected ? 'text-white' : 'text-black'}`}>
                          🧠{s.mentalNoise}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Question: Do you want to reflect on any of these? */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm border-t border-neutral-300">
                <span className="font-bold text-neutral-800">
                  {tr('Do you want to reflect on any of these?')}
                </span>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowStateReflectMode(false);
                      setSelectedReflectStateIds([]);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl font-bold text-xs sm:text-sm transition-colors border ${
                      !showStateReflectMode && selectedReflectStateIds.length === 0
                        ? 'bg-black text-white border-black'
                        : 'bg-white border-neutral-300 text-black hover:bg-neutral-100'
                    }`}
                  >
                    {tr('No')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowStateReflectMode(true)}
                    className={`px-4 py-1.5 rounded-xl font-bold text-xs sm:text-sm transition-colors border ${
                      showStateReflectMode || selectedReflectStateIds.length > 0
                        ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-xs'
                        : 'bg-white border-neutral-300 text-black hover:bg-neutral-100'
                    }`}
                  >
                    {tr('Select')}
                  </button>
                </div>
              </div>

              {/* Reflection text area when Select is enabled */}
              {showStateReflectMode && (
                <div className="pt-2 space-y-2 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-mono font-bold uppercase text-[#b85d2b]">
                      {selectedReflectStateIds.length > 0
                        ? tr('Reflecting on {n} selected snapshot(s)', { n: selectedReflectStateIds.length })
                        : tr('Select snapshot(s) above or write reflection below:')}
                    </label>
                    <span className="text-xs text-neutral-600 font-mono">
                      {tr('No rewriting required — data remains linked')}
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    value={stateReflectionText}
                    onChange={(e) => setStateReflectionText(e.target.value)}
                    placeholder={tr('Reflect on shifts throughout the day, triggers, or transitions...')}
                    className="w-full p-4 text-base sm:text-lg rounded-2xl bg-white border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] resize-none text-black placeholder:text-neutral-500 leading-relaxed"
                  />
                </div>
              )}
            </div>
          )}

          {/* === C) NORMAL MODE === */}
          {mode === 'normal' && entryType === 'evening' && (
            <div className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6 shadow-sm">
              <h3 className="font-black text-lg sm:text-xl text-black border-b border-neutral-300 pb-3">
                {tr('Daily Reflections')}
              </h3>

              <div className="space-y-2">
                <label className="text-base font-bold text-black block">
                  {tr('How are you today?')}
                </label>
                <textarea
                  rows={2}
                  placeholder={tr('State of mind, energy, general feeling...')}
                  value={responses.howAreYou || ''}
                  onChange={(e) => setResponses((r) => ({ ...r, howAreYou: e.target.value }))}
                  className="w-full p-4 text-base sm:text-lg rounded-2xl bg-white border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] resize-none text-black placeholder:text-neutral-500 leading-relaxed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-base font-bold text-black block">
                  {tr('What mattered today?')}
                </label>
                <textarea
                  rows={2}
                  placeholder={tr('A conversation, an insight, a quiet moment...')}
                  value={responses.whatMattered || ''}
                  onChange={(e) =>
                    setResponses((r) => ({ ...r, whatMattered: e.target.value }))
                  }
                  className="w-full p-4 text-base sm:text-lg rounded-2xl bg-white border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] resize-none text-black placeholder:text-neutral-500 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-base font-bold text-black block">
                    {tr('What moved forward?')}
                  </label>
                  <input
                    type="text"
                    placeholder={tr('Progress, however small...')}
                    value={responses.movedForward || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, movedForward: e.target.value }))
                    }
                    className="w-full py-3 px-4 text-base sm:text-lg rounded-2xl bg-white border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] text-black placeholder:text-neutral-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-base font-bold text-black block">
                    {tr('What needs attention tomorrow?')}
                  </label>
                  <input
                    type="text"
                    placeholder={tr('Clear priority...')}
                    value={responses.needsAttentionTomorrow || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, needsAttentionTomorrow: e.target.value }))
                    }
                    className="w-full py-3 px-4 text-base sm:text-lg rounded-2xl bg-white border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] text-black placeholder:text-neutral-500"
                  />
                </div>
              </div>

              {/* Add optional sections selector */}
              <div className="pt-4 border-t border-neutral-300 space-y-3">
                <span className="text-xs sm:text-sm font-mono font-bold text-[#b85d2b] uppercase tracking-wider block">
                  {tr('Do you want to add another section?')}
                </span>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowRelationship(!showRelationship)}
                    className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      showRelationship
                        ? 'bg-[#b85d2b] text-white shadow-xs'
                        : 'bg-white border border-neutral-300 text-black hover:bg-neutral-100'
                    }`}
                  >
                    {tr('🤝 Relationship')}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSection('mentalDump')}
                    className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      activeSections.mentalDump
                        ? 'bg-[#b85d2b] text-white shadow-xs'
                        : 'bg-white border border-neutral-300 text-black hover:bg-neutral-100'
                    }`}
                  >
                    {tr('🧠 Mental Dump')}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSection('friction')}
                    className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      activeSections.friction
                        ? 'bg-[#b85d2b] text-white shadow-xs'
                        : 'bg-white border border-neutral-300 text-black hover:bg-neutral-100'
                    }`}
                  >
                    {tr('⚡ Friction')}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSection('pattern')}
                    className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      activeSections.pattern
                        ? 'bg-[#b85d2b] text-white shadow-xs'
                        : 'bg-white border border-neutral-300 text-black hover:bg-neutral-100'
                    }`}
                  >
                    {tr('🔍 Pattern')}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSection('shutdown')}
                    className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      activeSections.shutdown
                        ? 'bg-[#b85d2b] text-white shadow-xs'
                        : 'bg-white border border-neutral-300 text-black hover:bg-neutral-100'
                    }`}
                  >
                    {tr('🌙 Shutdown')}
                  </button>
                </div>
              </div>

              {/* Toggled optional sections */}
              {activeSections.mentalDump && (
                <div className="p-5 rounded-2xl bg-white border border-neutral-300 space-y-2">
                  <label className="text-base font-bold text-black block">
                    {tr('🧠 Mental Dump: What is occupying your mind?')}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={tr('Unfiltered thoughts...')}
                    value={responses.mentalDump || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, mentalDump: e.target.value }))
                    }
                    className="w-full p-4 text-base rounded-xl bg-white border border-neutral-300 outline-none text-black placeholder:text-neutral-500 resize-none leading-relaxed focus:ring-2 focus:ring-[#b85d2b]"
                  />
                </div>
              )}

              {activeSections.friction && (
                <div className="p-5 rounded-2xl bg-white border border-neutral-300 space-y-2">
                  <label className="text-base font-bold text-black block">
                    {tr('⚡ Friction: What created resistance or drain today?')}
                  </label>
                  <input
                    type="text"
                    placeholder={tr('Where did friction occur?')}
                    value={responses.friction || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, friction: e.target.value }))
                    }
                    className="w-full py-3 px-4 text-base rounded-xl bg-white border border-neutral-300 outline-none text-black placeholder:text-neutral-500 focus:ring-2 focus:ring-[#b85d2b]"
                  />
                </div>
              )}

              {activeSections.pattern && (
                <div className="p-5 rounded-2xl bg-white border border-neutral-300 space-y-2">
                  <label className="text-base font-bold text-black block">
                    {tr('🔍 Pattern: Did you notice something about how you operate?')}
                  </label>
                  <input
                    type="text"
                    placeholder={tr('e.g. Tendency to delay starting after lunch...')}
                    value={responses.pattern || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, pattern: e.target.value }))
                    }
                    className="w-full py-3 px-4 text-base rounded-xl bg-white border border-neutral-300 outline-none text-black placeholder:text-neutral-500 focus:ring-2 focus:ring-[#b85d2b]"
                  />
                </div>
              )}
            </div>
          )}

          {/* === D) DEEP MODE === */}
          {mode === 'deep' && entryType === 'evening' && (
            <div className="space-y-8">
              {/* Deep Prompts Container */}
              <div className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6 shadow-sm">
                <h3 className="font-black text-lg sm:text-xl text-black border-b border-neutral-300 pb-3">
                  {tr('Deep Observations & Cognitive Space')}
                </h3>

                {/* Mental Dump */}
                <div className="space-y-2">
                  <label className="text-base font-bold text-black flex items-center space-x-2">
                    <Brain className="w-5 h-5 text-black" />
                    <span>{tr('Mental Dump: What is occupying your mind?')}</span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder={tr('Everything that has been looping in the background...')}
                    value={responses.mentalDump || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, mentalDump: e.target.value }))
                    }
                    className="w-full p-4 text-base sm:text-lg rounded-2xl bg-white border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] resize-none text-black placeholder:text-neutral-500 leading-relaxed"
                  />
                </div>

                {/* Friction */}
                <div className="space-y-2">
                  <label className="text-base font-bold text-black flex items-center space-x-2">
                    <Zap className="w-5 h-5 text-[#b85d2b]" />
                    <span>{tr('Friction: What created friction today?')}</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder={tr('Where was there resistance, hesitation, or unnecessary effort?')}
                    value={responses.friction || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, friction: e.target.value }))
                    }
                    className="w-full p-4 text-base sm:text-lg rounded-2xl bg-white border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] resize-none text-black placeholder:text-neutral-500 leading-relaxed"
                  />
                </div>

                {/* Pattern */}
                <div className="space-y-2">
                  <label className="text-base font-bold text-black flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-[#b85d2b]" />
                    <span>{tr('Pattern: Did you notice something about how you operate?')}</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder={tr('Recurring habits, reactions, or cognitive rhythms...')}
                    value={responses.pattern || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, pattern: e.target.value }))
                    }
                    className="w-full p-4 text-base sm:text-lg rounded-2xl bg-white border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] resize-none text-black placeholder:text-neutral-500 leading-relaxed"
                  />
                </div>

                {/* Invisible Maintenance */}
                <div className="space-y-2">
                  <label className="text-base font-bold text-black flex items-center space-x-2">
                    <Wrench className="w-5 h-5 text-neutral-600" />
                    <span>
                      {tr('Invisible Maintenance: What kept your life functioning even if it did not feel like progress?')}
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder={tr('Dishes, groceries, errands, maintenance that preserves stability...')}
                    value={responses.invisibleMaintenance || ''}
                    onChange={(e) =>
                      setResponses((r) => ({
                        ...r,
                        invisibleMaintenance: e.target.value,
                      }))
                    }
                    className="w-full py-3 px-4 text-base rounded-2xl bg-white border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] text-black placeholder:text-neutral-500"
                  />
                </div>

                {/* Incubation */}
                <div className="space-y-2">
                  <label className="text-base font-bold text-black flex items-center space-x-2">
                    <Lightbulb className="w-5 h-5 text-[#b85d2b]" />
                    <span>
                      {tr('Incubation: Did an idea appear that does NOT need to become a project?')}
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder={tr('Capture it here without commitment...')}
                    value={responses.incubation || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, incubation: e.target.value }))
                    }
                    className="w-full py-3 px-4 text-base rounded-2xl bg-white border border-neutral-300 outline-none focus:ring-2 focus:ring-[#b85d2b] text-black placeholder:text-neutral-500"
                  />
                </div>
              </div>

              {/* Dynamic Projects Check */}
              {activeProjects.length > 0 && (
                <div className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-4 shadow-sm">
                  <div className="flex items-center space-x-2.5">
                    <Target className="w-5 h-5 text-[#b85d2b]" />
                    <h3 className="font-black text-lg text-black">
                      {tr('Active Projects')}
                    </h3>
                  </div>
                  {activeProjects.map((proj) => (
                    <div
                      key={proj.id}
                      className="p-5 rounded-2xl bg-white border border-neutral-300 space-y-2 shadow-xs"
                    >
                      <div className="flex items-center space-x-2">
                        <span className="text-xl">{proj.icon || '🚀'}</span>
                        <span className="font-extrabold text-base text-black">
                          {trDynamic(proj.name)}
                        </span>
                      </div>
                      <label className="text-xs sm:text-sm text-neutral-600 block font-medium">
                        {proj.customPrompt ? trDynamic(proj.customPrompt) : tr('What actually moved forward today?')}
                      </label>
                      <input
                        type="text"
                        placeholder={tr('Progress or learning...')}
                        className="w-full py-2.5 px-4 text-base rounded-xl bg-white border border-neutral-300 outline-none text-black placeholder:text-neutral-500 focus:ring-2 focus:ring-[#b85d2b]"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Dynamic Experiments Check */}
              {activeExperiments.length > 0 && (
                <div className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-4 shadow-sm">
                  <div className="flex items-center space-x-2.5">
                    <FlaskConical className="w-5 h-5 text-[#b85d2b]" />
                    <h3 className="font-black text-lg text-black">
                      {tr('Active Experiments')}
                    </h3>
                  </div>
                  {activeExperiments.map((exp) => (
                    <div
                      key={exp.id}
                      className="p-5 rounded-2xl bg-white border border-neutral-300 space-y-2 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-xl">{exp.icon || '🧪'}</span>
                          <span className="font-extrabold text-base text-black">
                            {trDynamic(exp.name)}
                          </span>
                        </div>
                        <span className="text-xs font-mono font-bold text-white bg-[#b85d2b] px-3 py-1 rounded-full">
                          {tr('Testing')}
                        </span>
                      </div>
                      {exp.hypothesis && (
                        <p className="text-sm text-neutral-600 italic">
                          {tr('Hypothesis:')} "{trDynamic(exp.hypothesis)}"
                        </p>
                      )}
                      <input
                        type="text"
                        placeholder={tr('What did you learn today about this hypothesis?')}
                        className="w-full py-2.5 px-4 text-base rounded-xl bg-white border border-neutral-300 outline-none text-black placeholder:text-neutral-500 focus:ring-2 focus:ring-[#b85d2b]"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* OPTIONAL RELATIONSHIP MODULE */}
          {(showRelationship || mode === 'deep') && entryType === 'evening' && (
            <div className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <Heart className="w-5 h-5 text-rose-600 fill-rose-600" />
                  <h3 className="font-black text-lg text-black">
                    {tr('Relationship Reflection')}
                  </h3>
                </div>
                {mode !== 'deep' && (
                  <button
                    type="button"
                    onClick={() => setShowRelationship(false)}
                    className="text-xs font-bold text-neutral-600 hover:text-black"
                  >
                    {tr('Remove section')}
                  </button>
                )}
              </div>

              {/* Guiding reminder */}
              <div className="p-4 rounded-2xl bg-white border border-rose-200 text-sm text-neutral-800 shadow-xs">
                💡 <em>{tr('"Facts before interpretations. Relationship metrics are telemetry for presence, not a score of your partner."')}</em>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-mono font-bold text-black uppercase tracking-wider block">
                    {tr('Connection')}: {relationshipData.connection} / 10
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={relationshipData.connection}
                    onChange={(e) =>
                      setRelationshipData((r) => ({
                        ...r,
                        connection: parseInt(e.target.value),
                      }))
                    }
                    className="w-full accent-[#b85d2b] h-2.5 cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-mono font-bold text-black uppercase tracking-wider block">
                    {tr('Autonomy')}: {relationshipData.autonomy} / 10
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={relationshipData.autonomy}
                    onChange={(e) =>
                      setRelationshipData((r) => ({
                        ...r,
                        autonomy: parseInt(e.target.value),
                      }))
                    }
                    className="w-full accent-[#b85d2b] h-2.5 cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-mono font-bold text-black uppercase tracking-wider block">
                    {tr('Respect')}: {relationshipData.respect} / 10
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={relationshipData.respect}
                    onChange={(e) =>
                      setRelationshipData((r) => ({
                        ...r,
                        respect: parseInt(e.target.value),
                      }))
                    }
                    className="w-full accent-[#b85d2b] h-2.5 cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-black block">
                    {tr('What brought you closer? (Optional)')}
                  </label>
                  <input
                    type="text"
                    placeholder={tr('A shared moment, vulnerability...')}
                    value={relationshipData.broughtCloser}
                    onChange={(e) =>
                      setRelationshipData((r) => ({
                        ...r,
                        broughtCloser: e.target.value,
                      }))
                    }
                    className="w-full py-2.5 px-4 text-sm bg-white border border-neutral-300 rounded-2xl text-black outline-none placeholder:text-neutral-500 focus:ring-2 focus:ring-[#b85d2b]"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-black block">
                    {tr('What created distance? (Optional)')}
                  </label>
                  <input
                    type="text"
                    placeholder={tr('Misunderstanding, fatigue...')}
                    value={relationshipData.createdDistance}
                    onChange={(e) =>
                      setRelationshipData((r) => ({
                        ...r,
                        createdDistance: e.target.value,
                      }))
                    }
                    className="w-full py-2.5 px-4 text-sm bg-white border border-neutral-300 rounded-2xl text-black outline-none placeholder:text-neutral-500 focus:ring-2 focus:ring-[#b85d2b]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-black block">
                  {tr('What did YOU do that helped or worsened the dynamic?')}
                </label>
                <input
                  type="text"
                  placeholder={tr('Self-awareness check...')}
                  value={relationshipData.selfContribution}
                  onChange={(e) =>
                    setRelationshipData((r) => ({
                      ...r,
                      selfContribution: e.target.value,
                    }))
                  }
                  className="w-full py-2.5 px-4 text-sm bg-white border border-neutral-300 rounded-2xl text-black outline-none placeholder:text-neutral-500 focus:ring-2 focus:ring-[#b85d2b]"
                />
              </div>
            </div>
          )}

          {/* SECTION 3: MENTAL SHUTDOWN & RESUME POINT */}
          {entryType === 'evening' && (
            <div className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-5 shadow-sm">
              <div className="flex items-center space-x-2.5">
                <Lock className="w-5 h-5 text-[#b85d2b]" />
                <h3 className="font-black text-lg sm:text-xl text-black">
                  {tr('Mental Shutdown & Loop Closure')}
                </h3>
              </div>
              <p className="text-sm text-neutral-600 font-mono">
                {tr('Help your brain stop processing work loops overnight.')}
              </p>

              <div className="space-y-3">
                <label className="text-base font-bold text-black block">
                  {tr('Is your brain still trying to solve something right now?')}
                </label>
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setHasUnsolvedItems(false)}
                    className={`py-2.5 px-5 rounded-2xl text-sm font-bold transition-all ${
                      !hasUnsolvedItems
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-white border border-neutral-300 text-black hover:bg-neutral-100'
                    }`}
                  >
                    {tr('No, ready to rest')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHasUnsolvedItems(true)}
                    className={`py-2.5 px-5 rounded-2xl text-sm font-bold transition-all ${
                      hasUnsolvedItems
                        ? 'bg-[#b85d2b] text-white shadow-sm'
                        : 'bg-white border border-neutral-300 text-black hover:bg-neutral-100'
                    }`}
                  >
                    {tr("Yes, it's still running")}
                  </button>
                </div>
              </div>

              {hasUnsolvedItems && (
                <div className="p-5 sm:p-6 rounded-2xl bg-white border border-neutral-300 space-y-4 animate-in fade-in shadow-xs">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-black block">
                      {tr('What is it?')}
                    </label>
                    <input
                      type="text"
                      placeholder={tr('e.g. Fixing the auth flow, reply to email...')}
                      value={unsolvedThought}
                      onChange={(e) => setUnsolvedThought(e.target.value)}
                      className="w-full py-2.5 px-4 text-base rounded-2xl bg-white border border-neutral-300 outline-none text-black placeholder:text-neutral-500 focus:ring-2 focus:ring-[#b85d2b]"
                    />
                  </div>

                  <div className="flex items-center space-x-2 pt-1">
                    <input
                      type="checkbox"
                      id="canWaitCheckbox"
                      checked={canWaitUntilTomorrow}
                      onChange={(e) => setCanWaitUntilTomorrow(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#b85d2b] cursor-pointer"
                    />
                    <label
                      htmlFor="canWaitCheckbox"
                      className="text-sm font-semibold text-black cursor-pointer select-none"
                    >
                      {tr('Can it wait until tomorrow? (Yes)')}
                    </label>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-black block">
                      {tr('Define a Resume Point (Where will you pick this back up tomorrow?):')}
                    </label>
                    <input
                      type="text"
                      placeholder={tr('e.g. Open Notes/src/App.tsx line 45 and add dark mode...')}
                      value={resumePoint}
                      onChange={(e) => setResumePoint(e.target.value)}
                      className="w-full py-2.5 px-4 text-base rounded-2xl bg-white border border-neutral-300 outline-none text-black placeholder:text-neutral-500 focus:ring-2 focus:ring-[#b85d2b]"
                    />
                  </div>

                  <div className="pt-2 text-sm font-bold text-emerald-700 flex items-center space-x-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>{tr('State saved. You can let it rest until tomorrow.')}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SUBMIT BUTTON */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs sm:text-sm text-neutral-400 font-mono">
              {tr('Observing life • No streaks, no guilt')}
            </span>

            <button
              type="submit"
              disabled={isSaved}
              className={`w-full sm:w-auto py-3.5 px-9 rounded-full font-black text-base flex items-center justify-center space-x-2.5 transition-all shadow-md active:scale-95 ${
                isSaved
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#b85d2b] hover:bg-[#a24f22] text-white'
              }`}
            >
              {isSaved ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{tr('Entry Saved!')}</span>
                </>
              ) : (
                <>
                  <span>
                    {entryType === 'morning' ? tr('Save Morning Check-in') : tr('Close & Save Journal')}
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
