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
} from 'lucide-react';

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
  }>({});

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
      responses,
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
    <div className="flex-1 h-full overflow-y-auto bg-neutral-50 dark:bg-[#141416] p-4 sm:p-8 lg:p-12 transition-colors duration-200">
      <div className="max-w-5xl xl:max-w-6xl mx-auto space-y-8 sm:space-y-10 pb-24">
        {/* Header & Date / Time Selection */}
        <div className="space-y-6 border-b border-neutral-200/60 dark:border-neutral-800/80 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs sm:text-sm font-bold tracking-wider text-amber-600 dark:text-amber-400 uppercase">
                Life Telemetry & Journal
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-neutral-900 dark:text-neutral-100 tracking-tight mt-1">
                {entryType === 'morning' ? 'Morning Check-In 🌅' : 'Evening Journal 🌙'}
              </h2>
            </div>

            <div className="flex items-center space-x-3">
              <input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="py-2 px-3.5 rounded-2xl bg-white dark:bg-[#1c1c1f] border border-neutral-200 dark:border-neutral-700 text-sm font-bold text-neutral-800 dark:text-neutral-200 outline-none shadow-xs"
              />

              {/* Morning vs Evening switch */}
              <div className="flex items-center p-1.5 rounded-2xl bg-neutral-200/60 dark:bg-neutral-800 border border-neutral-300/40 dark:border-neutral-700 shadow-xs">
                <button
                  type="button"
                  onClick={() => setEntryType('morning')}
                  className={`py-1.5 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-1.5 transition-all ${
                    entryType === 'morning'
                      ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                      : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span className="hidden sm:inline">Morning</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEntryType('evening')}
                  className={`py-1.5 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-1.5 transition-all ${
                    entryType === 'evening'
                      ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                      : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  <Moon className="w-4 h-4 text-indigo-400" />
                  <span className="hidden sm:inline">Evening</span>
                </button>
              </div>
            </div>
          </div>

          {/* Mode Selector (Progressive Disclosure) */}
          {entryType === 'evening' && (
            <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800/80 shadow-sm space-y-4">
              <label className="text-xs sm:text-sm font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider block">
                How much do you want to write tonight?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setMode('quick')}
                  className={`p-4 sm:p-5 rounded-2xl border text-left transition-all ${
                    mode === 'quick'
                      ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-400 text-amber-950 dark:text-amber-100 shadow-sm'
                      : 'bg-neutral-50 dark:bg-neutral-800/40 border-neutral-200/60 dark:border-neutral-700/60 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100'
                  }`}
                >
                  <div className="font-extrabold text-base sm:text-lg">⚡ Quick</div>
                  <div className="text-xs sm:text-sm text-neutral-400 mt-1">
                    30-60s • Key metrics & one quick note
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('normal')}
                  className={`p-4 sm:p-5 rounded-2xl border text-left transition-all ${
                    mode === 'normal'
                      ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-400 text-amber-950 dark:text-amber-100 shadow-sm'
                      : 'bg-neutral-50 dark:bg-neutral-800/40 border-neutral-200/60 dark:border-neutral-700/60 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100'
                  }`}
                >
                  <div className="font-extrabold text-base sm:text-lg">📝 Normal</div>
                  <div className="text-xs sm:text-sm text-neutral-400 mt-1">
                    Balanced • Core 4 daily reflections
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('deep')}
                  className={`p-4 sm:p-5 rounded-2xl border text-left transition-all ${
                    mode === 'deep'
                      ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-400 text-amber-950 dark:text-amber-100 shadow-sm'
                      : 'bg-neutral-50 dark:bg-neutral-800/40 border-neutral-200/60 dark:border-neutral-700/60 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100'
                  }`}
                >
                  <div className="font-extrabold text-base sm:text-lg">🧠 Deep</div>
                  <div className="text-xs sm:text-sm text-neutral-400 mt-1">
                    Full space • Mental dump & patterns
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-8 sm:space-y-10">
          {/* SECTION 1: DYNAMIC METRICS TELEMETRY */}
          {relevantMetrics.length > 0 && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">📊</span>
                  <h3 className="font-extrabold text-lg sm:text-xl text-neutral-900 dark:text-neutral-100">
                    {entryType === 'morning' ? 'Morning Telemetry' : 'Current State Metrics'}
                  </h3>
                </div>
                <span className="text-xs sm:text-sm font-semibold text-neutral-400">
                  {relevantMetrics.length} Active Metrics
                </span>
              </div>

              <div className="space-y-6">
                {relevantMetrics.map((metric) => (
                  <div key={metric.id} className="space-y-2">
                    <div className="flex items-center space-x-2.5">
                      <span className="text-xl">{metric.icon}</span>
                      <span className="text-base font-bold text-neutral-800 dark:text-neutral-200">
                        {metric.name}
                      </span>
                      {metric.description && (
                        <span className="text-xs sm:text-sm text-neutral-400 hidden sm:inline">
                          — {metric.description}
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
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-5 shadow-sm">
              <div className="space-y-2">
                <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                  Anything important today?
                </label>
                <textarea
                  rows={2}
                  placeholder="Optional brief note..."
                  value={responses.anythingImportant || ''}
                  onChange={(e) =>
                    setResponses((r) => ({ ...r, anythingImportant: e.target.value }))
                  }
                  className="w-full p-4 text-base sm:text-lg rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 outline-none focus:ring-2 focus:ring-amber-500/50 resize-none text-neutral-900 dark:text-neutral-100"
                />
              </div>

              <div className="space-y-2">
                <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                  Tomorrow:
                </label>
                <input
                  type="text"
                  placeholder="One focus for tomorrow..."
                  value={responses.tomorrowPlan || ''}
                  onChange={(e) =>
                    setResponses((r) => ({ ...r, tomorrowPlan: e.target.value }))
                  }
                  className="w-full py-3 px-4 text-base sm:text-lg rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 outline-none focus:ring-2 focus:ring-amber-500/50 text-neutral-900 dark:text-neutral-100"
                />
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 text-sm text-amber-800 dark:text-amber-300 font-medium">
                ✨ <strong>Remember:</strong> Quick entries are completely valid entries.
              </div>
            </div>
          )}

          {/* === B) MORNING CHECK-IN WRITTEN === */}
          {entryType === 'morning' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-4 shadow-sm">
              <div className="space-y-2">
                <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                  Morning Intention or Note (Optional)
                </label>
                <input
                  type="text"
                  placeholder="How did you wake up? What is the main priority today?"
                  value={responses.anythingImportant || ''}
                  onChange={(e) =>
                    setResponses((r) => ({ ...r, anythingImportant: e.target.value }))
                  }
                  className="w-full py-3 px-4 text-base sm:text-lg rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 outline-none focus:ring-2 focus:ring-amber-500/50 text-neutral-900 dark:text-neutral-100"
                />
              </div>
            </div>
          )}

          {/* === C) NORMAL MODE === */}
          {mode === 'normal' && entryType === 'evening' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-6 shadow-sm">
              <h3 className="font-extrabold text-lg sm:text-xl text-neutral-900 dark:text-neutral-100 border-b border-neutral-100 dark:border-neutral-800 pb-3">
                Daily Reflections
              </h3>

              <div className="space-y-2">
                <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                  How are you today?
                </label>
                <textarea
                  rows={2}
                  placeholder="State of mind, energy, general feeling..."
                  value={responses.howAreYou || ''}
                  onChange={(e) => setResponses((r) => ({ ...r, howAreYou: e.target.value }))}
                  className="w-full p-4 text-base sm:text-lg rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 outline-none focus:ring-2 focus:ring-amber-500/50 resize-none text-neutral-900 dark:text-neutral-100 leading-relaxed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                  What mattered today?
                </label>
                <textarea
                  rows={2}
                  placeholder="A conversation, an insight, a quiet moment..."
                  value={responses.whatMattered || ''}
                  onChange={(e) =>
                    setResponses((r) => ({ ...r, whatMattered: e.target.value }))
                  }
                  className="w-full p-4 text-base sm:text-lg rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 outline-none focus:ring-2 focus:ring-amber-500/50 resize-none text-neutral-900 dark:text-neutral-100 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                    What moved forward?
                  </label>
                  <input
                    type="text"
                    placeholder="Progress, however small..."
                    value={responses.movedForward || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, movedForward: e.target.value }))
                    }
                    className="w-full py-3 px-4 text-base sm:text-lg rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 outline-none focus:ring-2 focus:ring-amber-500/50 text-neutral-900 dark:text-neutral-100"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                    What needs attention tomorrow?
                  </label>
                  <input
                    type="text"
                    placeholder="Clear priority..."
                    value={responses.needsAttentionTomorrow || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, needsAttentionTomorrow: e.target.value }))
                    }
                    className="w-full py-3 px-4 text-base sm:text-lg rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 outline-none focus:ring-2 focus:ring-amber-500/50 text-neutral-900 dark:text-neutral-100"
                  />
                </div>
              </div>

              {/* Add optional sections selector */}
              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-3">
                <span className="text-xs sm:text-sm font-bold text-neutral-500 uppercase tracking-wider block">
                  Do you want to add another section?
                </span>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowRelationship(!showRelationship)}
                    className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      showRelationship
                        ? 'bg-rose-500 text-white shadow-xs'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200'
                    }`}
                  >
                    🤝 Relationship
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSection('mentalDump')}
                    className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      activeSections.mentalDump
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200'
                    }`}
                  >
                    🧠 Mental Dump
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSection('friction')}
                    className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      activeSections.friction
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200'
                    }`}
                  >
                    ⚡ Friction
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSection('pattern')}
                    className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      activeSections.pattern
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200'
                    }`}
                  >
                    🔍 Pattern
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSection('shutdown')}
                    className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      activeSections.shutdown
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200'
                    }`}
                  >
                    🌙 Shutdown
                  </button>
                </div>
              </div>

              {/* Toggled optional sections */}
              {activeSections.mentalDump && (
                <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-700 space-y-2">
                  <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                    🧠 Mental Dump: What is occupying your mind?
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Unfiltered thoughts..."
                    value={responses.mentalDump || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, mentalDump: e.target.value }))
                    }
                    className="w-full p-4 text-base rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100 resize-none leading-relaxed"
                  />
                </div>
              )}

              {activeSections.friction && (
                <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-700 space-y-2">
                  <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                    ⚡ Friction: What created resistance or drain today?
                  </label>
                  <input
                    type="text"
                    placeholder="Where did friction occur?"
                    value={responses.friction || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, friction: e.target.value }))
                    }
                    className="w-full py-3 px-4 text-base rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100"
                  />
                </div>
              )}

              {activeSections.pattern && (
                <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-700 space-y-2">
                  <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                    🔍 Pattern: Did you notice something about how you operate?
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Tendency to delay starting after lunch..."
                    value={responses.pattern || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, pattern: e.target.value }))
                    }
                    className="w-full py-3 px-4 text-base rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100"
                  />
                </div>
              )}
            </div>
          )}

          {/* === D) DEEP MODE === */}
          {mode === 'deep' && entryType === 'evening' && (
            <div className="space-y-8">
              {/* Deep Prompts Container */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-6 shadow-sm">
                <h3 className="font-extrabold text-lg sm:text-xl text-neutral-900 dark:text-neutral-100 border-b border-neutral-100 dark:border-neutral-800 pb-3">
                  Deep Observations & Cognitive Space
                </h3>

                {/* Mental Dump */}
                <div className="space-y-2">
                  <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 flex items-center space-x-2">
                    <Brain className="w-5 h-5 text-purple-500" />
                    <span>Mental Dump: What is occupying your mind?</span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Everything that has been looping in the background..."
                    value={responses.mentalDump || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, mentalDump: e.target.value }))
                    }
                    className="w-full p-4 text-base sm:text-lg rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 outline-none focus:ring-2 focus:ring-amber-500/50 resize-none text-neutral-900 dark:text-neutral-100 leading-relaxed"
                  />
                </div>

                {/* Friction */}
                <div className="space-y-2">
                  <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 flex items-center space-x-2">
                    <Zap className="w-5 h-5 text-amber-500" />
                    <span>Friction: What created friction today?</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Where was there resistance, hesitation, or unnecessary effort?"
                    value={responses.friction || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, friction: e.target.value }))
                    }
                    className="w-full p-4 text-base sm:text-lg rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 outline-none focus:ring-2 focus:ring-amber-500/50 resize-none text-neutral-900 dark:text-neutral-100 leading-relaxed"
                  />
                </div>

                {/* Pattern */}
                <div className="space-y-2">
                  <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-cyan-500" />
                    <span>Pattern: Did you notice something about how you operate?</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Recurring habits, reactions, or cognitive rhythms..."
                    value={responses.pattern || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, pattern: e.target.value }))
                    }
                    className="w-full p-4 text-base sm:text-lg rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 outline-none focus:ring-2 focus:ring-amber-500/50 resize-none text-neutral-900 dark:text-neutral-100 leading-relaxed"
                  />
                </div>

                {/* Invisible Maintenance */}
                <div className="space-y-2">
                  <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 flex items-center space-x-2">
                    <Wrench className="w-5 h-5 text-neutral-500" />
                    <span>
                      Invisible Maintenance: What kept your life functioning even if it did not feel like progress?
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder="Dishes, groceries, errands, maintenance that preserves stability..."
                    value={responses.invisibleMaintenance || ''}
                    onChange={(e) =>
                      setResponses((r) => ({
                        ...r,
                        invisibleMaintenance: e.target.value,
                      }))
                    }
                    className="w-full py-3 px-4 text-base rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 outline-none text-neutral-900 dark:text-neutral-100"
                  />
                </div>

                {/* Incubation */}
                <div className="space-y-2">
                  <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 flex items-center space-x-2">
                    <Lightbulb className="w-5 h-5 text-yellow-500" />
                    <span>
                      Incubation: Did an idea appear that does NOT need to become a project?
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder="Capture it here without commitment..."
                    value={responses.incubation || ''}
                    onChange={(e) =>
                      setResponses((r) => ({ ...r, incubation: e.target.value }))
                    }
                    className="w-full py-3 px-4 text-base rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 outline-none text-neutral-900 dark:text-neutral-100"
                  />
                </div>
              </div>

              {/* Dynamic Projects Check */}
              {activeProjects.length > 0 && (
                <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-4 shadow-sm">
                  <div className="flex items-center space-x-2.5">
                    <Target className="w-5 h-5 text-blue-500" />
                    <h3 className="font-extrabold text-lg text-neutral-900 dark:text-neutral-100">
                      Active Projects
                    </h3>
                  </div>
                  {activeProjects.map((proj) => (
                    <div
                      key={proj.id}
                      className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-700/60 space-y-2"
                    >
                      <div className="flex items-center space-x-2">
                        <span className="text-xl">{proj.icon || '🚀'}</span>
                        <span className="font-bold text-base text-neutral-900 dark:text-neutral-100">
                          {proj.name}
                        </span>
                      </div>
                      <label className="text-xs sm:text-sm text-neutral-500 block">
                        {proj.customPrompt || 'What actually moved forward today?'}
                      </label>
                      <input
                        type="text"
                        placeholder="Progress or learning..."
                        className="w-full py-2.5 px-4 text-base rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Dynamic Experiments Check */}
              {activeExperiments.length > 0 && (
                <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-4 shadow-sm">
                  <div className="flex items-center space-x-2.5">
                    <FlaskConical className="w-5 h-5 text-emerald-500" />
                    <h3 className="font-extrabold text-lg text-neutral-900 dark:text-neutral-100">
                      Active Experiments
                    </h3>
                  </div>
                  {activeExperiments.map((exp) => (
                    <div
                      key={exp.id}
                      className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-700/60 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-xl">{exp.icon || '🧪'}</span>
                          <span className="font-bold text-base text-neutral-900 dark:text-neutral-100">
                            {exp.name}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full">
                          Testing
                        </span>
                      </div>
                      {exp.hypothesis && (
                        <p className="text-sm text-neutral-500 italic">
                          Hypothesis: "{exp.hypothesis}"
                        </p>
                      )}
                      <input
                        type="text"
                        placeholder="What did you learn today about this hypothesis?"
                        className="w-full py-2.5 px-4 text-base rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* OPTIONAL RELATIONSHIP MODULE */}
          {(showRelationship || mode === 'deep') && entryType === 'evening' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-rose-50/40 dark:bg-rose-950/15 border border-rose-200/80 dark:border-rose-900/50 space-y-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                  <h3 className="font-extrabold text-lg text-neutral-900 dark:text-neutral-100">
                    Relationship Reflection
                  </h3>
                </div>
                {mode !== 'deep' && (
                  <button
                    type="button"
                    onClick={() => setShowRelationship(false)}
                    className="text-xs font-semibold text-neutral-400 hover:text-neutral-600"
                  >
                    Remove section
                  </button>
                )}
              </div>

              {/* Guiding reminder */}
              <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#1c1c1f]/80 border border-rose-200/60 dark:border-rose-900/40 text-sm text-neutral-700 dark:text-neutral-300">
                💡 <em>"Facts before interpretations. Relationship metrics are telemetry for presence, not a score of your partner."</em>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider block">
                    Connection: {relationshipData.connection} / 10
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
                    className="w-full accent-rose-500 h-2.5 cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider block">
                    Autonomy: {relationshipData.autonomy} / 10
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
                    className="w-full accent-rose-500 h-2.5 cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider block">
                    Respect: {relationshipData.respect} / 10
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
                    className="w-full accent-rose-500 h-2.5 cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-neutral-700 dark:text-neutral-300 block">
                    What brought you closer? (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="A shared moment, vulnerability..."
                    value={relationshipData.broughtCloser}
                    onChange={(e) =>
                      setRelationshipData((r) => ({
                        ...r,
                        broughtCloser: e.target.value,
                      }))
                    }
                    className="w-full py-2.5 px-4 text-sm bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-2xl text-neutral-900 dark:text-neutral-100 outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-neutral-700 dark:text-neutral-300 block">
                    What created distance? (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Misunderstanding, fatigue..."
                    value={relationshipData.createdDistance}
                    onChange={(e) =>
                      setRelationshipData((r) => ({
                        ...r,
                        createdDistance: e.target.value,
                      }))
                    }
                    className="w-full py-2.5 px-4 text-sm bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-2xl text-neutral-900 dark:text-neutral-100 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-neutral-700 dark:text-neutral-300 block">
                  What did YOU do that helped or worsened the dynamic?
                </label>
                <input
                  type="text"
                  placeholder="Self-awareness check..."
                  value={relationshipData.selfContribution}
                  onChange={(e) =>
                    setRelationshipData((r) => ({
                      ...r,
                      selfContribution: e.target.value,
                    }))
                  }
                  className="w-full py-2.5 px-4 text-sm bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-2xl text-neutral-900 dark:text-neutral-100 outline-none"
                />
              </div>
            </div>
          )}

          {/* SECTION 3: MENTAL SHUTDOWN & RESUME POINT */}
          {entryType === 'evening' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-5 shadow-sm">
              <div className="flex items-center space-x-2.5">
                <Lock className="w-5 h-5 text-indigo-500" />
                <h3 className="font-extrabold text-lg sm:text-xl text-neutral-900 dark:text-neutral-100">
                  Mental Shutdown & Loop Closure
                </h3>
              </div>
              <p className="text-sm text-neutral-400">
                Help your brain stop processing work loops overnight.
              </p>

              <div className="space-y-3">
                <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                  Is your brain still trying to solve something right now?
                </label>
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setHasUnsolvedItems(false)}
                    className={`py-2.5 px-5 rounded-2xl text-sm font-bold transition-all ${
                      !hasUnsolvedItems
                        ? 'bg-emerald-500 text-white shadow-sm'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200'
                    }`}
                  >
                    No, ready to rest
                  </button>
                  <button
                    type="button"
                    onClick={() => setHasUnsolvedItems(true)}
                    className={`py-2.5 px-5 rounded-2xl text-sm font-bold transition-all ${
                      hasUnsolvedItems
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200'
                    }`}
                  >
                    Yes, it's still running
                  </button>
                </div>
              </div>

              {hasUnsolvedItems && (
                <div className="p-5 sm:p-6 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/40 space-y-4 animate-in fade-in">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-neutral-700 dark:text-neutral-300 block">
                      What is it?
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Fixing the auth flow, reply to email..."
                      value={unsolvedThought}
                      onChange={(e) => setUnsolvedThought(e.target.value)}
                      className="w-full py-2.5 px-4 text-base rounded-2xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100"
                    />
                  </div>

                  <div className="flex items-center space-x-2 pt-1">
                    <input
                      type="checkbox"
                      id="canWaitCheckbox"
                      checked={canWaitUntilTomorrow}
                      onChange={(e) => setCanWaitUntilTomorrow(e.target.checked)}
                      className="w-4 h-4 rounded accent-indigo-500 cursor-pointer"
                    />
                    <label
                      htmlFor="canWaitCheckbox"
                      className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 cursor-pointer"
                    >
                      Can it wait until tomorrow? (Yes)
                    </label>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-neutral-700 dark:text-neutral-300 block">
                      Define a Resume Point (Where will you pick this back up tomorrow?):
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Open Notes/src/App.tsx line 45 and add dark mode..."
                      value={resumePoint}
                      onChange={(e) => setResumePoint(e.target.value)}
                      className="w-full py-2.5 px-4 text-base rounded-2xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100"
                    />
                  </div>

                  <div className="pt-2 text-sm font-bold text-indigo-700 dark:text-indigo-300 flex items-center space-x-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span>State saved. You can let it rest until tomorrow.</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SUBMIT BUTTON */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs sm:text-sm text-neutral-400">
              Observing life • No streaks, no guilt
            </span>

            <button
              type="submit"
              disabled={isSaved}
              className={`w-full sm:w-auto py-3.5 px-9 rounded-2xl font-black text-base flex items-center justify-center space-x-2.5 transition-all shadow-md active:scale-95 ${
                isSaved
                  ? 'bg-emerald-500 text-white'
                  : 'bg-amber-500 hover:bg-amber-600 text-white'
              }`}
            >
              {isSaved ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Entry Saved!</span>
                </>
              ) : (
                <>
                  <span>
                    {entryType === 'morning' ? 'Save Morning Check-in' : 'Close & Save Journal'}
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
