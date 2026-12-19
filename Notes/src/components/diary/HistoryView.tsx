import React, { useState } from 'react';
import type { JournalEntry, SystemConfig } from '../../types/diary';
import { Search, Heart, Lock, Sun, Moon, X, ChevronRight } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

interface HistoryViewProps {
  entries: JournalEntry[];
  systemConfig: SystemConfig;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ entries, systemConfig }) => {
  const { tr, trDynamic } = useI18n();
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
    return found ? `${found.icon} ${trDynamic(found.name)}` : metricId;
  };

  return (
    <div className="flex-1 h-full overflow-y-auto bg-white dark:bg-[#000000] text-black dark:text-white p-4 sm:p-8 lg:p-12 transition-colors duration-200">
      <div className="max-w-5xl xl:max-w-6xl mx-auto space-y-8 sm:space-y-10 pb-24">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-300 pb-6">
          <div>
            <span className="text-xs sm:text-sm font-mono font-bold tracking-wider text-[#b85d2b] uppercase">
              {tr('Chronicles')}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-black tracking-tight mt-1">
              {tr('Journal Timeline')}
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 font-mono mt-1">
              {tr('Historical telemetry and reflections preserving original context.')}
            </p>
          </div>

          {/* Search Bar & Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                placeholder={tr('Search reflections...')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="py-2.5 pl-10 pr-4 text-sm bg-white border border-neutral-300 rounded-2xl outline-none focus:ring-2 focus:ring-[#b85d2b] text-black placeholder:text-neutral-400 shadow-xs"
              />
            </div>

            {/* Filter */}
            <div className="flex items-center p-1.5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 shadow-xs">
              <button
                onClick={() => setFilterType('all')}
                className={`py-1.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  filterType === 'all'
                    ? 'bg-[#b85d2b] text-white shadow-xs'
                    : 'text-neutral-600 hover:text-black'
                }`}
              >
                {tr('All')}
              </button>
              <button
                onClick={() => setFilterType('morning')}
                className={`py-1.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  filterType === 'morning'
                    ? 'bg-[#b85d2b] text-white shadow-xs'
                    : 'text-neutral-600 hover:text-black'
                }`}
              >
                🌅 {tr('Morning')}
              </button>
              <button
                onClick={() => setFilterType('evening')}
                className={`py-1.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  filterType === 'evening'
                    ? 'bg-[#b85d2b] text-white shadow-xs'
                    : 'text-neutral-600 hover:text-black'
                }`}
              >
                🌙 {tr('Evening')}
              </button>
            </div>
          </div>
        </div>

        {/* Timeline Entries List */}
        {filteredEntries.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-[28px] border border-neutral-300 text-neutral-600 text-sm font-medium shadow-xs">
            {tr('No entries found matching criteria.')}
          </div>
        ) : (
          <div className="space-y-5">
            {filteredEntries.map((entry) => {
              const excerpt =
                entry.responses.howAreYou ||
                entry.responses.whatMattered ||
                entry.responses.mentalDump ||
                entry.responses.anythingImportant ||
                tr('Telemetry recorded');

              return (
                <div
                  key={entry.id}
                  onClick={() => setSelectedEntry(entry)}
                  className="p-6 sm:p-7 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 hover:border-[#b85d2b] cursor-pointer transition-all shadow-xs space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-10 h-10 rounded-2xl bg-[#f4f4f6] border border-neutral-300 flex items-center justify-center font-bold text-base shadow-xs">
                        {entry.entryType === 'morning' ? (
                          <Sun className="w-5 h-5 text-[#b85d2b]" />
                        ) : (
                          <Moon className="w-5 h-5 text-indigo-500" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2.5">
                          <h4 className="font-extrabold text-base sm:text-lg text-black">
                            {entry.date}
                          </h4>
                          <span className="text-xs uppercase font-bold text-black font-mono bg-[#f4f4f6] border border-neutral-300 px-2 py-0.5 rounded-md">
                            {tr('{mode} mode', { mode: trDynamic(entry.mode) })}
                          </span>
                        </div>
                        <span className="text-xs text-neutral-600 capitalize font-medium">
                          {tr('{type} Check-in', { type: trDynamic(entry.entryType) })}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2.5">
                      {entry.relationship?.reflected && (
                        <span
                          title={tr('Relationship reflection included')}
                          className="p-1.5 rounded-lg bg-rose-100 border border-rose-300 text-rose-600 text-xs"
                        >
                          <Heart className="w-4 h-4 fill-current" />
                        </span>
                      )}
                      {entry.shutdown?.resumePoint && (
                        <span
                          title={tr('Shutdown Resume Point')}
                          className="p-1.5 rounded-lg bg-white border border-neutral-300 text-[#b85d2b] text-xs"
                        >
                          <Lock className="w-4 h-4" />
                        </span>
                      )}
                      <ChevronRight className="w-5 h-5 text-neutral-500" />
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
                            className="text-xs font-semibold bg-white border border-neutral-300 text-black px-3 py-1 rounded-xl flex items-center space-x-1.5"
                          >
                            <span>{getMetricName(k)}:</span>
                            <span className="text-[#b85d2b] font-bold">
                              {displayVal}
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Excerpt */}
                  <p className="text-sm sm:text-base text-neutral-800 line-clamp-2 leading-relaxed font-medium">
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
            className="w-full max-w-3xl max-h-[85vh] overflow-y-auto bg-white text-black rounded-[28px] sm:rounded-[32px] p-7 sm:p-9 space-y-7 shadow-2xl border border-neutral-300"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-neutral-300 pb-4">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
                  {trDynamic(selectedEntry.entryType)} • {tr('{mode} mode', { mode: trDynamic(selectedEntry.mode) })}
                </span>
                <h3 className="font-black text-2xl text-black mt-0.5">
                  {selectedEntry.date}
                </h3>
              </div>
              <button
                onClick={() => setSelectedEntry(null)}
                className="p-2 rounded-xl text-neutral-500 hover:text-black hover:bg-neutral-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Metrics Snapshot */}
            {Object.keys(selectedEntry.metricValues).length > 0 && (
              <div className="p-5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 space-y-3 shadow-xs">
                <span className="text-xs font-mono font-bold text-[#b85d2b] uppercase tracking-wider">
                  {tr('Recorded Telemetry')}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {Object.entries(selectedEntry.metricValues).map(([k, val]) => (
                    <div key={k} className="text-sm">
                      <span className="text-neutral-600 block truncate font-medium">{getMetricName(k)}</span>
                      <span className="font-mono font-black text-black text-base">
                        {val === true ? tr('Yes') : val === false ? tr('No') : String(val)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Written Responses */}
            <div className="space-y-4 text-base leading-relaxed">
              {Object.entries(selectedEntry.responses).map(([key, value]) => {
                if (!value) return null;
                const labels: Record<string, string> = {
                  howAreYou: tr('How are you today?'),
                  whatMattered: tr('What mattered today?'),
                  movedForward: tr('What moved forward?'),
                  needsAttentionTomorrow: tr('Needs attention tomorrow:'),
                  anythingImportant: tr('Important Note:'),
                  tomorrowPlan: tr('Tomorrow:'),
                  mentalDump: tr('🧠 Mental Dump:'),
                  friction: tr('⚡ Friction:'),
                  pattern: tr('🔍 Pattern:'),
                  invisibleMaintenance: tr('🛠️ Invisible Maintenance:'),
                  incubation: tr('💡 Incubation Idea:'),
                };
                return (
                  <div key={key} className="space-y-1.5">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b] block">
                      {labels[key] || key}
                    </span>
                    <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 text-black whitespace-pre-wrap font-medium shadow-xs">
                      {value}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Relationship Reflection */}
            {selectedEntry.relationship?.reflected && (
              <div className="p-5 rounded-2xl bg-rose-50/50 border border-rose-200 space-y-2.5 text-sm text-black shadow-xs">
                <div className="flex items-center space-x-2 text-rose-600 font-bold">
                  <Heart className="w-4 h-4 fill-current" />
                  <span>{tr('Relationship Reflection')}</span>
                </div>
                <div className="flex space-x-5 font-semibold text-neutral-800">
                  <span>{tr('Connection')}: {selectedEntry.relationship.connection}/10</span>
                  <span>{tr('Autonomy')}: {selectedEntry.relationship.autonomy}/10</span>
                  <span>{tr('Respect')}: {selectedEntry.relationship.respect}/10</span>
                </div>
                {selectedEntry.relationship.broughtCloser && (
                  <p className="text-neutral-800"><strong>{tr('Brought closer:')}</strong> {selectedEntry.relationship.broughtCloser}</p>
                )}
                {selectedEntry.relationship.createdDistance && (
                  <p className="text-neutral-800"><strong>{tr('Created distance:')}</strong> {selectedEntry.relationship.createdDistance}</p>
                )}
              </div>
            )}

            {/* Shutdown Resume Point */}
            {selectedEntry.shutdown?.resumePoint && (
              <div className="p-5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 text-sm space-y-1 shadow-xs">
                <span className="font-mono font-bold text-[#b85d2b] uppercase tracking-wider text-xs">
                  {tr('Evening Resume Point Saved:')}
                </span>
                <p className="font-bold text-black text-base">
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
