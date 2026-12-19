import React, { useState } from 'react';
import type { StateConfig, StateCheckin } from '../../types/state';
import type { MetricConfig } from '../../types/diary';
import {
  formatRelativeTime,
  addStateCheckin,
} from '../../services/stateStorage';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Tag,
  Clock,
  Sparkles,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { SegmentedBarGauge } from '../telemetry/TelemetryWidgets';
import { useI18n } from '../../i18n/I18nContext';

interface QuickCheckinViewProps {
  config: StateConfig;
  energyMetric?: MetricConfig;
  noiseMetric?: MetricConfig;
  lastCheckin: StateCheckin | null;
  onCheckinSaved: (newCheckin: StateCheckin) => void;
  onViewTimeline: () => void;
}

export const QuickCheckinView: React.FC<QuickCheckinViewProps> = ({
  config,
  energyMetric,
  noiseMetric,
  lastCheckin,
  onCheckinSaved,
  onViewTimeline,
}) => {
  const { t, tr, trDynamic, language } = useI18n();
  // Form State
  const [selectedStateIds, setSelectedStateIds] = useState<string[]>([]);
  const [energy, setEnergy] = useState<number>(6);
  const [mentalNoise, setMentalNoise] = useState<number>(4);
  const [selectedNeeds, setSelectedNeeds] = useState<string[]>([]);

  // Optional Context (Progressive Disclosure)
  const [showContext, setShowContext] = useState<boolean>(false);
  const [whatDoing, setWhatDoing] = useState<string>('');
  const [whereAreYou, setWhereAreYou] = useState<string>('');
  const [whoWith, setWhoWith] = useState<string>('');
  const [whatHappened, setWhatHappened] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [tagInput, setTagInput] = useState<string>('');
  const [tags, setTags] = useState<string[]>([]);

  // Confirmation State
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [savedCheckin, setSavedCheckin] = useState<StateCheckin | null>(null);

  const activeStates = config.states.filter((s) => !s.isArchived);
  const activeNeeds = config.needs.filter((n) => !n.isArchived);

  const handleToggleState = (stateId: string) => {
    setSelectedStateIds((prev) =>
      prev.includes(stateId) ? prev.filter((id) => id !== stateId) : [...prev, stateId]
    );
  };

  const handleToggleNeed = (needId: string) => {
    setSelectedNeeds((prev) =>
      prev.includes(needId) ? prev.filter((id) => id !== needId) : [...prev, needId]
    );
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = tagInput.trim().replace(/^#/, '');
      if (val && !tags.includes(val)) {
        setTags([...tags, val]);
        setTagInput('');
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStateIds.length === 0) return;

    const hasContext =
      whatDoing.trim() ||
      whereAreYou.trim() ||
      whoWith.trim() ||
      whatHappened.trim() ||
      note.trim() ||
      tags.length > 0;

    const newEntry = addStateCheckin({
      stateIds: selectedStateIds,
      stateId: selectedStateIds[0],
      energy,
      mentalNoise,
      needs: selectedNeeds,
      context: hasContext
        ? {
            whatAreYouDoing: whatDoing.trim() || undefined,
            whereAreYou: whereAreYou.trim() || undefined,
            whoAreYouWith: whoWith.trim() || undefined,
            whatHappened: whatHappened.trim() || undefined,
            note: note.trim() || undefined,
            tags: tags.length > 0 ? tags : undefined,
          }
        : undefined,
    });

    setSavedCheckin(newEntry);
    setJustSaved(true);
    onCheckinSaved(newEntry);

    // Reset fields for subsequent checkin
    setSelectedStateIds([]);
    setSelectedNeeds([]);
    setShowContext(false);
    setWhatDoing('');
    setWhereAreYou('');
    setWhoWith('');
    setWhatHappened('');
    setNote('');
    setTags([]);
  };

  // Find last check-in state details
  const displayLastCheckin = savedCheckin || lastCheckin;
  const lastStateObjs = displayLastCheckin
    ? (displayLastCheckin.stateIds && displayLastCheckin.stateIds.length > 0
        ? displayLastCheckin.stateIds
        : [displayLastCheckin.stateId || '']
      )
        .map((id) => config.states.find((s) => s.id === id))
        .filter(Boolean)
    : [];

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-in fade-in duration-200">
      {/* Top Telemetry Header & Status Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-300">
        <div>
          <span className="text-xs font-mono font-bold tracking-wider uppercase text-[#b85d2b]">
            {t.modules.state.instantTelemetry}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-black tracking-tight mt-0.5">
            {t.modules.state.question}
          </h2>
        </div>

        {displayLastCheckin && lastStateObjs.length > 0 && (
          <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white border border-neutral-300 text-xs sm:text-sm text-neutral-700 shadow-xs">
            <Clock className="w-4 h-4 text-[#b85d2b]" />
            <span>
              {t.modules.state.lastCheckin}{' '}
              <strong className="font-semibold text-black">
                {lastStateObjs.map((s) => `${s?.emoji} ${trDynamic(s?.name)}`).join(', ')}
              </strong>{' '}
              — {formatRelativeTime(displayLastCheckin.timestamp, language)}
            </span>
          </div>
        )}
      </div>

      {/* Confirmation Banner */}
      {justSaved && (
        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center space-x-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold text-sm sm:text-base text-emerald-900">
                {t.modules.state.stateSaved}
              </p>
              <p className="text-xs sm:text-sm text-emerald-700">
                {t.modules.state.stateSavedSub}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => setJustSaved(false)}
              className="px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-xl bg-white text-black border border-neutral-300 hover:bg-neutral-100 transition-colors shadow-2xs"
            >
              {t.modules.state.logAnother}
            </button>
            <button
              onClick={onViewTimeline}
              className="px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-2xs"
            >
              {t.modules.state.viewTimeline}
            </button>
          </div>
        </div>
      )}

      {/* Check-in Form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Step 1: Select State(s) */}
        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <div className="flex items-center space-x-2.5">
              <label className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-600">
                {tr('1. States')}
              </label>
              {selectedStateIds.length > 0 && (
                <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#b85d2b] text-white shadow-2xs">
                  {tr('{n} selected', { n: selectedStateIds.length })}
                </span>
              )}
            </div>
            <span className="text-xs text-neutral-500 font-mono">{tr('Select all that apply to this moment')}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
            {activeStates.map((state) => {
              const isSelected = selectedStateIds.includes(state.id);
              return (
                <button
                  key={state.id}
                  type="button"
                  onClick={() => handleToggleState(state.id)}
                  className={`flex items-center space-x-3 p-3.5 sm:p-4 rounded-[22px] text-left border transition-all duration-150 active:scale-[0.98] ${
                    isSelected
                      ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-md ring-2 ring-[#b85d2b]/30'
                      : 'bg-white text-black border-neutral-300 hover:border-neutral-400 shadow-xs'
                  }`}
                >
                  <span className="text-2xl sm:text-3xl shrink-0 select-none">
                    {state.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-black text-sm sm:text-base leading-tight truncate">
                      {trDynamic(state.name)}
                    </p>
                    {state.description && (
                      <p
                        className={`text-xs truncate mt-0.5 ${
                          isSelected
                            ? 'text-neutral-200'
                            : 'text-neutral-600'
                        }`}
                      >
                        {trDynamic(state.description)}
                      </p>
                    )}
                  </div>
                  {isSelected && (
                    <Check className="w-4 h-4 shrink-0 text-white" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Core Metrics (Energy & Mental Noise) - Industrial Card */}
        <div className="p-6 sm:p-7 rounded-[28px] bg-white text-black border border-neutral-300 space-y-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-neutral-300/80 pb-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#b85d2b] font-mono">
                {tr('2. Core Telemetry')}
              </span>
              <h3 className="font-black text-base sm:text-lg text-black">
                {tr('Physiological & Cognitive Metrics')}
              </h3>
            </div>
            <span className="text-xs text-neutral-600 font-mono">{tr('1 – 10 Scale')}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {/* Energy */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-xl">⚡</span>
                  <div>
                    <span className="font-black text-sm sm:text-base text-black">
                      {trDynamic(energyMetric?.name) || tr('Energy')}
                    </span>
                    <p className="text-xs text-neutral-600 font-mono">
                      {tr('Physical and mental stamina')}
                    </p>
                  </div>
                </div>
                <span className="text-lg font-black px-2.5 py-1 rounded-xl bg-[#f4f4f6] text-[#b85d2b] border border-neutral-300 font-mono">
                  {energy} / 10
                </span>
              </div>

              {/* Segmented Bar Preview */}
              <div className="py-1">
                <SegmentedBarGauge
                  value={energy}
                  max={10}
                  barsCount={20}
                  activeColor="#b85d2b"
                  inactiveColor="#c7c7cc"
                  heightClass="h-7"
                />
              </div>

              {/* 10-point button selector */}
              <div className="grid grid-cols-10 gap-1 sm:gap-1.5 pt-1">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setEnergy(val)}
                    className={`h-9 sm:h-10 rounded-xl font-mono text-xs sm:text-sm transition-all duration-100 ${
                      energy === val
                        ? 'bg-[#b85d2b] text-white shadow-xs font-black scale-105'
                        : 'bg-white text-black hover:bg-neutral-100 border border-neutral-300 font-bold'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Mental Noise */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-xl">🧠</span>
                  <div>
                    <span className="font-black text-sm sm:text-base text-black">
                      {trDynamic(noiseMetric?.name) || tr('Mental Noise')}
                    </span>
                    <p className="text-xs text-neutral-600 font-mono">
                      {tr('Chatter, anxiety, or calm focus')}
                    </p>
                  </div>
                </div>
                <span className="text-lg font-black px-2.5 py-1 rounded-xl bg-[#f4f4f6] text-black border border-neutral-300 font-mono">
                  {mentalNoise} / 10
                </span>
              </div>

              {/* Segmented Bar Preview */}
              <div className="py-1">
                <SegmentedBarGauge
                  value={mentalNoise}
                  max={10}
                  barsCount={20}
                  activeColor="#000000"
                  inactiveColor="#c7c7cc"
                  heightClass="h-7"
                />
              </div>

              {/* 10-point button selector */}
              <div className="grid grid-cols-10 gap-1 sm:gap-1.5 pt-1">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setMentalNoise(val)}
                    className={`h-9 sm:h-10 rounded-xl font-mono text-xs sm:text-sm transition-all duration-100 ${
                      mentalNoise === val
                        ? 'bg-[#b85d2b] text-white shadow-xs font-black scale-105'
                        : 'bg-white text-black hover:bg-neutral-100 border border-neutral-300 font-bold'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: Needs Selector - Industrial Crisp White Card */}
        <div className="p-6 sm:p-7 rounded-[28px] bg-white text-black border border-neutral-300 space-y-4 shadow-xs">
          <div className="flex items-baseline justify-between border-b border-neutral-300/80 pb-3">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
                {tr('3. Needs')}
              </span>
              <h3 className="font-black text-base sm:text-lg text-black">
                {tr('What do you feel you need right now?')}
              </h3>
            </div>
            <span className="text-xs text-neutral-600 font-mono">{tr('Select any that apply')}</span>
          </div>

          <div className="flex flex-wrap gap-2 sm:gap-2.5 pt-1">
            {activeNeeds.map((need) => {
              const isSelected = selectedNeeds.includes(need.id);
              return (
                <button
                  key={need.id}
                  type="button"
                  onClick={() => handleToggleNeed(need.id)}
                  className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-150 active:scale-95 border ${
                    isSelected
                      ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-xs'
                      : 'bg-[#f4f4f6] text-black border-neutral-300 hover:border-neutral-400'
                  }`}
                >
                  {need.emoji && <span className="select-none">{need.emoji}</span>}
                  <span>{trDynamic(need.name)}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 ml-1" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 4: Optional Context (Progressive Disclosure) - Industrial White Card */}
        <div className="rounded-[28px] bg-white text-black border border-neutral-300 overflow-hidden shadow-xs transition-all">
          <button
            type="button"
            onClick={() => setShowContext(!showContext)}
            className="w-full p-5 sm:p-6 flex items-center justify-between text-left hover:bg-neutral-50 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-xl bg-[#f4f4f6] border border-neutral-300 flex items-center justify-center text-[#b85d2b]">
                <Plus
                  className={`w-4 h-4 transition-transform duration-200 ${
                    showContext ? 'rotate-45 text-[#b85d2b]' : ''
                  }`}
                />
              </div>
              <div>
                <span className="font-black text-sm sm:text-base text-black">
                  {showContext ? tr('Context (Expanded)') : tr('+ Add context')}
                </span>
                <p className="text-xs text-neutral-600 font-mono">
                  {tr('Optional: Activity, location, companions, or quick note')}
                </p>
              </div>
            </div>
            {showContext ? (
              <ChevronUp className="w-5 h-5 text-black" />
            ) : (
              <ChevronDown className="w-5 h-5 text-black" />
            )}
          </button>

          {showContext && (
            <div className="p-6 sm:p-7 pt-2 border-t border-neutral-300 space-y-5 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold uppercase text-neutral-600">
                    {tr('What are you doing?')}
                  </label>
                  <input
                    type="text"
                    value={whatDoing}
                    onChange={(e) => setWhatDoing(e.target.value)}
                    placeholder={tr('e.g. Debugging code, lunch break, walk...')}
                    className="w-full py-2.5 px-3.5 text-sm rounded-xl bg-white border border-neutral-300 outline-none focus:border-[#b85d2b] text-black placeholder:text-neutral-400 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold uppercase text-neutral-600">
                    {tr('Where are you?')}
                  </label>
                  <input
                    type="text"
                    value={whereAreYou}
                    onChange={(e) => setWhereAreYou(e.target.value)}
                    placeholder={tr('e.g. Desk, living room, transit, cafe...')}
                    className="w-full py-2.5 px-3.5 text-sm rounded-xl bg-white border border-neutral-300 outline-none focus:border-[#b85d2b] text-black placeholder:text-neutral-400 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold uppercase text-neutral-600">
                    {tr('Who are you with?')}
                  </label>
                  <input
                    type="text"
                    value={whoWith}
                    onChange={(e) => setWhoWith(e.target.value)}
                    placeholder={tr('e.g. Solo, partner, team, friends...')}
                    className="w-full py-2.5 px-3.5 text-sm rounded-xl bg-white border border-neutral-300 outline-none focus:border-[#b85d2b] text-black placeholder:text-neutral-400 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold uppercase text-neutral-600">
                    {tr('What happened?')}
                  </label>
                  <input
                    type="text"
                    value={whatHappened}
                    onChange={(e) => setWhatHappened(e.target.value)}
                    placeholder={tr('e.g. Finished presentation, noisy call...')}
                    className="w-full py-2.5 px-3.5 text-sm rounded-xl bg-white border border-neutral-300 outline-none focus:border-[#b85d2b] text-black placeholder:text-neutral-400 font-medium"
                  />
                </div>
              </div>

              {/* Note */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono font-bold uppercase text-neutral-600">
                  {tr('Optional Note')}
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={tr('Raw thought or neutral note without turning it into a project...')}
                  className="w-full p-3.5 text-sm rounded-xl bg-white border border-neutral-300 outline-none focus:border-[#b85d2b] resize-none text-black placeholder:text-neutral-400 leading-relaxed font-medium"
                />
              </div>

              {/* Custom Tags */}
              <div className="space-y-2">
                <label className="text-xs font-mono font-bold uppercase text-neutral-600">
                  {tr('Tags (Press Enter or comma)')}
                </label>
                <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-white border border-neutral-300">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-neutral-200 text-neutral-800 text-xs font-semibold"
                    >
                      <Tag className="w-3 h-3 text-neutral-500" />
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:text-red-500 ml-1 text-xs"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                    placeholder={tags.length === 0 ? tr('e.g. deep-work, meeting, slump...') : tr('Add tag...')}
                    className="flex-1 min-w-[120px] bg-transparent text-sm outline-none text-black font-medium"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Primary Save Action */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={selectedStateIds.length === 0}
            className={`w-full py-4 sm:py-5 px-6 rounded-full font-black text-base sm:text-lg transition-all duration-200 flex items-center justify-center space-x-2.5 shadow-md ${
              selectedStateIds.length > 0
                ? 'bg-[#b85d2b] hover:bg-[#a24f22] text-white hover:scale-[1.005] active:scale-[0.99] cursor-pointer'
                : 'bg-neutral-200 text-neutral-400 cursor-not-allowed border border-neutral-300'
            }`}
          >
            <span>
              {tr('Record State')} {selectedStateIds.length > 0 ? `(${selectedStateIds.length})` : ''}
            </span>
            <Sparkles className="w-5 h-5" />
          </button>
          {selectedStateIds.length === 0 && (
            <p className="text-center text-xs text-neutral-500 font-mono mt-2">
              {tr('Select one or more states above to enable record.')}
            </p>
          )}
        </div>
      </form>
    </div>
  );
};
