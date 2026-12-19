import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { LifeArea } from '../types/diary';
import type {
  PomodoroCompletionEvent,
  PomodoroMode,
  PomodoroPreset,
  PomodoroRuntimeState,
  PomodoroSession,
  PomodoroSettings,
} from '../types/pomodoro';
import {
  POMODORO_SESSIONS_KEY,
  POMODORO_SETTINGS_KEY,
  POMODORO_STATE_KEY,
  formatTimerDisplay,
  getLocalDateStr,
  getModeDurationSeconds,
  loadPomodoroRuntimeState,
  loadPomodoroSessions,
  loadPomodoroSettings,
  playPomodoroChime,
  savePomodoroRuntimeState,
  savePomodoroSessions,
  savePomodoroSettings,
  sendLocalBrowserNotification,
} from '../services/pomodoroStorage';

const MODE_LABELS: Record<PomodoroMode, string> = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

const BASE_DOC_TITLE = 'HaruOs';

export interface UsePomodoroReturn {
  settings: PomodoroSettings;
  runtime: PomodoroRuntimeState;
  sessions: PomodoroSession[];
  completionEvent: PomodoroCompletionEvent | null;
  progressPercent: number;
  todayFocusCount: number;
  todayFocusMinutes: number;
  notificationPermission: NotificationPermission | 'unsupported';
  start: () => void;
  pause: () => void;
  toggleRun: () => void;
  reset: () => void;
  skip: () => void;
  switchMode: (mode: PomodoroMode) => void;
  addMinutes: (deltaMinutes: number) => void;
  setCurrentTask: (task: string) => void;
  setLinkedAreaId: (areaId: string) => void;
  updateSettings: (partial: Partial<PomodoroSettings>) => void;
  applyPreset: (preset: PomodoroPreset) => void;
  deleteSession: (sessionId: string) => void;
  clearSessions: () => void;
  dismissCompletionEvent: () => void;
  requestNotificationPermission: () => Promise<void>;
  testSound: () => void;
}

export const usePomodoro = (areas: LifeArea[]): UsePomodoroReturn => {
  const [settings, setSettings] = useState<PomodoroSettings>(loadPomodoroSettings);
  const [runtime, setRuntime] = useState<PomodoroRuntimeState>(() =>
    loadPomodoroRuntimeState(loadPomodoroSettings())
  );
  const [sessions, setSessions] = useState<PomodoroSession[]>(loadPomodoroSessions);
  const [completionEvent, setCompletionEvent] = useState<PomodoroCompletionEvent | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  // Prevent double-completion for the exact same targetEndTimestamp
  const lastCompletedTargetRef = useRef<number | null>(null);

  const areaLookup = useMemo(() => {
    const map = new Map<string, LifeArea>();
    areas.forEach((a) => map.set(a.id, a));
    return map;
  }, [areas]);

  // Persist settings, runtime, and sessions locally
  useEffect(() => {
    savePomodoroSettings(settings);
  }, [settings]);

  useEffect(() => {
    savePomodoroRuntimeState(runtime);
  }, [runtime]);

  useEffect(() => {
    savePomodoroSessions(sessions);
  }, [sessions]);

  // Cross-tab local synchronization (if user opens HaruOs in multiple local tabs)
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === POMODORO_SETTINGS_KEY && e.newValue) {
        try {
          setSettings(loadPomodoroSettings());
        } catch {
          // ignore
        }
      }
      if (e.key === POMODORO_STATE_KEY && e.newValue) {
        try {
          const freshSettings = loadPomodoroSettings();
          setRuntime(loadPomodoroRuntimeState(freshSettings));
        } catch {
          // ignore
        }
      }
      if (e.key === POMODORO_SESSIONS_KEY && e.newValue) {
        try {
          setSessions(loadPomodoroSessions());
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Complete current phase and transition to next phase
  const handlePhaseComplete = useCallback(
    (current: PomodoroRuntimeState, currentSettings: PomodoroSettings) => {
      const completedAt = current.targetEndTimestamp || Date.now();
      if (lastCompletedTargetRef.current === completedAt) {
        return;
      }
      lastCompletedTargetRef.current = completedAt;

      const durationMinutes = Math.max(1, Math.round(current.totalDurationSeconds / 60));
      const linkedArea = current.linkedAreaId ? areaLookup.get(current.linkedAreaId) : undefined;
      const sessionId = `pomo-${completedAt}`;

      // Record completed session locally (deduplicated by sessionId)
      const newSession: PomodoroSession = {
        id: sessionId,
        date: getLocalDateStr(new Date(completedAt)),
        startedAt: current.sessionStartedAt || completedAt - current.totalDurationSeconds * 1000,
        completedAt,
        durationMinutes,
        mode: current.mode,
        taskLabel: current.currentTask.trim() || undefined,
        areaId: linkedArea?.id,
        areaName: linkedArea?.name,
      };

      setSessions((prev) => {
        if (prev.some((s) => s.id === sessionId)) return prev;
        return [newSession, ...prev].slice(0, 500);
      });

      // Determine next mode & cycle counter
      let nextMode: PomodoroMode = 'focus';
      let nextCycleCount = current.completedFocusInCycle;

      if (current.mode === 'focus') {
        nextCycleCount = current.completedFocusInCycle + 1;
        if (nextCycleCount >= currentSettings.cyclesBeforeLongBreak) {
          nextMode = 'longBreak';
        } else {
          nextMode = 'shortBreak';
        }
      } else {
        nextMode = 'focus';
        if (current.mode === 'longBreak') {
          nextCycleCount = 0;
        }
      }

      const nextDuration = getModeDurationSeconds(nextMode, currentSettings);
      const shouldAutoStart =
        nextMode === 'focus'
          ? currentSettings.autoStartFocus
          : currentSettings.autoStartBreaks;

      const now = Date.now();
      setRuntime({
        ...current,
        mode: nextMode,
        status: shouldAutoStart ? 'running' : 'idle',
        remainingSeconds: nextDuration,
        totalDurationSeconds: nextDuration,
        targetEndTimestamp: shouldAutoStart ? now + nextDuration * 1000 : null,
        completedFocusInCycle: nextCycleCount,
        sessionStartedAt: shouldAutoStart ? now : null,
      });

      // Audio & Local Notification
      if (currentSettings.soundEnabled) {
        playPomodoroChime(current.mode === 'focus' ? 'focusComplete' : 'breakComplete');
      }

      const title =
        current.mode === 'focus'
          ? `Focus complete (${durationMinutes}m)`
          : `${MODE_LABELS[current.mode]} complete`;
      const body =
        current.mode === 'focus'
          ? `Ready for ${MODE_LABELS[nextMode]}${current.currentTask.trim() ? ` • ${current.currentTask.trim()}` : ''}`
          : 'Ready for your next Focus session.';

      if (currentSettings.notificationsEnabled) {
        sendLocalBrowserNotification(title, body);
      }

      setCompletionEvent({
        id: sessionId,
        completedMode: current.mode,
        nextMode,
        durationMinutes,
        taskLabel: current.currentTask.trim() || undefined,
        areaName: linkedArea?.name,
        timestamp: now,
      });
    },
    [areaLookup]
  );

  // High-accuracy drift-free timer ticker
  useEffect(() => {
    if (runtime.status !== 'running' || runtime.targetEndTimestamp === null) {
      return;
    }

    const checkTick = () => {
      if (runtime.targetEndTimestamp === null) return;
      const left = Math.ceil((runtime.targetEndTimestamp - Date.now()) / 1000);
      if (left <= 0) {
        handlePhaseComplete(runtime, settings);
      } else if (left !== runtime.remainingSeconds) {
        setRuntime((prev) => {
          if (prev.status !== 'running' || prev.targetEndTimestamp === null) return prev;
          const exactLeft = Math.max(0, Math.ceil((prev.targetEndTimestamp - Date.now()) / 1000));
          if (exactLeft === prev.remainingSeconds) return prev;
          return { ...prev, remainingSeconds: exactLeft };
        });
      }
    };

    checkTick();
    const interval = window.setInterval(checkTick, 250);
    return () => window.clearInterval(interval);
  }, [runtime, settings, handlePhaseComplete]);

  // Keep browser document.title synced with active timer across tabs
  useEffect(() => {
    if (runtime.status === 'running') {
      document.title = `${formatTimerDisplay(runtime.remainingSeconds)} • ${MODE_LABELS[runtime.mode]} | ${BASE_DOC_TITLE}`;
    } else if (runtime.status === 'paused') {
      document.title = `⏸ ${formatTimerDisplay(runtime.remainingSeconds)} • ${MODE_LABELS[runtime.mode]} | ${BASE_DOC_TITLE}`;
    } else {
      document.title = BASE_DOC_TITLE;
    }
    return () => {
      document.title = BASE_DOC_TITLE;
    };
  }, [runtime.status, runtime.remainingSeconds, runtime.mode]);

  // Actions
  const start = useCallback(() => {
    setCompletionEvent(null);
    setRuntime((prev) => {
      if (prev.status === 'running') return prev;
      const now = Date.now();
      const seconds =
        prev.remainingSeconds > 0
          ? prev.remainingSeconds
          : getModeDurationSeconds(prev.mode, settings);
      return {
        ...prev,
        status: 'running',
        remainingSeconds: seconds,
        targetEndTimestamp: now + seconds * 1000,
        sessionStartedAt: prev.sessionStartedAt ?? now,
      };
    });
  }, [settings]);

  const pause = useCallback(() => {
    setRuntime((prev) => {
      if (prev.status !== 'running') return prev;
      const exactLeft =
        prev.targetEndTimestamp !== null
          ? Math.max(0, Math.ceil((prev.targetEndTimestamp - Date.now()) / 1000))
          : prev.remainingSeconds;
      return {
        ...prev,
        status: 'paused',
        remainingSeconds: exactLeft,
        targetEndTimestamp: null,
      };
    });
  }, []);

  const toggleRun = useCallback(() => {
    if (runtime.status === 'running') {
      pause();
    } else {
      start();
    }
  }, [runtime.status, pause, start]);

  const reset = useCallback(() => {
    setRuntime((prev) => {
      const duration = getModeDurationSeconds(prev.mode, settings);
      return {
        ...prev,
        status: 'idle',
        remainingSeconds: duration,
        totalDurationSeconds: duration,
        targetEndTimestamp: null,
        sessionStartedAt: null,
      };
    });
  }, [settings]);

  const switchMode = useCallback(
    (mode: PomodoroMode) => {
      setCompletionEvent(null);
      setRuntime((prev) => {
        const duration = getModeDurationSeconds(mode, settings);
        return {
          ...prev,
          mode,
          status: 'idle',
          remainingSeconds: duration,
          totalDurationSeconds: duration,
          targetEndTimestamp: null,
          sessionStartedAt: null,
        };
      });
    },
    [settings]
  );

  const skip = useCallback(() => {
    setCompletionEvent(null);
    setRuntime((prev) => {
      let nextMode: PomodoroMode = 'focus';
      let nextCycleCount = prev.completedFocusInCycle;
      if (prev.mode === 'focus') {
        nextCycleCount = prev.completedFocusInCycle + 1;
        nextMode =
          nextCycleCount >= settings.cyclesBeforeLongBreak ? 'longBreak' : 'shortBreak';
      } else {
        nextMode = 'focus';
        if (prev.mode === 'longBreak') {
          nextCycleCount = 0;
        }
      }
      const nextDuration = getModeDurationSeconds(nextMode, settings);
      return {
        ...prev,
        mode: nextMode,
        status: 'idle',
        remainingSeconds: nextDuration,
        totalDurationSeconds: nextDuration,
        targetEndTimestamp: null,
        completedFocusInCycle: nextCycleCount,
        sessionStartedAt: null,
      };
    });
  }, [settings]);

  const addMinutes = useCallback((deltaMinutes: number) => {
    const deltaSeconds = deltaMinutes * 60;
    setRuntime((prev) => {
      const now = Date.now();
      const baseLeft =
        prev.status === 'running' && prev.targetEndTimestamp !== null
          ? Math.max(0, Math.ceil((prev.targetEndTimestamp - now) / 1000))
          : prev.remainingSeconds;
      const nextLeft = Math.max(60, baseLeft + deltaSeconds);
      const nextTotal = Math.max(nextLeft, prev.totalDurationSeconds + deltaSeconds);
      return {
        ...prev,
        remainingSeconds: nextLeft,
        totalDurationSeconds: nextTotal,
        targetEndTimestamp: prev.status === 'running' ? now + nextLeft * 1000 : null,
      };
    });
  }, []);

  const setCurrentTask = useCallback((task: string) => {
    setRuntime((prev) => ({ ...prev, currentTask: task }));
  }, []);

  const setLinkedAreaId = useCallback((areaId: string) => {
    setRuntime((prev) => ({ ...prev, linkedAreaId: areaId }));
  }, []);

  const updateSettings = useCallback((partial: Partial<PomodoroSettings>) => {
    setSettings((prev) => {
      const next: PomodoroSettings = { ...prev, ...partial };
      // If currently idle, immediately reflect updated duration for current mode
      setRuntime((rt) => {
        if (rt.status !== 'idle') return rt;
        const newDuration = getModeDurationSeconds(rt.mode, next);
        return {
          ...rt,
          remainingSeconds: newDuration,
          totalDurationSeconds: newDuration,
        };
      });
      return next;
    });
  }, []);

  const applyPreset = useCallback((preset: PomodoroPreset) => {
    updateSettings({
      focusMinutes: preset.focusMinutes,
      shortBreakMinutes: preset.shortBreakMinutes,
      longBreakMinutes: preset.longBreakMinutes,
    });
  }, [updateSettings]);

  const deleteSession = useCallback((sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
  }, []);

  const clearSessions = useCallback(() => {
    setSessions([]);
  }, []);

  const dismissCompletionEvent = useCallback(() => {
    setCompletionEvent(null);
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationPermission('unsupported');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);
      if (perm === 'granted') {
        updateSettings({ notificationsEnabled: true });
      } else {
        updateSettings({ notificationsEnabled: false });
      }
    } catch {
      // ignore
    }
  }, [updateSettings]);

  const testSound = useCallback(() => {
    playPomodoroChime('focusComplete');
  }, []);

  // Computed metrics
  const progressPercent = useMemo(() => {
    if (runtime.totalDurationSeconds <= 0) return 0;
    const elapsed = runtime.totalDurationSeconds - runtime.remainingSeconds;
    return Math.min(100, Math.max(0, (elapsed / runtime.totalDurationSeconds) * 100));
  }, [runtime.totalDurationSeconds, runtime.remainingSeconds]);

  const todayStr = getLocalDateStr();
  const { todayFocusCount, todayFocusMinutes } = useMemo(() => {
    let count = 0;
    let mins = 0;
    for (const s of sessions) {
      if (s.date === todayStr && s.mode === 'focus') {
        count += 1;
        mins += s.durationMinutes;
      }
    }
    return { todayFocusCount: count, todayFocusMinutes: mins };
  }, [sessions, todayStr]);

  return {
    settings,
    runtime,
    sessions,
    completionEvent,
    progressPercent,
    todayFocusCount,
    todayFocusMinutes,
    notificationPermission,
    start,
    pause,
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
    dismissCompletionEvent,
    requestNotificationPermission,
    testSound,
  };
};
