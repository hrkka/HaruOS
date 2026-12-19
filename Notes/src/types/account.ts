export type LanguageCode = 'en' | 'es' | 'ru' | 'zh';

export type MeasurementSystem = 'metric' | 'imperial';

export type TimeFormat = '24h' | '12h';

export type WeekStartDay = 'monday' | 'sunday';

export type ThemePreference = 'light' | 'dark';

export type HaruModule = 'state' | 'diary' | 'review' | 'notes';

export interface UserPreferences {
  language: LanguageCode;
  measurementSystem: MeasurementSystem;
  timeFormat: TimeFormat;
  weekStartDay: WeekStartDay;
  theme: ThemePreference;
  defaultModule: HaruModule;
  enabledMetricIds: string[];
  enableRelationshipTracking: boolean;
  pomodoroFocusMinutes: number;
  pomodoroShortBreakMinutes: number;
  pomodoroLongBreakMinutes: number;
}

export interface LocalAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: number;
  onboardingCompleted: boolean;
  preferences: UserPreferences;
}
