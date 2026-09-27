import React, { useState } from 'react';
import type { JournalEntry, SystemConfig } from '../../types/diary';
import { Search, Heart, Lock, Sun, Moon, X, ChevronRight } from 'lucide-react';

interface HistoryViewProps {
  entries: JournalEntry[];
  systemConfig: SystemConfig;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ entries, systemConfig }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'morning' | 'evening'>('all');
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  const filteredEntries = [...entries]
    .sort((a, b) => b.timestamp - a.timestamp)
    .filter((entry) => {
      if (filterType !== 'all' && entry.entryType !== filterType) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesDate = entry.date.includes(q);
        const matchesText = Object.values(entry.responses).some(
          (text) => typeof text === 'string' && text.toLowerCase().includes(q)
        );
        const matchesShutdown = entry.shutdown?.resumePoint?.toLowerCase().includes(q);
        return matchesDate || matchesText || matchesShutdown;
      }
      return true;
    });

  const getMetricName = (metricId: string): string => {
    const found = systemConfig.metrics.find((m) => m.id === metricId);
    return found ? `${found.icon} ${found.name}` : metricId;
  };

  return (
    <div className="flex-1 h-full overflow-y-auto bg-neutral-50 dark:bg-[#141416] p-4 sm:p-8 lg:p-12 transition-colors duration-200">
      <div className="max-w-5xl xl:max-w-6xl mx-auto space-y-8 sm:space-y-10 pb-24">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/60 dark:border-neutral-800/80 pb-6">
          <div>
            <span className="text-xs sm:text-sm font-bold tracking-wider text-amber-600 dark:text-amber-400 uppercase">
              Chronicles
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-neutral-900 dark:text-neutral-100 tracking-tight mt-1">
              Journal Timeline
            </h2>
            <p className="text-sm sm:text-base text-neutral-500 dark:text-neutral-400 mt-1">
              Historical telemetry and reflections preserving original context.
            </p>
          </div>

          {/* Search Bar */}
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Search reflections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="py-2.5 pl-10 pr-4 text-sm bg-white dark:bg-[#1c1c1f] border border-neutral-200 dark:border-neutral-700/80 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500/50 text-neutral-800 dark:text-neutral-200 shadow-xs"
              />
            </div>

            {/* Filter */}
            <div className="flex items-center p-1.5 rounded-2xl bg-white dark:bg-[#1c1c1f] border border-neutral-200 dark:border-neutral-700/80 shadow-xs">
              <button
                onClick={() => setFilterType('all')}
                className={`py-1.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold ${
                  filterType === 'all'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterType('morning')}
                className={`py-1.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold ${
                  filterType === 'morning'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                🌅 Morning
              </button>
              <button
                onClick={() => setFilterType('evening')}
                className={`py-1.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold ${
                  filterType === 'evening'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                🌙 Evening
              </button>
            </div>
          </div>
        </div>

        {/* Timeline Entries List */}
        {filteredEntries.length === 0 ? (
          <div className="p-10 text-center bg-white dark:bg-[#1c1c1f] rounded-3xl border border-neutral-200/80 dark:border-neutral-800 text-neutral-400 text-sm">
            No entries found matching criteria.
          </div>
        ) : (
          <div className="space-y-5">
            {filteredEntries.map((entry) => {
              const excerpt =
                entry.responses.howAreYou ||
                entry.responses.whatMattered ||
                entry.responses.mentalDump ||
                entry.responses.anythingImportant ||
                'Telemetry recorded';

              return (
                <div
                  key={entry.id}
                  onClick={() => setSelectedEntry(entry)}
                  className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 hover:border-amber-400/80 dark:hover:border-amber-500/80 cursor-pointer transition-all shadow-sm hover:shadow-md space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 font-bold text-base shadow-xs">
                        {entry.entryType === 'morning' ? (
                          <Sun className="w-5 h-5 text-amber-500" />
                        ) : (
                          <Moon className="w-5 h-5 text-indigo-400" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2.5">
                          <h4 className="font-extrabold text-base sm:text-lg text-neutral-900 dark:text-neutral-100">
                            {entry.date}
                          </h4>
                          <span className="text-xs uppercase font-bold text-neutral-400 font-mono bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-md">
                            {entry.mode} mode
                          </span>
                        </div>
                        <span className="text-xs text-neutral-400 capitalize font-medium">
                          {entry.entryType} Check-in
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2.5">
                      {entry.relationship?.reflected && (
                        <span
                          title="Relationship reflection included"
                          className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-500 text-xs"
                        >
                          <Heart className="w-4 h-4 fill-current" />
                        </span>
                      )}
                      {entry.shutdown?.resumePoint && (
                        <span
                          title="Shutdown Resume Point"
                          className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 text-xs"
                        >
                          <Lock className="w-4 h-4" />
                        </span>
                      )}
                      <ChevronRight className="w-5 h-5 text-neutral-400" />
                    </div>
                  </div>

                  {/* Compact Metrics Pills */}
                  {Object.keys(entry.metricValues).length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {Object.entries(entry.metricValues).map(([k, val]) => {
                        if (val === undefined || val === null) return null;
                        const displayVal =
                          val === true ? '✓' : val === false ? '✗' : String(val);
                        return (
                          <span
                            key={k}
                            className="text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 px-3 py-1 rounded-xl flex items-center space-x-1.5"
                          >
                            <span>{getMetricName(k)}:</span>
                            <span className="text-amber-600 dark:text-amber-400 font-bold">
                              {displayVal}
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Excerpt */}
                  <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-300 line-clamp-2 leading-relaxed">
                    {excerpt}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* FULL ENTRY DETAIL MODAL */}
      {selectedEntry && (
        <div
          onClick={() => setSelectedEntry(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[85vh] overflow-y-auto bg-white dark:bg-[#1c1c1f] rounded-3xl p-7 sm:p-9 space-y-7 shadow-2xl border border-neutral-200 dark:border-neutral-800"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  {selectedEntry.entryType} • {selectedEntry.mode} Mode
                </span>
                <h3 className="font-black text-2xl text-neutral-900 dark:text-neutral-100 mt-0.5">
                  {selectedEntry.date}
                </h3>
              </div>
              <button
                onClick={() => setSelectedEntry(null)}
                className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Metrics Snapshot */}
            {Object.keys(selectedEntry.metricValues).length > 0 && (
              <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-700/60 space-y-3">
                <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                  Recorded Telemetry
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {Object.entries(selectedEntry.metricValues).map(([k, val]) => (
                    <div key={k} className="text-sm">
                      <span className="text-neutral-500 block truncate">{getMetricName(k)}</span>
                      <span className="font-extrabold text-neutral-900 dark:text-neutral-100 text-base">
                        {val === true ? 'Yes' : val === false ? 'No' : String(val)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Written Responses */}
            <div className="space-y-5 text-base leading-relaxed">
              {Object.entries(selectedEntry.responses).map(([key, value]) => {
                if (!value) return null;
                const labels: Record<string, string> = {
                  howAreYou: 'How are you today?',
                  whatMattered: 'What mattered today?',
                  movedForward: 'What moved forward?',
                  needsAttentionTomorrow: 'Needs attention tomorrow:',
                  anythingImportant: 'Important Note:',
                  tomorrowPlan: 'Tomorrow:',
                  mentalDump: '🧠 Mental Dump:',
                  friction: '⚡ Friction:',
                  pattern: '🔍 Pattern:',
                  invisibleMaintenance: '🛠️ Invisible Maintenance:',
                  incubation: '💡 Incubation Idea:',
                };
                return (
                  <div key={key} className="space-y-1.5">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-400 block">
                      {labels[key] || key}
                    </span>
                    <p className="text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap font-medium">
                      {value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Relationship Reflection */}
            {selectedEntry.relationship?.reflected && (
              <div className="p-5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40 space-y-2.5 text-sm">
                <div className="flex items-center space-x-2 text-rose-600 dark:text-rose-400 font-bold">
                  <Heart className="w-4 h-4 fill-current" />
                  <span>Relationship Reflection</span>
                </div>
                <div className="flex space-x-5 font-semibold text-neutral-700 dark:text-neutral-300">
                  <span>Connection: {selectedEntry.relationship.connection}/10</span>
                  <span>Autonomy: {selectedEntry.relationship.autonomy}/10</span>
                  <span>Respect: {selectedEntry.relationship.respect}/10</span>
                </div>
                {selectedEntry.relationship.broughtCloser && (
                  <p><strong>Brought closer:</strong> {selectedEntry.relationship.broughtCloser}</p>
                )}
                {selectedEntry.relationship.createdDistance && (
                  <p><strong>Created distance:</strong> {selectedEntry.relationship.createdDistance}</p>
                )}
              </div>
            )}

            {/* Shutdown Resume Point */}
            {selectedEntry.shutdown?.resumePoint && (
              <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/40 text-sm space-y-1">
                <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider text-xs">
                  Evening Resume Point Saved:
                </span>
                <p className="font-bold text-neutral-900 dark:text-neutral-100 text-base">
                  "{selectedEntry.shutdown.resumePoint}"
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
