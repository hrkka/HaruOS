import type {
  PomodoroMode,
  PomodoroPreset,
  PomodoroRuntimeState,
  PomodoroSession,
  PomodoroSettings,
} from '../types/pomodoro';

export const POMODORO_SETTINGS_KEY = 'haruos_pomodoro_settings_v1';
export const POMODORO_STATE_KEY = 'haruos_pomodoro_state_v1';
export const POMODORO_SESSIONS_KEY = 'haruos_pomodoro_sessions_v1';

export const POMODORO_PRESETS: PomodoroPreset[] = [
  { id: 'classic', label: '25 / 5', focusMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15 },
  { id: 'deep', label: '50 / 10', focusMinutes: 50, shortBreakMinutes: 10, longBreakMinutes: 20 },
  { id: 'sprint', label: '15 / 3', focusMinutes: 15, shortBreakMinutes: 3, longBreakMinutes: 10 },
];

export const DEFAULT_POMODORO_SETTINGS: PomodoroSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  cyclesBeforeLongBreak: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  soundEnabled: true,
  notificationsEnabled: false,
  showFloatingMini: false,
};

export const getModeDurationSeconds = (
  mode: PomodoroMode,
  settings: PomodoroSettings
): number => {
  switch (mode) {
    case 'focus':
      return Math.max(1, Math.round(settings.focusMinutes)) * 60;
    case 'shortBreak':
      return Math.max(1, Math.round(settings.shortBreakMinutes)) * 60;
    case 'longBreak':
      return Math.max(1, Math.round(settings.longBreakMinutes)) * 60;
  }
};

export const getLocalDateStr = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatTimerDisplay = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const createInitialRuntimeState = (
  settings: PomodoroSettings
): PomodoroRuntimeState => {
  const duration = getModeDurationSeconds('focus', settings);
  return {
    mode: 'focus',
    status: 'idle',
    remainingSeconds: duration,
    totalDurationSeconds: duration,
    targetEndTimestamp: null,
    completedFocusInCycle: 0,
    currentTask: '',
    linkedAreaId: '',
    sessionStartedAt: null,
  };
};

export const loadPomodoroSettings = (): PomodoroSettings => {
  try {
    const raw = localStorage.getItem(POMODORO_SETTINGS_KEY);
    if (!raw) {
      savePomodoroSettings(DEFAULT_POMODORO_SETTINGS);
      return DEFAULT_POMODORO_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_POMODORO_SETTINGS,
      ...parsed,
      focusMinutes: clampNumber(parsed.focusMinutes, 1, 180, DEFAULT_POMODORO_SETTINGS.focusMinutes),
      shortBreakMinutes: clampNumber(parsed.shortBreakMinutes, 1, 60, DEFAULT_POMODORO_SETTINGS.shortBreakMinutes),
      longBreakMinutes: clampNumber(parsed.longBreakMinutes, 1, 90, DEFAULT_POMODORO_SETTINGS.longBreakMinutes),
      cyclesBeforeLongBreak: clampNumber(parsed.cyclesBeforeLongBreak, 1, 12, DEFAULT_POMODORO_SETTINGS.cyclesBeforeLongBreak),
    };
  } catch (e) {
    console.error('Failed to load pomodoro settings', e);
    return DEFAULT_POMODORO_SETTINGS;
  }
};

export const savePomodoroSettings = (settings: PomodoroSettings): void => {
  try {
    localStorage.setItem(POMODORO_SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save pomodoro settings', e);
  }
};

export const loadPomodoroRuntimeState = (
  settings: PomodoroSettings
): PomodoroRuntimeState => {
  const fallback = createInitialRuntimeState(settings);
  try {
    const raw = localStorage.getItem(POMODORO_STATE_KEY);
    if (!raw) {
      savePomodoroRuntimeState(fallback);
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<PomodoroRuntimeState>;
    const mode: PomodoroMode =
      parsed.mode === 'focus' || parsed.mode === 'shortBreak' || parsed.mode === 'longBreak'
        ? parsed.mode
        : 'focus';
    const defaultDuration = getModeDurationSeconds(mode, settings);
    const totalDurationSeconds =
      typeof parsed.totalDurationSeconds === 'number' && parsed.totalDurationSeconds > 0
        ? parsed.totalDurationSeconds
        : defaultDuration;

    const status =
      parsed.status === 'running' || parsed.status === 'paused' || parsed.status === 'idle'
        ? parsed.status
        : 'idle';

    let remainingSeconds =
      typeof parsed.remainingSeconds === 'number' && parsed.remainingSeconds >= 0
        ? parsed.remainingSeconds
        : defaultDuration;
    let targetEndTimestamp =
      typeof parsed.targetEndTimestamp === 'number' ? parsed.targetEndTimestamp : null;

    // Reconcile elapsed time immediately if the timer was running when tab reloaded
    if (status === 'running' && targetEndTimestamp !== null) {
      const computedLeft = Math.ceil((targetEndTimestamp - Date.now()) / 1000);
      remainingSeconds = Math.max(0, computedLeft);
    }

    return {
      mode,
      status,
      remainingSeconds,
      totalDurationSeconds,
      targetEndTimestamp: status === 'running' ? targetEndTimestamp : null,
      completedFocusInCycle:
        typeof parsed.completedFocusInCycle === 'number' && parsed.completedFocusInCycle >= 0
          ? parsed.completedFocusInCycle
          : 0,
      currentTask: typeof parsed.currentTask === 'string' ? parsed.currentTask : '',
      linkedAreaId: typeof parsed.linkedAreaId === 'string' ? parsed.linkedAreaId : '',
      sessionStartedAt:
        typeof parsed.sessionStartedAt === 'number' ? parsed.sessionStartedAt : null,
    };
  } catch (e) {
    console.error('Failed to load pomodoro runtime state', e);
    return fallback;
  }
};

export const savePomodoroRuntimeState = (state: PomodoroRuntimeState): void => {
  try {
    localStorage.setItem(POMODORO_STATE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save pomodoro runtime state', e);
  }
};

export const loadPomodoroSessions = (): PomodoroSession[] => {
  try {
    const raw = localStorage.getItem(POMODORO_SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to load pomodoro sessions', e);
    return [];
  }
};

export const savePomodoroSessions = (sessions: PomodoroSession[]): void => {
  try {
    // Keep up to 500 most recent local sessions to remain lightweight
    localStorage.setItem(POMODORO_SESSIONS_KEY, JSON.stringify(sessions.slice(0, 500)));
  } catch (e) {
    console.error('Failed to save pomodoro sessions', e);
  }
};

// Local Web Audio API hardware chime synthesizer (works 100% offline/locally)
let sharedAudioContext: AudioContext | null = null;

const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx();
  }
  if (sharedAudioContext.state === 'suspended') {
    sharedAudioContext.resume().catch(() => {});
  }
  return sharedAudioContext;
};

export const playPomodoroChime = (variant: 'focusComplete' | 'breakComplete'): void => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Warm hardware triad / two-tone chime
    const notes =
      variant === 'focusComplete'
        ? [523.25, 659.25, 783.99] // C5 -> E5 -> G5 (calm completion)
        : [440.0, 587.33]; // A4 -> D5 (gentle return to focus)

    notes.forEach((freq, idx) => {
      const startTime = now + idx * 0.16;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.14, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.6);
    });
  } catch {
    // Gracefully ignore if autoplay policy blocks audio before user gesture
  }
};

export const sendLocalBrowserNotification = (title: string, body: string): void => {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  try {
    new Notification(title, {
      body,
      silent: false,
    });
  } catch {
    // Ignore notification errors on restricted environments
  }
};

const clampNumber = (val: unknown, min: number, max: number, fallback: number): number => {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
};
