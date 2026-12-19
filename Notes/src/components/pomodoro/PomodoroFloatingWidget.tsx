import React from 'react';
import { Play, Pause, RotateCcw, Maximize2, X } from 'lucide-react';
import type { UsePomodoroReturn } from '../../hooks/usePomodoro';
import { formatTimerDisplay } from '../../services/pomodoroStorage';
import { useI18n } from '../../i18n/I18nContext';

interface PomodoroFloatingWidgetProps {
  pomodoro: UsePomodoroReturn;
  onExpandPanel: () => void;
}

export const PomodoroFloatingWidget: React.FC<PomodoroFloatingWidgetProps> = ({
  pomodoro,
  onExpandPanel,
}) => {
  const { t } = useI18n();
  const { settings, runtime, progressPercent, toggleRun, reset, updateSettings } = pomodoro;

  if (!settings.showFloatingMini) return null;

  const isRunning = runtime.status === 'running';
  const isFocus = runtime.mode === 'focus';
  const accentColor =
    runtime.mode === 'focus'
      ? '#b85d2b'
      : runtime.mode === 'shortBreak'
      ? '#059669'
      : '#2563eb';
  const modeLabel =
    runtime.mode === 'focus'
      ? t.pomodoro.focus
      : runtime.mode === 'shortBreak'
      ? t.pomodoro.shortBreakSession
      : t.pomodoro.longBreakSession;

  return (
    <aside
      aria-label={t.pomodoro.floatingMini}
      className="fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)] rounded-[22px] bg-white dark:bg-[#18181b] text-black dark:text-white border border-neutral-300 dark:border-neutral-800 shadow-xl overflow-hidden select-none"
    >
      <div className="h-1 w-full bg-neutral-200 dark:bg-neutral-800">
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${progressPercent}%`, backgroundColor: accentColor }}
        />
      </div>

      <div className="px-3.5 py-2.5 flex items-center space-x-3">
        <div className="min-w-0">
          <div className="flex items-center space-x-2">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isRunning
                  ? isFocus
                    ? 'bg-[#b85d2b] animate-pulse'
                    : 'bg-emerald-500 animate-pulse'
                  : 'bg-neutral-400 dark:bg-neutral-600'
              }`}
              aria-hidden="true"
            />
            <span className="font-mono font-black text-lg tabular-nums leading-none">
              {formatTimerDisplay(runtime.remainingSeconds)}
            </span>
            <span className="text-[10px] font-mono font-bold uppercase text-neutral-500 dark:text-neutral-400">
              {modeLabel}
            </span>
          </div>
          {runtime.currentTask.trim() && (
            <p className="text-[11px] text-neutral-600 dark:text-neutral-400 truncate max-w-[160px] mt-0.5">
              {runtime.currentTask.trim()}
            </p>
          )}
        </div>

        <div className="flex items-center space-x-1 shrink-0">
          <button
            type="button"
            onClick={toggleRun}
            aria-label={isRunning ? t.pomodoro.pause : t.pomodoro.start}
            className={`w-8 h-8 rounded-xl flex items-center justify-center text-white transition-all active:scale-95 ${
              isFocus
                ? 'bg-[#b85d2b] hover:bg-[#a24f22]'
                : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {isRunning ? (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 translate-x-[0.5px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={reset}
            aria-label={t.common.reset}
            title={t.common.reset}
            className="w-8 h-8 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onExpandPanel}
            aria-label={t.pomodoro.title}
            className="w-8 h-8 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ showFloatingMini: false })}
            aria-label={t.common.close}
            className="w-7 h-8 rounded-xl flex items-center justify-center text-neutral-400 hover:text-black dark:hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
};
