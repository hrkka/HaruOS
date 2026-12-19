import React, { useEffect, useId, useMemo, useRef } from 'react';
import { CheckCircle2, Play, X } from 'lucide-react';
import type { PomodoroCompletionEvent, PomodoroMode } from '../../types/pomodoro';
import { useI18n } from '../../i18n/I18nContext';
import { formatTemplate } from '../../i18n/translations';

interface PomodoroCompletionToastProps {
  event: PomodoroCompletionEvent | null;
  onStartNext: () => void;
  onDismiss: () => void;
}

export const PomodoroCompletionToast: React.FC<PomodoroCompletionToastProps> = ({
  event,
  onStartNext,
  onDismiss,
}) => {
  const { t } = useI18n();
  const reactId = useId().replace(/:/g, '');
  const toastId = `pomodoro-toast-${reactId}`;
  const toastRef = useRef<HTMLDivElement>(null);
  const liveRegionRef = useRef<HTMLDivElement>(null);

  const supportsNativePopover = useMemo(
    () => typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover'),
    []
  );

  const modeNames: Record<PomodoroMode, string> = useMemo(
    () => ({
      focus: t.pomodoro.focusSession,
      shortBreak: t.pomodoro.shortBreakSession,
      longBreak: t.pomodoro.longBreakSession,
    }),
    [t]
  );

  useEffect(() => {
    const el = toastRef.current;
    if (event) {
      if (supportsNativePopover && el && typeof el.showPopover === 'function') {
        try {
          if (!el.matches(':popover-open')) {
            el.showPopover();
          }
        } catch {
          // ignore
        }
      }

      const titleText = formatTemplate(t.pomodoro.toastComplete, {
        mode: modeNames[event.completedMode],
        mins: event.durationMinutes,
      });
      const readyText = formatTemplate(t.pomodoro.toastReadyFor, {
        mode: modeNames[event.nextMode],
      });
      const announcement = `${titleText}. ${readyText}.`;

      const docWithNotify = document as Document & {
        ariaNotify?: (message: string, options?: { priority?: string }) => void;
      };
      if (typeof docWithNotify.ariaNotify === 'function') {
        try {
          docWithNotify.ariaNotify(announcement, { priority: 'normal' });
        } catch {
          if (liveRegionRef.current) {
            liveRegionRef.current.textContent = announcement;
          }
        }
      } else if (liveRegionRef.current) {
        liveRegionRef.current.textContent = '';
        window.setTimeout(() => {
          if (liveRegionRef.current) {
            liveRegionRef.current.textContent = announcement;
          }
        }, 50);
      }
    } else if (supportsNativePopover && el && typeof el.hidePopover === 'function') {
      try {
        if (el.matches(':popover-open')) {
          el.hidePopover();
        }
      } catch {
        // ignore
      }
    }
  }, [event, supportsNativePopover, t, modeNames]);

  const handleClose = () => {
    const el = toastRef.current;
    if (supportsNativePopover && el && typeof el.hidePopover === 'function') {
      try {
        el.hidePopover();
      } catch {
        // ignore
      }
    }
    onDismiss();
  };

  return (
    <div role="region" aria-label={t.pomodoro.title}>
      <p className="visually-hidden">{t.pomodoro.title}</p>
      <div
        ref={liveRegionRef}
        aria-live="polite"
        aria-atomic="true"
        className="visually-hidden"
      />

      <div
        ref={toastRef}
        id={toastId}
        {...(supportsNativePopover ? ({ popover: 'manual' } as Record<string, unknown>) : {})}
        className={`pomodoro-toast ${
          !supportsNativePopover
            ? event
              ? 'fixed bottom-4 right-4 z-50 block opacity-100 transform-none'
              : 'hidden'
            : ''
        }`}
      >
        {event && (
          <div className="w-[340px] max-w-[calc(100vw-2rem)] rounded-[24px] bg-white dark:bg-[#18181b] text-black dark:text-white border border-neutral-300 dark:border-neutral-700 shadow-2xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-start space-x-2.5 min-w-0">
                <CheckCircle2
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    event.completedMode === 'focus' ? 'text-[#b85d2b]' : 'text-emerald-600'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-black text-sm text-black dark:text-white leading-snug">
                    {formatTemplate(t.pomodoro.toastComplete, {
                      mode: modeNames[event.completedMode],
                      mins: event.durationMinutes,
                    })}
                  </p>
                  <p className="text-xs font-mono text-neutral-600 dark:text-neutral-400 mt-0.5">
                    {formatTemplate(t.pomodoro.toastReadyFor, {
                      mode: modeNames[event.nextMode],
                    })}
                    {event.taskLabel ? ` • ${event.taskLabel}` : ''}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                {...(supportsNativePopover
                  ? ({ popoverTarget: toastId, popoverTargetAction: 'hide' } as Record<string, unknown>)
                  : {})}
                aria-label={t.pomodoro.toastDismiss}
                className="p-1.5 rounded-xl text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={handleClose}
                className="py-1.5 px-3 rounded-xl text-xs font-bold bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-700 text-black dark:text-white hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors"
              >
                {t.pomodoro.toastDismiss}
              </button>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onStartNext();
                }}
                className={`py-1.5 px-3.5 rounded-xl text-xs font-black text-white flex items-center space-x-1.5 transition-all active:scale-95 ${
                  event.nextMode === 'focus'
                    ? 'bg-[#b85d2b] hover:bg-[#a24f22]'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {formatTemplate(t.pomodoro.toastStartNext, {
                    mode: modeNames[event.nextMode],
                  })}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
