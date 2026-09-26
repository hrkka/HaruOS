import type { SystemConfig, JournalEntry, CaptureItem, WeeklyReview } from '../types/diary';
import {
  DEFAULT_SYSTEM_CONFIG,
  DEFAULT_ENTRIES,
  DEFAULT_CAPTURES,
} from './diaryDefaults';

const CONFIG_KEY = 'haruos_diary_config_v1';
const ENTRIES_KEY = 'haruos_diary_entries_v1';
const CAPTURES_KEY = 'haruos_diary_captures_v1';
const REVIEWS_KEY = 'haruos_diary_reviews_v1';

export const loadSystemConfig = (): SystemConfig => {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) {
      saveSystemConfig(DEFAULT_SYSTEM_CONFIG);
      return DEFAULT_SYSTEM_CONFIG;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load system config', e);
    return DEFAULT_SYSTEM_CONFIG;
  }
};

export const saveSystemConfig = (config: SystemConfig): void => {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch (e) {
    console.error('Failed to save system config', e);
  }
};

export const loadJournalEntries = (): JournalEntry[] => {
  try {
    const raw = localStorage.getItem(ENTRIES_KEY);
    if (!raw) {
      saveJournalEntries(DEFAULT_ENTRIES);
      return DEFAULT_ENTRIES;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load journal entries', e);
    return DEFAULT_ENTRIES;
  }
};

export const saveJournalEntries = (entries: JournalEntry[]): void => {
  try {
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  } catch (e) {
    console.error('Failed to save journal entries', e);
  }
};

export const loadCaptures = (): CaptureItem[] => {
  try {
    const raw = localStorage.getItem(CAPTURES_KEY);
    if (!raw) {
      saveCaptures(DEFAULT_CAPTURES);
      return DEFAULT_CAPTURES;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load captures', e);
    return DEFAULT_CAPTURES;
  }
};

export const saveCaptures = (captures: CaptureItem[]): void => {
  try {
    localStorage.setItem(CAPTURES_KEY, JSON.stringify(captures));
  } catch (e) {
    console.error('Failed to save captures', e);
  }
};

export const loadReviews = (): WeeklyReview[] => {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load reviews', e);
    return [];
  }
};

export const saveReviews = (reviews: WeeklyReview[]): void => {
  try {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
  } catch (e) {
    console.error('Failed to save reviews', e);
  }
};

export const exportTelemetryData = (): string => {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      version: 1,
      systemConfig: loadSystemConfig(),
      entries: loadJournalEntries(),
      captures: loadCaptures(),
      reviews: loadReviews(),
    },
    null,
    2
  );
};

export const importTelemetryData = (
  jsonStr: string
): { success: boolean; message: string } => {
  try {
    const data = JSON.parse(jsonStr);
    if (data.systemConfig) saveSystemConfig(data.systemConfig);
    if (Array.isArray(data.entries)) saveJournalEntries(data.entries);
    if (Array.isArray(data.captures)) saveCaptures(data.captures);
    if (Array.isArray(data.reviews)) saveReviews(data.reviews);
    return { success: true, message: 'Telemetry data restored successfully.' };
  } catch (e) {
    return { success: false, message: 'Invalid backup file format.' };
  }
};
