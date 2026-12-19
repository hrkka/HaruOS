import React, { useState, useRef, useEffect, useId, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Timer,
  Coffee,
  Settings,
  History,
  Volume2,
  VolumeX,
  Bell,
  Pin,
  PinOff,
  X,
  Trash2,
  Plus,
  HardDrive,
} from 'lucide-react';
import type { LifeArea } from '../../types/diary';
import type { PomodoroMode } from '../../types/pomodoro';
import type { UsePomodoroReturn } from '../../hooks/usePomodoro';
import { POMODORO_PRESETS, formatTimerDisplay } from '../../services/pomodoroStorage';
import { SegmentedBarGauge } from '../telemetry/TelemetryWidgets';
import { useI18n } from '../../i18n/I18nContext';

interface PomodoroHeaderControlProps {
  pomodoro: UsePomodoroReturn;
  areas: LifeArea[];
  externalToggleSignal?: number;
}

export const PomodoroHeaderControl: React.FC<PomodoroHeaderControlProps> = ({
  pomodoro,
  areas,
  externalToggleSignal = 0,
}) => {
  const { t, languageMeta, timeFormat } = useI18n();
  const {
    settings,
    runtime,
    sessions,
    progressPercent,
    todayFocusCount,
    todayFocusMinutes,
    notificationPermission,
    toggleRun,
    reset,
    skip,
    switchMode,
    addMinutes,
    setCurrentTask,
    setLinkedAreaId,
    updateSettings,
    applyPreset,
    deleteSession,
    clearSessions,
    requestNotificationPermission,
    testSound,
  } = pomodoro;

  const reactId = useId().replace(/:/g, '');
  const popoverId = `pomodoro-panel-${reactId}`;
  const anchorName = `--pomodoro-anchor-${reactId}`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const [panelTab, setPanelTab] = useState<'timer' | 'log' | 'settings'>('timer');
  const [isOpen, setIsOpen] = useState(false);

  const supportsNativePopover = useMemo(
    () => typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover'),
    []
  );

  const modeMetaMap: Record<
    PomodoroMode,
    { shortLabel: string; label: string; accent: string }
  > = useMemo(
    () => ({
      focus: {
        shortLabel: t.pomodoro.focus,
        label: t.pomodoro.focusSession,
        accent: '#b85d2b',
      },
      shortBreak: {
        shortLabel: t.pomodoro.shortBreak,
        label: t.pomodoro.shortBreakSession,
        accent: '#059669',
      },
      longBreak: {
        shortLabel: t.pomodoro.longBreak,
        label: t.pomodoro.longBreakSession,
        accent: '#2563eb',
      },
    }),
    [t]
  );

  useEffect(() => {
    const el = popoverRef.current;
    if (!el || !supportsNativePopover) return;

    const handleToggle = (e: Event) => {
      const toggleEvent = e as ToggleEvent;
      setIsOpen(toggleEvent.newState === 'open');
    };
    el.addEventListener('toggle', handleToggle);
    return () => el.removeEventListener('toggle', handleToggle);
  }, [supportsNativePopover]);

  useEffect(() => {
    if (supportsNativePopover || !isOpen) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [supportsNativePopover, isOpen]);

  useEffect(() => {
    if (externalToggleSignal === 0) return;
    const el = popoverRef.current;
    if (supportsNativePopover && el && typeof el.togglePopover === 'function') {
      try {
        el.togglePopover();
      } catch {
        // ignore
      }
    } else {
      setIsOpen((prev) => !prev);
    }
  }, [externalToggleSignal, supportsNativePopover]);

  const handleClosePanel = () => {
    const el = popoverRef.current;
    if (supportsNativePopover && el && typeof el.hidePopover === 'function') {
      try {
        el.hidePopover();
      } catch {
        // ignore
      }
    } else {
      setIsOpen(false);
    }
    triggerRef.current?.focus();
  };

  const handleFallbackTriggerClick = () => {
    if (!supportsNativePopover) {
      setIsOpen((prev) => !prev);
    }
  };

  const activeAreas = useMemo(() => areas.filter((a) => !a.isArchived), [areas]);

  const modeMeta = modeMetaMap[runtime.mode];
  const isRunning = runtime.status === 'running';
  const isPaused = runtime.status === 'paused';
  const formattedTime = formatTimerDisplay(runtime.remainingSeconds);

  const formatSessionTime = (ts: number) =>
    new Date(ts).toLocaleTimeString(languageMeta.locale, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: timeFormat === '12h',
    });

  const formatTotalDuration = (mins: number) => {
    if (mins < 60) return `${mins}${t.common.minutesShort}`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}${t.common.hoursShort} ${m}${t.common.minutesShort}` : `${h}${t.common.hoursShort}`;
  };

  return (
    <div className="relative flex items-center">
      {/* GLOBAL HEADER POMODORO CAPSULE */}
      <div
        className={`flex items-center p-0.5 rounded-full border transition-all shadow-inner ${
          isRunning
            ? runtime.mode === 'focus'
              ? 'bg-[#b85d2b]/10 dark:bg-[#b85d2b]/20 border-[#b85d2b]/50'
              : 'bg-emerald-500/10 dark:bg-emerald-500/20 border-emerald-500/50'
            : 'bg-[#f4f4f6] dark:bg-[#1c1c1e] border-neutral-300 dark:border-neutral-800'
        }`}
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={handleFallbackTriggerClick}
          aria-expanded={isOpen}
          aria-controls={popoverId}
          aria-label={`${t.pomodoro.title}, ${formattedTime}, ${modeMeta.label}`}
          title={`${t.pomodoro.title} (Cmd+Shift+P)`}
          style={{ anchorName } as React.CSSProperties}
          {...(supportsNativePopover ? ({ popoverTarget: popoverId } as Record<string, unknown>) : {})}
          className="flex items-center space-x-1.5 sm:space-x-2 pl-2.5 pr-2 py-1.5 rounded-full text-xs sm:text-sm font-black text-black dark:text-white hover:bg-white/70 dark:hover:bg-[#27272a] transition-colors min-h-[32px]"
        >
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            {isRunning && (
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  runtime.mode === 'focus' ? 'bg-[#b85d2b]' : 'bg-emerald-500'
                }`}
              />
            )}
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                isRunning
                  ? runtime.mode === 'focus'
                    ? 'bg-[#b85d2b]'
                    : 'bg-emerald-500'
                  : isPaused
                  ? 'bg-amber-500'
                  : 'bg-neutral-400 dark:bg-neutral-600'
              }`}
            />
          </span>

          {runtime.mode === 'focus' ? (
            <Timer className="w-3.5 h-3.5 text-[#b85d2b] shrink-0 hidden sm:block" aria-hidden="true" />
          ) : (
            <Coffee className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 hidden sm:block" aria-hidden="true" />
          )}

          <span className="font-mono tabular-nums tracking-tight font-black">
            {formattedTime}
          </span>
        </button>

        <button
          type="button"
          onClick={toggleRun}
          aria-label={isRunning ? t.pomodoro.pause : t.pomodoro.start}
          title={isRunning ? t.pomodoro.pause : t.pomodoro.start}
          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all active:scale-95 shrink-0 ${
            isRunning
              ? runtime.mode === 'focus'
                ? 'bg-[#b85d2b] text-white hover:bg-[#a24f22]'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-white dark:bg-[#27272a] text-black dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-700 shadow-2xs'
          }`}
        >
          {isRunning ? (
            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Play className="w-3.5 h-3.5 translate-x-[0.5px]" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* EXPANDABLE HARDWARE POMODORO POPOVER PANEL */}
      <div
        ref={popoverRef}
        id={popoverId}
        {...(supportsNativePopover ? ({ popover: 'auto' } as Record<string, unknown>) : {})}
        style={{ positionAnchor: anchorName } as React.CSSProperties}
        className={`pomodoro-popover ${
          !supportsNativePopover
            ? isOpen
              ? 'fixed top-18 right-4 sm:right-8 z-50 block opacity-100 transform-none'
              : 'hidden'
            : ''
        }`}
      >
        <div className="w-full sm:w-[390px] max-h-[82vh] overflow-y-auto rounded-[28px] bg-white dark:bg-[#18181b] text-black dark:text-white border border-neutral-300 dark:border-neutral-800 shadow-2xl p-5 sm:p-6 space-y-5">
          {/* Panel Header */}
          <div className="flex items-center justify-between border-b border-neutral-200/90 dark:border-neutral-800 pb-3.5">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-700 flex items-center justify-center">
                <Timer className="w-4 h-4 text-[#b85d2b]" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="font-black text-sm tracking-tight font-mono uppercase">
                    {t.pomodoro.title}
                  </h2>
                  <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-md bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-700 text-[10px] font-mono font-bold text-neutral-600 dark:text-neutral-400">
                    <HardDrive className="w-2.5 h-2.5" aria-hidden="true" />
                    <span>{t.common.localBadge}</span>
                  </span>
                </div>
                <p className="text-[11px] font-mono text-neutral-600 dark:text-neutral-400">
                  {t.pomodoro.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={() => updateSettings({ showFloatingMini: !settings.showFloatingMini })}
                aria-pressed={settings.showFloatingMini}
                aria-label={t.pomodoro.floatingMini}
                title={t.pomodoro.floatingMini}
                className={`p-2 rounded-xl transition-colors ${
                  settings.showFloatingMini
                    ? 'bg-[#b85d2b]/15 text-[#b85d2b]'
                    : 'text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                {settings.showFloatingMini ? (
                  <PinOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Pin className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                aria-pressed={settings.soundEnabled}
                aria-label={t.pomodoro.localChime}
                title={t.pomodoro.localChime}
                className="p-2 rounded-xl text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[#b85d2b]" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={handleClosePanel}
                aria-label={t.common.close}
                className="p-2 rounded-xl text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Internal Sub-Tabs */}
          <div className="flex items-center p-1 rounded-full bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 shadow-inner">
            <button
              type="button"
              onClick={() => setPanelTab('timer')}
              className={`flex-1 py-1.5 px-3 rounded-full text-xs font-black flex items-center justify-center space-x-1.5 transition-all ${
                panelTab === 'timer'
                  ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
              }`}
            >
              <Timer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.pomodoro.tabTimer}</span>
            </button>
            <button
              type="button"
              onClick={() => setPanelTab('log')}
              className={`flex-1 py-1.5 px-3 rounded-full text-xs font-black flex items-center justify-center space-x-1.5 transition-all ${
                panelTab === 'log'
                  ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {t.pomodoro.tabLog} ({todayFocusCount})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPanelTab('settings')}
              className={`flex-1 py-1.5 px-3 rounded-full text-xs font-black flex items-center justify-center space-x-1.5 transition-all ${
                panelTab === 'settings'
                  ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
              }`}
            >
              <Settings className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.pomodoro.tabConfig}</span>
            </button>
          </div>

          {/* TAB 1: HARDWARE TIMER */}
          {panelTab === 'timer' && (
            <div className="space-y-5">
              <div className="grid grid-cols-3 gap-1.5">
                {(['focus', 'shortBreak', 'longBreak'] as PomodoroMode[]).map((m) => {
                  const active = runtime.mode === m;
                  const meta = modeMetaMap[m];
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => switchMode(m)}
                      aria-pressed={active}
                      className={`py-2 px-2 rounded-2xl text-xs font-black font-mono transition-all border ${
                        active
                          ? m === 'focus'
                            ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-xs'
                            : m === 'shortBreak'
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-[#f4f4f6] dark:bg-[#202023] text-neutral-700 dark:text-neutral-300 border-neutral-300 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-700'
                      }`}
                    >
                      {meta.shortLabel}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-[24px] bg-[#f4f4f6] dark:bg-[#121214] border border-neutral-300 dark:border-neutral-800 p-5 space-y-4 shadow-inner">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                    {modeMeta.label} •{' '}
                    {isRunning
                      ? t.pomodoro.running
                      : isPaused
                      ? t.pomodoro.paused
                      : t.pomodoro.standby}
                  </span>

                  <div
                    className="flex items-center space-x-1.5"
                    aria-label={`${runtime.completedFocusInCycle} / ${settings.cyclesBeforeLongBreak}`}
                  >
                    {Array.from({ length: settings.cyclesBeforeLongBreak }).map((_, i) => (
                      <span
                        key={i}
                        className={`w-2.5 h-2.5 rounded-full transition-colors ${
                          i < runtime.completedFocusInCycle
                            ? 'bg-[#b85d2b]'
                            : 'bg-neutral-300 dark:bg-neutral-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="text-center py-1">
                  <div className="font-mono font-black text-6xl tracking-tight tabular-nums leading-none text-black dark:text-white select-text">
                    {formattedTime}
                  </div>
                </div>

                <div className="pt-1 flex justify-center">
                  <SegmentedBarGauge
                    value={progressPercent}
                    max={100}
                    barsCount={22}
                    activeColor={modeMeta.accent}
                    heightClass="h-5"
                    barWidthClass="w-1.5"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleRun}
                  className={`flex-1 py-3 px-5 rounded-2xl text-sm font-black flex items-center justify-center space-x-2 transition-all active:scale-[0.98] shadow-sm text-white ${
                    runtime.mode === 'focus'
                      ? 'bg-[#b85d2b] hover:bg-[#a24f22]'
                      : runtime.mode === 'shortBreak'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {isRunning ? (
                    <>
                      <Pause className="w-4 h-4" aria-hidden="true" />
                      <span>{t.pomodoro.pause}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" aria-hidden="true" />
                      <span>{isPaused ? t.pomodoro.resume : t.pomodoro.start}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={reset}
                  aria-label={t.common.reset}
                  title={t.common.reset}
                  className="p-3 rounded-2xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-black dark:text-white hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors active:scale-95"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={skip}
                  aria-label={t.common.skip}
                  title={t.common.skip}
                  className="p-3 rounded-2xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-black dark:text-white hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors active:scale-95"
                >
                  <SkipForward className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold uppercase text-neutral-500 dark:text-neutral-400">
                  {t.pomodoro.quickAdjust}
                </span>
                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    onClick={() => addMinutes(1)}
                    className="py-1 px-2.5 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-xs font-mono font-bold hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors flex items-center space-x-0.5"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    <span>1m</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => addMinutes(5)}
                    className="py-1 px-2.5 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-xs font-mono font-bold hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors flex items-center space-x-0.5"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    <span>5m</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-neutral-200/90 dark:border-neutral-800">
                <div className="space-y-1">
                  <label
                    htmlFor={`pomo-task-${reactId}`}
                    className="block text-[11px] font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400"
                  >
                    {t.pomodoro.focusIntentionLabel}
                  </label>
                  <input
                    id={`pomo-task-${reactId}`}
                    type="text"
                    value={runtime.currentTask}
                    onChange={(e) => setCurrentTask(e.target.value)}
                    placeholder={t.pomodoro.focusIntentionPlaceholder}
                    className="w-full py-2 px-3 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-sm text-black dark:text-white placeholder:text-neutral-400 outline-none focus:border-[#b85d2b]"
                  />
                </div>

                {activeAreas.length > 0 && (
                  <div className="space-y-1">
                    <label
                      htmlFor={`pomo-area-${reactId}`}
                      className="block text-[11px] font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400"
                    >
                      {t.pomodoro.linkAreaLabel}
                    </label>
                    <select
                      id={`pomo-area-${reactId}`}
                      value={runtime.linkedAreaId}
                      onChange={(e) => setLinkedAreaId(e.target.value)}
                      className="w-full py-2 px-3 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-xs font-mono font-bold text-black dark:text-white outline-none focus:border-[#b85d2b]"
                    >
                      <option value="">{t.pomodoro.linkAreaNone}</option>
                      {activeAreas.map((area) => (
                        <option key={area.id} value={area.id}>
                          {area.icon ? `${area.icon} ` : ''}
                          {area.name} ({area.category})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-neutral-200/90 dark:border-neutral-800 text-xs font-mono">
                <span className="text-neutral-600 dark:text-neutral-400">
                  {t.pomodoro.todayLabel}:{' '}
                  <strong className="text-black dark:text-white">{todayFocusCount}</strong>{' '}
                  {t.pomodoro.pomodorosWord}
                </span>
                <span className="font-bold text-[#b85d2b]">
                  {formatTotalDuration(todayFocusMinutes)} {t.pomodoro.focusedWord}
                </span>
              </div>
            </div>
          )}

          {/* TAB 2: LOCAL SESSION LOG */}
          {panelTab === 'log' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3.5 rounded-2xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800">
                  <span className="text-[10px] font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400">
                    {t.pomodoro.todayPomodoros}
                  </span>
                  <div className="text-2xl font-black font-mono mt-0.5 text-black dark:text-white">
                    {todayFocusCount}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800">
                  <span className="text-[10px] font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400">
                    {t.pomodoro.todayFocusTime}
                  </span>
                  <div className="text-2xl font-black font-mono mt-0.5 text-[#b85d2b]">
                    {formatTotalDuration(todayFocusMinutes)}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400">
                  {t.pomodoro.recentHistory} ({sessions.length})
                </h3>
                {sessions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(t.pomodoro.clearConfirm)) {
                        clearSessions();
                      }
                    }}
                    className="text-[11px] font-mono font-bold text-red-600 dark:text-red-400 hover:underline"
                  >
                    {t.common.clearAll}
                  </button>
                )}
              </div>

              {sessions.length === 0 ? (
                <div className="py-8 px-4 text-center rounded-2xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 space-y-1">
                  <p className="text-sm font-bold text-black dark:text-white">
                    {t.pomodoro.noSessionsTitle}
                  </p>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 font-mono">
                    {t.pomodoro.noSessionsDesc}
                  </p>
                </div>
              ) : (
                <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {sessions.slice(0, 30).map((s) => (
                    <li
                      key={s.id}
                      className="p-3 rounded-2xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                              s.mode === 'focus'
                                ? 'bg-[#b85d2b] text-white'
                                : 'bg-emerald-600 text-white'
                            }`}
                          >
                            {modeMetaMap[s.mode].shortLabel} • {s.durationMinutes}m
                          </span>
                          <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                            {s.date} · {formatSessionTime(s.completedAt)}
                          </span>
                        </div>
                        {s.taskLabel && (
                          <p className="text-xs font-bold text-black dark:text-white truncate">
                            {s.taskLabel}
                          </p>
                        )}
                        {s.areaName && (
                          <p className="text-[11px] font-mono text-neutral-600 dark:text-neutral-400 truncate">
                            ↳ {s.areaName}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteSession(s.id)}
                        aria-label={t.common.delete}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* TAB 3: SETTINGS */}
          {panelTab === 'settings' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <span className="text-[11px] font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400">
                  {t.pomodoro.presetsLabel}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {POMODORO_PRESETS.map((preset) => {
                    const isMatch =
                      settings.focusMinutes === preset.focusMinutes &&
                      settings.shortBreakMinutes === preset.shortBreakMinutes;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className={`py-2 px-2 rounded-xl text-xs font-mono font-black border transition-all ${
                          isMatch
                            ? 'bg-[#b85d2b] text-white border-[#b85d2b]'
                            : 'bg-[#f4f4f6] dark:bg-[#202023] text-black dark:text-white border-neutral-300 dark:border-neutral-800 hover:border-neutral-400'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor={`cfg-focus-${reactId}`}
                    className="block text-[11px] font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400"
                  >
                    {t.pomodoro.focusMin}
                  </label>
                  <input
                    id={`cfg-focus-${reactId}`}
                    type="number"
                    min={1}
                    max={180}
                    value={settings.focusMinutes}
                    onChange={(e) =>
                      updateSettings({ focusMinutes: Math.max(1, Number(e.target.value) || 25) })
                    }
                    className="w-full py-2 px-3 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-sm font-mono font-bold text-black dark:text-white outline-none focus:border-[#b85d2b]"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`cfg-short-${reactId}`}
                    className="block text-[11px] font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400"
                  >
                    {t.pomodoro.shortBreakMin}
                  </label>
                  <input
                    id={`cfg-short-${reactId}`}
                    type="number"
                    min={1}
                    max={60}
                    value={settings.shortBreakMinutes}
                    onChange={(e) =>
                      updateSettings({
                        shortBreakMinutes: Math.max(1, Number(e.target.value) || 5),
                      })
                    }
                    className="w-full py-2 px-3 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-sm font-mono font-bold text-black dark:text-white outline-none focus:border-[#b85d2b]"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`cfg-long-${reactId}`}
                    className="block text-[11px] font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400"
                  >
                    {t.pomodoro.longBreakMin}
                  </label>
                  <input
                    id={`cfg-long-${reactId}`}
                    type="number"
                    min={1}
                    max={90}
                    value={settings.longBreakMinutes}
                    onChange={(e) =>
                      updateSettings({
                        longBreakMinutes: Math.max(1, Number(e.target.value) || 15),
                      })
                    }
                    className="w-full py-2 px-3 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-sm font-mono font-bold text-black dark:text-white outline-none focus:border-[#b85d2b]"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`cfg-cycles-${reactId}`}
                    className="block text-[11px] font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400"
                  >
                    {t.pomodoro.longBreakEvery}
                  </label>
                  <input
                    id={`cfg-cycles-${reactId}`}
                    type="number"
                    min={1}
                    max={12}
                    value={settings.cyclesBeforeLongBreak}
                    onChange={(e) =>
                      updateSettings({
                        cyclesBeforeLongBreak: Math.max(1, Number(e.target.value) || 4),
                      })
                    }
                    className="w-full py-2 px-3 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-sm font-mono font-bold text-black dark:text-white outline-none focus:border-[#b85d2b]"
                  />
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-neutral-200/90 dark:border-neutral-800">
                <ToggleRow
                  label={t.pomodoro.autoStartBreaks}
                  checked={settings.autoStartBreaks}
                  onChange={(v) => updateSettings({ autoStartBreaks: v })}
                />
                <ToggleRow
                  label={t.pomodoro.autoStartFocus}
                  checked={settings.autoStartFocus}
                  onChange={(v) => updateSettings({ autoStartFocus: v })}
                />
                <ToggleRow
                  label={t.pomodoro.floatingMini}
                  description={t.pomodoro.floatingMiniDesc}
                  checked={settings.showFloatingMini}
                  onChange={(v) => updateSettings({ showFloatingMini: v })}
                />

                <div className="flex items-center justify-between gap-2 py-1">
                  <div>
                    <p className="text-xs font-bold text-black dark:text-white">
                      {t.pomodoro.localChime}
                    </p>
                    <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                      {t.pomodoro.localChimeDesc}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={testSound}
                      className="px-2.5 py-1 rounded-lg bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-700 text-[11px] font-mono font-bold hover:border-neutral-400"
                    >
                      {t.pomodoro.testBtn}
                    </button>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.soundEnabled}
                      aria-label={t.pomodoro.localChime}
                      onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                      className={`w-10 h-6 rounded-full transition-colors p-0.5 flex items-center ${
                        settings.soundEnabled
                          ? 'bg-[#b85d2b] justify-end'
                          : 'bg-neutral-300 dark:bg-neutral-700 justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow-xs block" />
                    </button>
                  </div>
                </div>

                {notificationPermission !== 'unsupported' && (
                  <div className="flex items-center justify-between gap-2 py-1">
                    <div className="flex items-center space-x-2">
                      <Bell className="w-3.5 h-3.5 text-neutral-500" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-bold text-black dark:text-white">
                          {t.pomodoro.browserAlerts}
                        </p>
                        <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                          {notificationPermission === 'denied'
                            ? t.pomodoro.browserAlertsBlocked
                            : t.pomodoro.browserAlertsDesc}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.notificationsEnabled && notificationPermission === 'granted'}
                      aria-label={t.pomodoro.browserAlerts}
                      disabled={notificationPermission === 'denied'}
                      onClick={() => {
                        if (notificationPermission === 'granted') {
                          updateSettings({ notificationsEnabled: !settings.notificationsEnabled });
                        } else {
                          requestNotificationPermission();
                        }
                      }}
                      className={`w-10 h-6 rounded-full transition-colors p-0.5 flex items-center disabled:opacity-40 ${
                        settings.notificationsEnabled && notificationPermission === 'granted'
                          ? 'bg-[#b85d2b] justify-end'
                          : 'bg-neutral-300 dark:bg-neutral-700 justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow-xs block" />
                    </button>
                  </div>
                )}
              </div>

              <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 pt-2 border-t border-neutral-200/90 dark:border-neutral-800">
                {t.pomodoro.footerNote}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface ToggleRowProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ label, description, checked, onChange }) => (
  <div className="flex items-center justify-between gap-2 py-1">
    <div>
      <p className="text-xs font-bold text-black dark:text-white">{label}</p>
      {description && (
        <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
          {description}
        </p>
      )}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`w-10 h-6 rounded-full transition-colors p-0.5 flex items-center shrink-0 ${
        checked ? 'bg-[#b85d2b] justify-end' : 'bg-neutral-300 dark:bg-neutral-700 justify-start'
      }`}
    >
      <span className="w-5 h-5 rounded-full bg-white shadow-xs block" />
    </button>
  </div>
);
