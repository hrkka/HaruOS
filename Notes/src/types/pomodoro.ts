export type PomodoroMode = 'focus' | 'shortBreak' | 'longBreak';

export type PomodoroStatus = 'idle' | 'running' | 'paused';

export interface PomodoroSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  cyclesBeforeLongBreak: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  showFloatingMini: boolean;
}

export interface PomodoroRuntimeState {
  mode: PomodoroMode;
  status: PomodoroStatus;
  remainingSeconds: number;
  totalDurationSeconds: number;
  targetEndTimestamp: number | null;
  completedFocusInCycle: number;
  currentTask: string;
  linkedAreaId: string;
  sessionStartedAt: number | null;
}

export interface PomodoroSession {
  id: string;
  date: string; // Local YYYY-MM-DD
  startedAt: number;
  completedAt: number;
  durationMinutes: number;
  mode: PomodoroMode;
  taskLabel?: string;
  areaId?: string;
  areaName?: string;
}

export interface PomodoroCompletionEvent {
  id: string;
  completedMode: PomodoroMode;
  nextMode: PomodoroMode;
  durationMinutes: number;
  taskLabel?: string;
  areaName?: string;
  timestamp: number;
}

export interface PomodoroPreset {
  id: string;
  label: string;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
}
