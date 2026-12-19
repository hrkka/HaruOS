import type {
  LanguageCode,
  LocalAccount,
  UserPreferences,
} from '../types/account';
import { DEFAULT_METRICS } from './diaryDefaults';
import { loadSystemConfig, saveSystemConfig } from './diaryStorage';
import { loadPomodoroSettings, savePomodoroSettings } from './pomodoroStorage';

export const ACCOUNTS_KEY = 'haruos_accounts_v1';
export const ACTIVE_ACCOUNT_ID_KEY = 'haruos_active_account_id_v1';
export const GUEST_LANGUAGE_KEY = 'haruos_guest_language_v1';

export const detectInitialLanguage = (): LanguageCode => {
  try {
    const saved = localStorage.getItem(GUEST_LANGUAGE_KEY);
    if (saved === 'en' || saved === 'es' || saved === 'ru' || saved === 'zh') {
      return saved;
    }
    if (typeof navigator !== 'undefined' && navigator.language) {
      const nav = navigator.language.toLowerCase();
      if (nav.startsWith('es')) return 'es';
      if (nav.startsWith('ru')) return 'ru';
      if (nav.startsWith('zh')) return 'zh';
    }
  } catch {
    // ignore
  }
  return 'en';
};

export const saveGuestLanguage = (lang: LanguageCode): void => {
  try {
    localStorage.setItem(GUEST_LANGUAGE_KEY, lang);
  } catch {
    // ignore
  }
};

export const createDefaultPreferences = (
  language: LanguageCode = detectInitialLanguage()
): UserPreferences => ({
  language,
  measurementSystem: language === 'en' ? 'metric' : 'metric',
  timeFormat: language === 'en' ? '12h' : '24h',
  weekStartDay: language === 'en' ? 'sunday' : 'monday',
  theme: 'light',
  defaultModule: 'state',
  enabledMetricIds: DEFAULT_METRICS.map((m) => m.id),
  enableRelationshipTracking: true,
  pomodoroFocusMinutes: 25,
  pomodoroShortBreakMinutes: 5,
  pomodoroLongBreakMinutes: 15,
});

export const loadLocalAccounts = (): LocalAccount[] => {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveLocalAccounts = (accounts: LocalAccount[]): void => {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch (e) {
    console.error('Failed to save local accounts', e);
  }
};

export const loadActiveAccountId = (): string | null => {
  try {
    return localStorage.getItem(ACTIVE_ACCOUNT_ID_KEY);
  } catch {
    return null;
  }
};

export const saveActiveAccountId = (id: string | null): void => {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_ACCOUNT_ID_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_ACCOUNT_ID_KEY);
    }
  } catch {
    // ignore
  }
};

// Local cryptographic password hash (with safe fallback on non-HTTPS LAN IPs)
export const hashLocalPassword = async (password: string, salt: string): Promise<string> => {
  const payload = `haruos-local-v1:${salt.toLowerCase().trim()}:${password}`;
  try {
    if (typeof window !== 'undefined' && window.crypto?.subtle) {
      const data = new TextEncoder().encode(payload);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fall through to deterministic local hash
  }

  // Deterministic FNV-1a 64-bit-like fallback for plain HTTP LAN mobile devices
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `fnv-${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
};

export const getAvatarInitials = (name: string): string => {
  const cleaned = name.trim();
  if (!cleaned) return 'H';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
};

export const createLocalAccount = async (params: {
  name: string;
  email: string;
  password: string;
  language: LanguageCode;
  onboardingCompleted?: boolean;
}): Promise<{ ok: true; account: LocalAccount } | { ok: false; code: 'email_exists' }> => {
  const normalizedEmail = params.email.trim().toLowerCase();
  const accounts = loadLocalAccounts();
  if (accounts.some((a) => a.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, code: 'email_exists' };
  }

  const passwordHash = await hashLocalPassword(params.password, normalizedEmail);
  const account: LocalAccount = {
    id: `acc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: params.name.trim(),
    email: normalizedEmail,
    passwordHash,
    createdAt: Date.now(),
    onboardingCompleted: Boolean(params.onboardingCompleted),
    preferences: createDefaultPreferences(params.language),
  };

  saveLocalAccounts([account, ...accounts]);
  saveActiveAccountId(account.id);
  saveGuestLanguage(params.language);
  return { ok: true, account };
};

export const authenticateLocalAccount = async (params: {
  email: string;
  password: string;
}): Promise<{ ok: true; account: LocalAccount } | { ok: false; code: 'invalid_credentials' }> => {
  const normalizedEmail = params.email.trim().toLowerCase();
  const accounts = loadLocalAccounts();
  const match = accounts.find((a) => a.email.toLowerCase() === normalizedEmail);
  if (!match) {
    return { ok: false, code: 'invalid_credentials' };
  }

  const hash = await hashLocalPassword(params.password, normalizedEmail);
  if (hash !== match.passwordHash) {
    return { ok: false, code: 'invalid_credentials' };
  }

  saveActiveAccountId(match.id);
  saveGuestLanguage(match.preferences.language);
  return { ok: true, account: match };
};

export const updateLocalAccount = (updated: LocalAccount): LocalAccount[] => {
  const accounts = loadLocalAccounts();
  const next = accounts.map((a) => (a.id === updated.id ? updated : a));
  saveLocalAccounts(next);
  saveGuestLanguage(updated.preferences.language);
  return next;
};

export const applyPreferencesToSuite = (prefs: UserPreferences): void => {
  // 1. Apply enabled core metrics & relationship tracking to Diary SystemConfig
  const sysConfig = loadSystemConfig();
  const coreIds = new Set(DEFAULT_METRICS.map((m) => m.id));
  const enabledSet = new Set(prefs.enabledMetricIds);

  const updatedMetrics = sysConfig.metrics.map((m) => {
    if (coreIds.has(m.id)) {
      return { ...m, active: enabledSet.has(m.id) };
    }
    return m;
  });

  const updatedAreas = sysConfig.areas.map((area) => {
    if (area.id === 'area-connection') {
      return { ...area, isArchived: !prefs.enableRelationshipTracking };
    }
    return area;
  });

  saveSystemConfig({
    ...sysConfig,
    areas: updatedAreas,
    metrics: updatedMetrics,
  });

  // 2. Apply Pomodoro interval calibration
  const pomo = loadPomodoroSettings();
  savePomodoroSettings({
    ...pomo,
    focusMinutes: prefs.pomodoroFocusMinutes,
    shortBreakMinutes: prefs.pomodoroShortBreakMinutes,
    longBreakMinutes: prefs.pomodoroLongBreakMinutes,
  });

  // 3. Apply Theme & Language
  localStorage.setItem('haruos_dark_mode', String(prefs.theme === 'dark'));
  saveGuestLanguage(prefs.language);
};
