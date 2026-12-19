import React, { useState, useMemo } from 'react';
import type { StateConfig, StateCheckin, TimeOfDay } from '../../types/state';
import {
  Clock,
  Filter,
  Trash2,
  Tag,
  Zap,
  Brain,
  Calendar,
  ChevronDown,
  ChevronUp,
  Search,
  X,
} from 'lucide-react';
import { deleteStateCheckin } from '../../services/stateStorage';
import { useI18n } from '../../i18n/I18nContext';

interface StateTimelineViewProps {
  config: StateConfig;
  checkins: StateCheckin[];
  onCheckinsUpdated: () => void;
  onSelectStateFilter?: (stateId: string) => void;
}

export const StateTimelineView: React.FC<StateTimelineViewProps> = ({
  config,
  checkins,
  onCheckinsUpdated,
}) => {
  const { tr, trDynamic, languageMeta } = useI18n();
  // Filters
  const [filterStateId, setFilterStateId] = useState<string>('all');
  const [filterTimeOfDay, setFilterTimeOfDay] = useState<string>('all');
  const [minEnergy, setMinEnergy] = useState<number>(1);
  const [minNoise, setMinNoise] = useState<number>(1);
  const [tagSearch, setTagSearch] = useState<string>('');
  const [showFilters, setShowFilters] = useState<boolean>(false);

  const stateMap = useMemo(() => {
    const map = new Map<string, { name: string; emoji: string }>();
    config.states.forEach((s) => map.set(s.id, { name: s.name, emoji: s.emoji }));
    return map;
  }, [config.states]);

  const needMap = useMemo(() => {
    const map = new Map<string, { name: string; emoji?: string }>();
    config.needs.forEach((n) => map.set(n.id, { name: n.name, emoji: n.emoji }));
    return map;
  }, [config.needs]);

  // Filtered checkins
  const filteredCheckins = useMemo(() => {
    return checkins.filter((c) => {
      if (filterStateId !== 'all') {
        const ids =
          Array.isArray(c.stateIds) && c.stateIds.length > 0
            ? c.stateIds
            : c.stateId
            ? [c.stateId]
            : [];
        if (!ids.includes(filterStateId)) return false;
      }
      if (filterTimeOfDay !== 'all' && c.timeOfDay !== filterTimeOfDay) return false;
      if (typeof c.energy === 'number' && c.energy < minEnergy) return false;
      if (typeof c.mentalNoise === 'number' && c.mentalNoise < minNoise) return false;
      if (tagSearch.trim()) {
        const query = tagSearch.toLowerCase();
        const hasMatchingTag = c.context?.tags?.some((t) => t.toLowerCase().includes(query));
        const hasMatchingNote = c.context?.note?.toLowerCase().includes(query);
        const hasMatchingDoing = c.context?.whatAreYouDoing?.toLowerCase().includes(query);
        if (!hasMatchingTag && !hasMatchingNote && !hasMatchingDoing) return false;
      }
      return true;
    });
  }, [checkins, filterStateId, filterTimeOfDay, minEnergy, minNoise, tagSearch]);

  // Group by date
  const groupedByDate = useMemo(() => {
    const groups: Record<string, StateCheckin[]> = {};
    filteredCheckins.forEach((c) => {
      if (!groups[c.date]) groups[c.date] = [];
      groups[c.date].push(c);
    });

    // Sort entries within group descending by time
    Object.keys(groups).forEach((date) => {
      groups[date].sort((a, b) => b.time.localeCompare(a.time));
    });

    // Sort dates descending
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [filteredCheckins]);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(tr('Delete this check-in entry?'))) {
      deleteStateCheckin(id);
      onCheckinsUpdated();
    }
  };

  const todayStr = new Date().toISOString().slice(0, 10);
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  const getDateLabel = (dateStr: string) => {
    if (dateStr === todayStr) return tr('Today');
    if (dateStr === yesterdayStr) return tr('Yesterday');
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString(languageMeta.locale, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  };

  const getTimeOfDayBadge = (tod?: TimeOfDay) => {
    switch (tod) {
      case 'morning':
        return `🌅 ${tr('Morning')}`;
      case 'afternoon':
        return `☀️ ${tr('Afternoon')}`;
      case 'evening':
        return `🌆 ${tr('Evening')}`;
      case 'night':
        return `🌙 ${tr('Night')}`;
      default:
        return null;
    }
  };

  const isFiltering =
    filterStateId !== 'all' ||
    filterTimeOfDay !== 'all' ||
    minEnergy > 1 ||
    minNoise > 1 ||
    tagSearch.trim() !== '';

  const handleResetFilters = () => {
    setFilterStateId('all');
    setFilterTimeOfDay('all');
    setMinEnergy(1);
    setMinNoise(1);
    setTagSearch('');
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header with Filter Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-300">
        <div>
          <span className="text-xs font-mono font-bold tracking-wider uppercase text-[#b85d2b]">
            {tr('Chronological Telemetry')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-black tracking-tight mt-0.5">
            {tr('State History & Timeline')}
          </h2>
        </div>

        <div className="flex items-center space-x-2">
          {isFiltering && (
            <button
              onClick={handleResetFilters}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl text-neutral-600 hover:text-black flex items-center space-x-1 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>{tr('Reset filters')}</span>
            </button>
          )}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-2xl border transition-all flex items-center space-x-2 ${
              showFilters || isFiltering
                ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-xs'
                : 'bg-white text-black border-neutral-300 hover:bg-neutral-100 shadow-xs'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span>{tr('Filter')}</span>
            {isFiltering && (
              <span className="w-2 h-2 rounded-full bg-white ring-2 ring-[#b85d2b]" />
            )}
          </button>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="p-5 sm:p-6 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 space-y-4 shadow-xs animate-in fade-in duration-150">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* State Filter */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase text-neutral-600">
                {tr('Primary State')}
              </label>
              <select
                value={filterStateId}
                onChange={(e) => setFilterStateId(e.target.value)}
                className="w-full py-2 px-3 text-sm rounded-xl bg-[#f4f4f6] border border-neutral-300 outline-none text-black"
              >
                <option value="all">{tr('All States')}</option>
                {config.states.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.emoji} {trDynamic(s.name)}
                  </option>
                ))}
              </select>
            </div>

            {/* Time of Day */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase text-neutral-600">
                {tr('Time of Day')}
              </label>
              <select
                value={filterTimeOfDay}
                onChange={(e) => setFilterTimeOfDay(e.target.value)}
                className="w-full py-2 px-3 text-sm rounded-xl bg-white border border-neutral-300 outline-none text-black"
              >
                <option value="all">{tr('All Times')}</option>
                <option value="morning">{tr('Morning (05:00 - 11:59)')}</option>
                <option value="afternoon">{tr('Afternoon (12:00 - 17:59)')}</option>
                <option value="evening">{tr('Evening (18:00 - 22:59)')}</option>
                <option value="night">{tr('Night (23:00 - 04:59)')}</option>
              </select>
            </div>

            {/* Min Energy */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold uppercase text-neutral-600">
                <span>{tr('Min Energy')}</span>
                <span className="text-[#b85d2b] font-black">{minEnergy}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={minEnergy}
                onChange={(e) => setMinEnergy(Number(e.target.value))}
                className="w-full accent-[#b85d2b] cursor-pointer"
              />
            </div>

            {/* Min Noise */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold uppercase text-neutral-600">
                <span>{tr('Min Mental Noise')}</span>
                <span className="text-black font-black">{minNoise}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={minNoise}
                onChange={(e) => setMinNoise(Number(e.target.value))}
                className="w-full accent-black cursor-pointer"
              />
            </div>
          </div>

          {/* Search Tags / Keywords */}
          <div className="pt-2 border-t border-neutral-300 flex items-center space-x-2">
            <Search className="w-4 h-4 text-neutral-500" />
            <input
              type="text"
              value={tagSearch}
              onChange={(e) => setTagSearch(e.target.value)}
              placeholder={tr('Search context, tags, or notes...')}
              className="flex-1 py-1.5 bg-transparent text-sm outline-none text-black placeholder:text-neutral-500"
            />
          </div>
        </div>
      )}

      {/* Check-ins Grouped by Date */}
      {groupedByDate.length === 0 ? (
        <div className="py-16 text-center rounded-[28px] sm:rounded-[32px] bg-white border border-neutral-300 text-black shadow-xs">
          <Clock className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
          <p className="font-extrabold text-base text-black">
            {tr('No state check-ins found')}
          </p>
          <p className="text-xs text-neutral-600 mt-1 max-w-sm mx-auto font-medium">
            {isFiltering
              ? tr('Try relaxing your filter criteria.')
              : tr('Record a quick snapshot above to start accumulating longitudinal telemetry.')}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedByDate.map(([dateStr, entries]) => (
            <div key={dateStr} className="space-y-3">
              {/* Date Header */}
              <div className="flex items-center space-x-3 sticky top-0 bg-white/95 backdrop-blur-sm py-2 z-10">
                <Calendar className="w-4 h-4 text-[#b85d2b]" />
                <h3 className="font-extrabold text-sm sm:text-base text-black">
                  {getDateLabel(dateStr)}
                </h3>
                <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-white text-neutral-800 border border-neutral-300">
                  {entries.length} {entries.length === 1 ? tr('check-in') : tr('check-ins')}
                </span>
                <span className="text-xs text-neutral-600 font-mono">
                  {dateStr}
                </span>
              </div>

              {/* Cards Timeline */}
              <div className="space-y-4">
                {entries.map((entry) => {
                  const stateIds =
                    Array.isArray(entry.stateIds) && entry.stateIds.length > 0
                      ? entry.stateIds
                      : entry.stateId
                      ? [entry.stateId]
                      : [];
                  const todBadge = getTimeOfDayBadge(entry.timeOfDay);

                  return (
                    <div
                      key={entry.id}
                      className="p-5 sm:p-6 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 shadow-xs space-y-4"
                    >
                      {/* Top Row: Time, States, TOD, Delete */}
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-black text-base sm:text-lg text-black mr-1">
                            {entry.time}
                          </span>
                          {stateIds.map((sid) => {
                            const stateInfo = stateMap.get(sid) || {
                              name: tr('State'),
                              emoji: '⏱️',
                            };
                            return (
                              <div
                                key={sid}
                                className="flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-white border border-neutral-300 text-black font-extrabold text-sm sm:text-base shadow-xs"
                              >
                                <span className="text-xl">{stateInfo.emoji}</span>
                                <span>{trDynamic(stateInfo.name)}</span>
                              </div>
                            );
                          })}
                          {todBadge && (
                            <span className="text-xs text-neutral-600 font-mono font-medium hidden sm:inline ml-1">
                              {todBadge}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={(e) => handleDelete(entry.id, e)}
                          title={tr('Delete check-in')}
                          className="p-2 rounded-xl text-neutral-500 hover:text-red-600 hover:bg-red-100 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Core Telemetry Indicators */}
                      {(entry.energy !== undefined || entry.mentalNoise !== undefined) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {entry.energy !== undefined && (
                            <div className="flex items-center justify-between p-3 rounded-2xl bg-white border border-neutral-300">
                              <div className="flex items-center space-x-2">
                                <Zap className="w-4 h-4 text-[#b85d2b]" />
                                <span className="text-xs font-bold text-black">
                                  {tr('Energy')}
                                </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className="w-20 sm:w-28 h-2 rounded-full bg-neutral-200 overflow-hidden">
                                  <div
                                    className="h-full bg-[#b85d2b] rounded-full"
                                    style={{ width: `${(entry.energy / 10) * 100}%` }}
                                  />
                                </div>
                                <span className="font-mono font-bold text-xs text-black">
                                  {entry.energy}/10
                                </span>
                              </div>
                            </div>
                          )}

                          {entry.mentalNoise !== undefined && (
                            <div className="flex items-center justify-between p-3 rounded-2xl bg-white border border-neutral-300">
                              <div className="flex items-center space-x-2">
                                <Brain className="w-4 h-4 text-black" />
                                <span className="text-xs font-bold text-black">
                                  {tr('Mental Noise')}
                                </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className="w-20 sm:w-28 h-2 rounded-full bg-neutral-200 overflow-hidden">
                                  <div
                                    className="h-full bg-black rounded-full"
                                    style={{ width: `${(entry.mentalNoise / 10) * 100}%` }}
                                  />
                                </div>
                                <span className="font-mono font-bold text-xs text-black">
                                  {entry.mentalNoise}/10
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Needs Tags */}
                      {entry.needs && entry.needs.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-xs font-bold uppercase text-neutral-600 mr-1 font-mono">
                            {tr('Needs:')}
                          </span>
                          {entry.needs.map((needId) => {
                            const needInfo = needMap.get(needId) || { name: needId };
                            return (
                              <span
                                key={needId}
                                className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl bg-white border border-neutral-300 text-black text-xs font-bold"
                              >
                                {needInfo.emoji && <span>{needInfo.emoji}</span>}
                                <span>{trDynamic(needInfo.name)}</span>
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {/* Context (Activity, Location, Companions, Notes, Tags) */}
                      {entry.context && (
                        <div className="pt-2 border-t border-neutral-300 space-y-2 text-xs sm:text-sm text-neutral-800">
                          {entry.context.whatAreYouDoing && (
                            <p>
                              <span className="font-bold text-neutral-600">{tr('Doing: ')}</span>
                              <span className="font-semibold text-black">{entry.context.whatAreYouDoing}</span>
                            </p>
                          )}
                          {(entry.context.whereAreYou || entry.context.whoAreYouWith) && (
                            <div className="flex flex-wrap gap-4 text-xs text-neutral-700">
                              {entry.context.whereAreYou && (
                                <span>
                                  📍 <span className="font-semibold">{entry.context.whereAreYou}</span>
                                </span>
                              )}
                              {entry.context.whoAreYouWith && (
                                <span>
                                  👥 <span className="font-semibold">{entry.context.whoAreYouWith}</span>
                                </span>
                              )}
                            </div>
                          )}
                          {entry.context.whatHappened && (
                            <p>
                              <span className="font-bold text-neutral-600">{tr('Context: ')}</span>
                              <span className="text-neutral-900">{entry.context.whatHappened}</span>
                            </p>
                          )}
                          {entry.context.note && (
                            <div className="p-3 rounded-xl bg-white border border-neutral-300 text-black italic font-serif">
                              "{entry.context.note}"
                            </div>
                          )}
                          {entry.context.tags && entry.context.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {entry.context.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-lg bg-white border border-neutral-300 text-neutral-800 text-xs font-mono font-semibold"
                                >
                                  <Tag className="w-2.5 h-2.5 text-[#b85d2b]" />
                                  <span>#{tag}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
