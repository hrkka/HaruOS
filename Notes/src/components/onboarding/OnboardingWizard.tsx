import React, { useState } from 'react';
import {
  Check,
  ArrowRight,
  ArrowLeft,
  Globe,
  Ruler,
  Sliders,
  Timer,
  Sun,
  Moon,
  Zap,
  BookOpen,
  ClipboardCheck,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import type {
  HaruModule,
  LanguageCode,
  LocalAccount,
  MeasurementSystem,
  ThemePreference,
  TimeFormat,
  UserPreferences,
  WeekStartDay,
} from '../../types/account';
import { SUPPORTED_LANGUAGES, formatTemplate } from '../../i18n/translations';
import { useI18n } from '../../i18n/I18nContext';
import { POMODORO_PRESETS } from '../../services/pomodoroStorage';

interface OnboardingWizardProps {
  account: LocalAccount;
  onLivePreviewPreferences: (prefs: UserPreferences) => void;
  onComplete: (finalPrefs: UserPreferences) => void;
}

const CORE_METRIC_KEYS = [
  { id: 'metric-energy', icon: '⚡' },
  { id: 'metric-noise', icon: '🧠' },
  { id: 'metric-sleep-duration', icon: '😴' },
  { id: 'metric-waking-energy', icon: '🌅' },
  { id: 'metric-exercise', icon: '🏃' },
  { id: 'metric-study', icon: '📚' },
] as const;

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  account,
  onLivePreviewPreferences,
  onComplete,
}) => {
  const { t } = useI18n();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [prefs, setPrefs] = useState<UserPreferences>(account.preferences);

  const patchPrefs = (partial: Partial<UserPreferences>) => {
    const next = { ...prefs, ...partial };
    setPrefs(next);
    onLivePreviewPreferences(next);
  };

  const toggleMetric = (metricId: string) => {
    const exists = prefs.enabledMetricIds.includes(metricId);
    const nextIds = exists
      ? prefs.enabledMetricIds.filter((id) => id !== metricId)
      : [...prefs.enabledMetricIds, metricId];
    patchPrefs({ enabledMetricIds: nextIds });
  };

  const stepsMeta = [
    { num: 1 as const, icon: Globe, title: t.onboarding.step1Title },
    { num: 2 as const, icon: Ruler, title: t.onboarding.step2Title },
    { num: 3 as const, icon: Sliders, title: t.onboarding.step3Title },
    { num: 4 as const, icon: Timer, title: t.onboarding.step4Title },
  ];

  const moduleOptions: { id: HaruModule; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'state', label: t.nav.state, icon: Zap },
    { id: 'diary', label: t.nav.diary, icon: BookOpen },
    { id: 'review', label: t.nav.review, icon: ClipboardCheck },
    { id: 'notes', label: t.nav.notes, icon: FileText },
  ];

  return (
    <div className="h-screen w-screen overflow-y-auto bg-white dark:bg-[#000000] text-black dark:text-white antialiased font-sans">
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-neutral-200/90 dark:border-neutral-800 pb-5">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-[#b85d2b] flex items-center justify-center text-white font-black text-base font-mono shadow-xs">
              H
            </div>
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#b85d2b] block">
                {t.onboarding.eyebrow}
              </span>
              <span className="text-sm font-black font-mono text-black dark:text-white">
                {account.name} · {formatTemplate(t.onboarding.stepOf, { current: step, total: 4 })}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onComplete(prefs)}
            className="text-xs font-mono font-bold text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors"
          >
            {t.common.skip} →
          </button>
        </div>

        {/* Step Indicator Pills */}
        <div className="grid grid-cols-4 gap-2">
          {stepsMeta.map((item) => {
            const Icon = item.icon;
            const isActive = step === item.num;
            const isDone = step > item.num;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => setStep(item.num)}
                className={`p-2.5 sm:p-3 rounded-2xl border text-left transition-all flex items-center space-x-2 ${
                  isActive
                    ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-xs'
                    : isDone
                    ? 'bg-[#f4f4f6] dark:bg-[#1c1c1e] text-black dark:text-white border-[#b85d2b]/50'
                    : 'bg-white dark:bg-[#18181b] text-neutral-500 dark:text-neutral-400 border-neutral-300 dark:border-neutral-800'
                }`}
              >
                {isDone ? (
                  <Check className="w-4 h-4 text-[#b85d2b] shrink-0" aria-hidden="true" />
                ) : (
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span className="text-xs font-black truncate hidden sm:inline">
                  {item.num}. {item.title}
                </span>
                <span className="text-xs font-mono font-black sm:hidden">0{item.num}</span>
              </button>
            );
          })}
        </div>

        {/* MAIN STEP CARD */}
        <div className="rounded-[28px] sm:rounded-[32px] bg-white dark:bg-[#18181b] border border-neutral-300 dark:border-neutral-800 p-6 sm:p-8 shadow-xs space-y-6">
          {/* ==========================================================
              STEP 1: LANGUAGE & TIME
          ========================================================== */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                  {t.onboarding.step1Title}
                </h1>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                  {t.onboarding.step1Subtitle}
                </p>
              </div>

              {/* Language Selection */}
              <div className="space-y-2.5">
                <span className="block text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  {t.onboarding.languageLabel}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const active = prefs.language === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => patchPrefs({ language: lang.code as LanguageCode })}
                        aria-pressed={active}
                        className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
                          active
                            ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-sm'
                            : 'bg-[#f4f4f6] dark:bg-[#202023] text-black dark:text-white border-neutral-300 dark:border-neutral-800 hover:border-neutral-400'
                        }`}
                      >
                        <div>
                          <div className="font-black text-base">{lang.nativeName}</div>
                          <div
                            className={`text-xs font-mono mt-0.5 ${
                              active ? 'text-white/80' : 'text-neutral-500 dark:text-neutral-400'
                            }`}
                          >
                            {lang.englishName} · {lang.shortCode}
                          </div>
                        </div>
                        {active && <Check className="w-5 h-5 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clock Format & Week Start */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-200/90 dark:border-neutral-800">
                <div className="space-y-2">
                  <span className="block text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                    {t.onboarding.timeFormatLabel}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: '24h', label: t.onboarding.time24h },
                        { id: '12h', label: t.onboarding.time12h },
                      ] as { id: TimeFormat; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patchPrefs({ timeFormat: opt.id })}
                        aria-pressed={prefs.timeFormat === opt.id}
                        className={`py-2.5 px-3 rounded-xl text-xs font-mono font-bold border transition-all ${
                          prefs.timeFormat === opt.id
                            ? 'bg-[#b85d2b] text-white border-[#b85d2b]'
                            : 'bg-[#f4f4f6] dark:bg-[#202023] text-black dark:text-white border-neutral-300 dark:border-neutral-800'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="block text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                    {t.onboarding.weekStartLabel}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'monday', label: t.onboarding.monday },
                        { id: 'sunday', label: t.onboarding.sunday },
                      ] as { id: WeekStartDay; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patchPrefs({ weekStartDay: opt.id })}
                        aria-pressed={prefs.weekStartDay === opt.id}
                        className={`py-2.5 px-3 rounded-xl text-xs font-mono font-bold border transition-all ${
                          prefs.weekStartDay === opt.id
                            ? 'bg-[#b85d2b] text-white border-[#b85d2b]'
                            : 'bg-[#f4f4f6] dark:bg-[#202023] text-black dark:text-white border-neutral-300 dark:border-neutral-800'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================================
              STEP 2: METRIC SYSTEM & THEME
          ========================================================== */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                  {t.onboarding.step2Title}
                </h1>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                  {t.onboarding.step2Subtitle}
                </p>
              </div>

              {/* Measurement System */}
              <div className="space-y-2.5">
                <span className="block text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  {t.onboarding.measurementLabel}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    [
                      {
                        id: 'metric',
                        name: t.onboarding.metricName,
                        units: t.onboarding.metricUnits,
                        desc: t.onboarding.metricDesc,
                      },
                      {
                        id: 'imperial',
                        name: t.onboarding.imperialName,
                        units: t.onboarding.imperialUnits,
                        desc: t.onboarding.imperialDesc,
                      },
                    ] as { id: MeasurementSystem; name: string; units: string; desc: string }[]
                  ).map((sys) => {
                    const active = prefs.measurementSystem === sys.id;
                    return (
                      <button
                        key={sys.id}
                        type="button"
                        onClick={() => patchPrefs({ measurementSystem: sys.id })}
                        aria-pressed={active}
                        className={`p-5 rounded-2xl border text-left transition-all space-y-2 ${
                          active
                            ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-sm'
                            : 'bg-[#f4f4f6] dark:bg-[#202023] text-black dark:text-white border-neutral-300 dark:border-neutral-800 hover:border-neutral-400'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-black text-base">{sys.name}</span>
                          {active && <Check className="w-5 h-5 shrink-0" aria-hidden="true" />}
                        </div>
                        <div
                          className={`inline-block px-2.5 py-1 rounded-lg font-mono text-xs font-bold ${
                            active
                              ? 'bg-black/20 text-white'
                              : 'bg-white dark:bg-[#18181b] text-[#b85d2b] border border-neutral-300 dark:border-neutral-700'
                          }`}
                        >
                          {sys.units}
                        </div>
                        <p
                          className={`text-xs leading-relaxed ${
                            active ? 'text-white/85' : 'text-neutral-600 dark:text-neutral-400'
                          }`}
                        >
                          {sys.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Theme Selection */}
              <div className="space-y-2.5 pt-2 border-t border-neutral-200/90 dark:border-neutral-800">
                <span className="block text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  {t.onboarding.themeLabel}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    [
                      {
                        id: 'light',
                        icon: Sun,
                        name: t.onboarding.themeLightName,
                        desc: t.onboarding.themeLightDesc,
                      },
                      {
                        id: 'dark',
                        icon: Moon,
                        name: t.onboarding.themeDarkName,
                        desc: t.onboarding.themeDarkDesc,
                      },
                    ] as {
                      id: ThemePreference;
                      icon: React.ComponentType<{ className?: string }>;
                      name: string;
                      desc: string;
                    }[]
                  ).map((th) => {
                    const Icon = th.icon;
                    const active = prefs.theme === th.id;
                    return (
                      <button
                        key={th.id}
                        type="button"
                        onClick={() => patchPrefs({ theme: th.id })}
                        aria-pressed={active}
                        className={`p-4 rounded-2xl border text-left transition-all flex items-start space-x-3 ${
                          active
                            ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-sm'
                            : 'bg-[#f4f4f6] dark:bg-[#202023] text-black dark:text-white border-neutral-300 dark:border-neutral-800 hover:border-neutral-400'
                        }`}
                      >
                        <Icon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="flex-1 min-w-0">
                          <div className="font-black text-sm">{th.name}</div>
                          <p
                            className={`text-xs mt-0.5 ${
                              active ? 'text-white/85' : 'text-neutral-600 dark:text-neutral-400'
                            }`}
                          >
                            {th.desc}
                          </p>
                        </div>
                        {active && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ==========================================================
              STEP 3: TELEMETRY & CORE METRICS
          ========================================================== */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                  {t.onboarding.step3Title}
                </h1>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                  {t.onboarding.step3Subtitle}
                </p>
              </div>

              <div className="space-y-2.5">
                <span className="block text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  {t.onboarding.activeMetricsLabel}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CORE_METRIC_KEYS.map((item) => {
                    const enabled = prefs.enabledMetricIds.includes(item.id);
                    const localized = t.onboarding.metricsList[item.id];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleMetric(item.id)}
                        aria-pressed={enabled}
                        className={`p-3.5 rounded-2xl border text-left transition-all flex items-center space-x-3 ${
                          enabled
                            ? 'bg-white dark:bg-[#202023] border-[#b85d2b] ring-1 ring-[#b85d2b]/30'
                            : 'bg-[#f4f4f6] dark:bg-[#141416] border-neutral-300 dark:border-neutral-800 opacity-65'
                        }`}
                      >
                        <span className="text-xl shrink-0" aria-hidden="true">
                          {item.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="font-black text-sm text-black dark:text-white truncate">
                            {localized.name}
                          </div>
                          <div className="text-xs text-neutral-600 dark:text-neutral-400 truncate">
                            {localized.desc}
                          </div>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 ${
                            enabled
                              ? 'bg-[#b85d2b] text-white'
                              : 'border border-neutral-400 dark:border-neutral-600'
                          }`}
                        >
                          {enabled && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Relationship Telemetry Toggle */}
              <div className="p-4 rounded-2xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 flex items-center justify-between gap-4">
                <div>
                  <p className="font-black text-sm text-black dark:text-white">
                    🤝 {t.onboarding.relationshipToggleTitle}
                  </p>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
                    {t.onboarding.relationshipToggleDesc}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={prefs.enableRelationshipTracking}
                  aria-label={t.onboarding.relationshipToggleTitle}
                  onClick={() =>
                    patchPrefs({ enableRelationshipTracking: !prefs.enableRelationshipTracking })
                  }
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center shrink-0 ${
                    prefs.enableRelationshipTracking
                      ? 'bg-[#b85d2b] justify-end'
                      : 'bg-neutral-300 dark:bg-neutral-700 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-xs block" />
                </button>
              </div>

              {/* Default Module */}
              <div className="space-y-2 pt-2 border-t border-neutral-200/90 dark:border-neutral-800">
                <span className="block text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  {t.onboarding.defaultModuleLabel}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {moduleOptions.map((mod) => {
                    const Icon = mod.icon;
                    const active = prefs.defaultModule === mod.id;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => patchPrefs({ defaultModule: mod.id })}
                        aria-pressed={active}
                        className={`py-2.5 px-3 rounded-xl text-xs font-black border flex items-center justify-center space-x-1.5 transition-all ${
                          active
                            ? 'bg-[#b85d2b] text-white border-[#b85d2b]'
                            : 'bg-[#f4f4f6] dark:bg-[#202023] text-black dark:text-white border-neutral-300 dark:border-neutral-800'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{mod.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ==========================================================
              STEP 4: POMODORO CALIBRATION
          ========================================================== */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                  {t.onboarding.step4Title}
                </h1>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                  {t.onboarding.step4Subtitle}
                </p>
              </div>

              <div className="space-y-2.5">
                <span className="block text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  {t.onboarding.presetsLabel}
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {POMODORO_PRESETS.map((p) => {
                    const active =
                      prefs.pomodoroFocusMinutes === p.focusMinutes &&
                      prefs.pomodoroShortBreakMinutes === p.shortBreakMinutes;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() =>
                          patchPrefs({
                            pomodoroFocusMinutes: p.focusMinutes,
                            pomodoroShortBreakMinutes: p.shortBreakMinutes,
                            pomodoroLongBreakMinutes: p.longBreakMinutes,
                          })
                        }
                        aria-pressed={active}
                        className={`py-3 px-3 rounded-2xl text-sm font-mono font-black border transition-all ${
                          active
                            ? 'bg-[#b85d2b] text-white border-[#b85d2b] shadow-xs'
                            : 'bg-[#f4f4f6] dark:bg-[#202023] text-black dark:text-white border-neutral-300 dark:border-neutral-800 hover:border-neutral-400'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="onb-pomo-focus"
                    className="block text-[11px] font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400"
                  >
                    {t.onboarding.focusMinutes}
                  </label>
                  <input
                    id="onb-pomo-focus"
                    type="number"
                    min={1}
                    max={180}
                    value={prefs.pomodoroFocusMinutes}
                    onChange={(e) =>
                      patchPrefs({
                        pomodoroFocusMinutes: Math.max(1, Number(e.target.value) || 25),
                      })
                    }
                    className="w-full py-2.5 px-3 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-sm font-mono font-bold text-black dark:text-white outline-none focus:border-[#b85d2b]"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="onb-pomo-short"
                    className="block text-[11px] font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400"
                  >
                    {t.onboarding.shortBreakMinutes}
                  </label>
                  <input
                    id="onb-pomo-short"
                    type="number"
                    min={1}
                    max={60}
                    value={prefs.pomodoroShortBreakMinutes}
                    onChange={(e) =>
                      patchPrefs({
                        pomodoroShortBreakMinutes: Math.max(1, Number(e.target.value) || 5),
                      })
                    }
                    className="w-full py-2.5 px-3 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-sm font-mono font-bold text-black dark:text-white outline-none focus:border-[#b85d2b]"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="onb-pomo-long"
                    className="block text-[11px] font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400"
                  >
                    {t.onboarding.longBreakMinutes}
                  </label>
                  <input
                    id="onb-pomo-long"
                    type="number"
                    min={1}
                    max={90}
                    value={prefs.pomodoroLongBreakMinutes}
                    onChange={(e) =>
                      patchPrefs({
                        pomodoroLongBreakMinutes: Math.max(1, Number(e.target.value) || 15),
                      })
                    }
                    className="w-full py-2.5 px-3 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-sm font-mono font-bold text-black dark:text-white outline-none focus:border-[#b85d2b]"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-900 flex items-start space-x-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-black text-sm text-emerald-950 dark:text-emerald-200">
                    {t.onboarding.readyBannerTitle}
                  </p>
                  <p className="text-xs text-emerald-800 dark:text-emerald-300/80 mt-0.5">
                    {t.onboarding.readyBannerDesc}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Footer Wizard Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-neutral-200/90 dark:border-neutral-800">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                className="py-2.5 px-4 rounded-full bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-xs sm:text-sm font-black flex items-center space-x-1.5 hover:border-neutral-400 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{t.common.back}</span>
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)}
                className="py-2.5 px-6 rounded-full bg-[#b85d2b] hover:bg-[#a24f22] text-white text-xs sm:text-sm font-black flex items-center space-x-2 transition-all active:scale-95 shadow-sm"
              >
                <span>{t.common.next}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onComplete(prefs)}
                className="py-3 px-7 rounded-full bg-[#b85d2b] hover:bg-[#a24f22] text-white text-sm font-black flex items-center space-x-2 transition-all active:scale-95 shadow-md"
              >
                <span>{t.common.finish}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
