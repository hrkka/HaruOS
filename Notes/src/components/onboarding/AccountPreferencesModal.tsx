import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Globe,
  Sliders,
  User,
  Check,
  LogOut,
  RotateCcw,
  Sun,
  Moon,
  HardDrive,
  FolderOpen,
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
import { SUPPORTED_LANGUAGES } from '../../i18n/translations';
import { useI18n } from '../../i18n/I18nContext';
import { getAvatarInitials } from '../../services/accountStorage';

interface AccountPreferencesModalProps {
  isOpen: boolean;
  account: LocalAccount;
  allAccounts: LocalAccount[];
  onClose: () => void;
  onUpdatePreferences: (prefs: UserPreferences) => void;
  onRerunWizard: () => void;
  onSwitchAccount: (accountId: string) => void;
  onSignOut: () => void;
}

const CORE_METRIC_KEYS = [
  { id: 'metric-energy', icon: '⚡' },
  { id: 'metric-noise', icon: '🧠' },
  { id: 'metric-sleep-duration', icon: '😴' },
  { id: 'metric-waking-energy', icon: '🌅' },
  { id: 'metric-exercise', icon: '🏃' },
  { id: 'metric-study', icon: '📚' },
] as const;

export const AccountPreferencesModal: React.FC<AccountPreferencesModalProps> = ({
  isOpen,
  account,
  allAccounts,
  onClose,
  onUpdatePreferences,
  onRerunWizard,
  onSwitchAccount,
  onSignOut,
}) => {
  const { t, tr, languageMeta } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<'general' | 'metrics' | 'account'>('general');

  const prefs = account.preferences;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Sync native Esc / backdrop close back to React state + Safari closedby fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    let cleanupPointer = () => {};
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      let pressedOutside = false;
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e) && dialog.open) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupPointer = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupPointer();
    };
  }, [onClose]);

  const patch = (partial: Partial<UserPreferences>) => {
    onUpdatePreferences({ ...prefs, ...partial });
  };

  const toggleMetric = (id: string) => {
    const exists = prefs.enabledMetricIds.includes(id);
    const next = exists
      ? prefs.enabledMetricIds.filter((m) => m !== id)
      : [...prefs.enabledMetricIds, id];
    patch({ enabledMetricIds: next });
  };

  const createdDate = new Date(account.createdAt).toLocaleDateString(languageMeta.locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const otherAccounts = allAccounts.filter((a) => a.id !== account.id);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="haru-prefs-title"
      {...({ closedby: 'any' } as Record<string, unknown>)}
      className="haru-dialog"
    >
      <div className="w-[580px] max-w-[calc(100vw-1.5rem)] max-h-[86dvh] flex flex-col rounded-[28px] sm:rounded-[32px] bg-white dark:bg-[#18181b] text-black dark:text-white border border-neutral-300 dark:border-neutral-800 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-neutral-200/90 dark:border-neutral-800 flex items-start justify-between gap-3 shrink-0">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-[11px] font-mono font-bold uppercase text-[#b85d2b]">
              <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.common.localBadge}</span>
            </div>
            <h1 id="haru-prefs-title" className="font-black text-xl sm:text-2xl tracking-tight mt-0.5">
              {t.preferences.title}
            </h1>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
              {t.preferences.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={t.common.close}
            className="p-2 rounded-xl text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="px-6 pt-4 shrink-0">
          <div className="flex items-center p-1 rounded-full bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 shadow-inner">
            <button
              type="button"
              onClick={() => setTab('general')}
              className={`flex-1 py-1.5 px-3 rounded-full text-xs font-black flex items-center justify-center space-x-1.5 transition-all ${
                tab === 'general'
                  ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.preferences.tabGeneral}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('metrics')}
              className={`flex-1 py-1.5 px-3 rounded-full text-xs font-black flex items-center justify-center space-x-1.5 transition-all ${
                tab === 'metrics'
                  ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.preferences.tabMetrics}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('account')}
              className={`flex-1 py-1.5 px-3 rounded-full text-xs font-black flex items-center justify-center space-x-1.5 transition-all ${
                tab === 'account'
                  ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.preferences.tabAccount}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {tab === 'general' && (
            <>
              {/* Language */}
              <div className="space-y-2">
                <span className="block text-xs font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400">
                  {t.onboarding.languageLabel}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const active = prefs.language === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => patch({ language: lang.code as LanguageCode })}
                        aria-pressed={active}
                        className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                          active
                            ? 'bg-[#b85d2b] text-white border-[#b85d2b]'
                            : 'bg-[#f4f4f6] dark:bg-[#202023] text-black dark:text-white border-neutral-300 dark:border-neutral-800 hover:border-neutral-400'
                        }`}
                      >
                        <div>
                          <div className="font-black text-sm">{lang.nativeName}</div>
                          <div
                            className={`text-[11px] font-mono ${
                              active ? 'text-white/80' : 'text-neutral-500 dark:text-neutral-400'
                            }`}
                          >
                            {lang.shortCode}
                          </div>
                        </div>
                        {active && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Measurement System */}
              <div className="space-y-2 pt-2 border-t border-neutral-200/90 dark:border-neutral-800">
                <span className="block text-xs font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400">
                  {t.onboarding.measurementLabel}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'metric', title: t.onboarding.metricName, units: t.onboarding.metricUnits },
                      { id: 'imperial', title: t.onboarding.imperialName, units: t.onboarding.imperialUnits },
                    ] as { id: MeasurementSystem; title: string; units: string }[]
                  ).map((sys) => {
                    const active = prefs.measurementSystem === sys.id;
                    return (
                      <button
                        key={sys.id}
                        type="button"
                        onClick={() => patch({ measurementSystem: sys.id })}
                        aria-pressed={active}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          active
                            ? 'bg-[#b85d2b] text-white border-[#b85d2b]'
                            : 'bg-[#f4f4f6] dark:bg-[#202023] text-black dark:text-white border-neutral-300 dark:border-neutral-800'
                        }`}
                      >
                        <div className="font-black text-sm">{sys.title}</div>
                        <div
                          className={`text-[11px] font-mono mt-0.5 ${
                            active ? 'text-white/85' : 'text-neutral-500 dark:text-neutral-400'
                          }`}
                        >
                          {sys.units}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clock & Week Start */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-200/90 dark:border-neutral-800">
                <div className="space-y-2">
                  <span className="block text-xs font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400">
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
                        onClick={() => patch({ timeFormat: opt.id })}
                        aria-pressed={prefs.timeFormat === opt.id}
                        className={`py-2 px-2.5 rounded-xl text-xs font-mono font-bold border ${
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
                  <span className="block text-xs font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400">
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
                        onClick={() => patch({ weekStartDay: opt.id })}
                        aria-pressed={prefs.weekStartDay === opt.id}
                        className={`py-2 px-2.5 rounded-xl text-xs font-mono font-bold border ${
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

              {/* Theme */}
              <div className="space-y-2 pt-2 border-t border-neutral-200/90 dark:border-neutral-800">
                <span className="block text-xs font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400">
                  {t.onboarding.themeLabel}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'light', icon: Sun, label: t.common.lightMode },
                      { id: 'dark', icon: Moon, label: t.common.darkMode },
                    ] as { id: ThemePreference; icon: React.ComponentType<{ className?: string }>; label: string }[]
                  ).map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ theme: opt.id })}
                        aria-pressed={prefs.theme === opt.id}
                        className={`py-2.5 px-3 rounded-xl text-xs font-black border flex items-center justify-center space-x-2 ${
                          prefs.theme === opt.id
                            ? 'bg-[#b85d2b] text-white border-[#b85d2b]'
                            : 'bg-[#f4f4f6] dark:bg-[#202023] text-black dark:text-white border-neutral-300 dark:border-neutral-800'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {tab === 'metrics' && (
            <>
              <div className="space-y-2">
                <span className="block text-xs font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400">
                  {t.onboarding.activeMetricsLabel}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CORE_METRIC_KEYS.map((item) => {
                    const enabled = prefs.enabledMetricIds.includes(item.id);
                    const localized = t.onboarding.metricsList[item.id];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleMetric(item.id)}
                        aria-pressed={enabled}
                        className={`p-3 rounded-2xl border text-left flex items-center space-x-2.5 transition-all ${
                          enabled
                            ? 'bg-white dark:bg-[#202023] border-[#b85d2b]'
                            : 'bg-[#f4f4f6] dark:bg-[#141416] border-neutral-300 dark:border-neutral-800 opacity-60'
                        }`}
                      >
                        <span className="text-lg shrink-0" aria-hidden="true">
                          {item.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="font-black text-xs text-black dark:text-white truncate">
                            {localized.name}
                          </div>
                          <div className="text-[11px] text-neutral-600 dark:text-neutral-400 truncate">
                            {localized.desc}
                          </div>
                        </div>
                        <span
                          className={`w-4.5 h-4.5 rounded-md flex items-center justify-center shrink-0 ${
                            enabled
                              ? 'bg-[#b85d2b] text-white'
                              : 'border border-neutral-400 dark:border-neutral-600'
                          }`}
                        >
                          {enabled && <Check className="w-3 h-3" aria-hidden="true" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 flex items-center justify-between gap-3">
                <div>
                  <p className="font-black text-xs sm:text-sm text-black dark:text-white">
                    🤝 {t.onboarding.relationshipToggleTitle}
                  </p>
                  <p className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-0.5">
                    {t.onboarding.relationshipToggleDesc}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={prefs.enableRelationshipTracking}
                  aria-label={t.onboarding.relationshipToggleTitle}
                  onClick={() =>
                    patch({ enableRelationshipTracking: !prefs.enableRelationshipTracking })
                  }
                  className={`w-10 h-6 rounded-full transition-colors p-0.5 flex items-center shrink-0 ${
                    prefs.enableRelationshipTracking
                      ? 'bg-[#b85d2b] justify-end'
                      : 'bg-neutral-300 dark:bg-neutral-700 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-xs block" />
                </button>
              </div>

              <div className="space-y-2 pt-2 border-t border-neutral-200/90 dark:border-neutral-800">
                <span className="block text-xs font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400">
                  {t.onboarding.defaultModuleLabel}
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'state', label: t.nav.state },
                      { id: 'diary', label: t.nav.diary },
                      { id: 'review', label: t.nav.review },
                      { id: 'notes', label: t.nav.notes },
                    ] as { id: HaruModule; label: string }[]
                  ).map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => patch({ defaultModule: mod.id })}
                      aria-pressed={prefs.defaultModule === mod.id}
                      className={`py-2 px-2 rounded-xl text-xs font-black border ${
                        prefs.defaultModule === mod.id
                          ? 'bg-[#b85d2b] text-white border-[#b85d2b]'
                          : 'bg-[#f4f4f6] dark:bg-[#202023] text-black dark:text-white border-neutral-300 dark:border-neutral-800'
                      }`}
                    >
                      {mod.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'account' && (
            <div className="space-y-4">
              {/* Current Profile Card */}
              <div className="p-4 rounded-2xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#b85d2b] text-white font-mono font-black text-lg flex items-center justify-center shrink-0">
                  {getAvatarInitials(account.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-mono uppercase text-neutral-500 dark:text-neutral-400">
                    {t.preferences.currentAccount}
                  </p>
                  <p className="font-black text-base text-black dark:text-white truncate">
                    {account.name}
                  </p>
                  <p className="text-xs font-mono text-neutral-600 dark:text-neutral-400 truncate">
                    {account.email} · {t.preferences.memberSince} {createdDate}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 flex items-center justify-between text-xs font-mono">
                <span className="text-neutral-600 dark:text-neutral-400">
                  {t.preferences.activeUnitSummary}:
                </span>
                <span className="font-bold text-black dark:text-white">
                  {t.preferences.unitLabels[prefs.measurementSystem]}
                </span>
              </div>

              {/* Native macOS Disk Storage Status (shown when running inside HaruOs.app) */}
              {window.__HARUOS_NATIVE__ && (
                <div className="p-4 rounded-2xl bg-[#f4f4f6] dark:bg-[#202023] border border-[#b85d2b]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center space-x-1.5 text-[11px] font-mono font-bold uppercase text-[#b85d2b]">
                      <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{tr('macOS Disk Sync Active')}</span>
                    </div>
                    <p className="text-xs font-mono text-neutral-700 dark:text-neutral-300 truncate mt-0.5">
                      {window.__HARUOS_NATIVE__.dataDir}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.__HARUOS_NATIVE__?.revealDataFolder()}
                    className="py-2 px-3.5 rounded-xl bg-white dark:bg-[#18181b] border border-neutral-300 dark:border-neutral-700 text-xs font-black flex items-center space-x-1.5 hover:border-[#b85d2b] transition-colors shrink-0"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-[#b85d2b]" aria-hidden="true" />
                    <span>{tr('Open in Finder')}</span>
                  </button>
                </div>
              )}

              {/* Other local accounts on this device */}
              {otherAccounts.length > 0 && (
                <div className="space-y-2">
                  <span className="block text-xs font-mono font-bold uppercase text-neutral-600 dark:text-neutral-400">
                    {t.preferences.switchAccount}
                  </span>
                  <div className="space-y-1.5">
                    {otherAccounts.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          onSwitchAccount(acc.id);
                          dialogRef.current?.close();
                        }}
                        className="w-full p-3 rounded-2xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 hover:border-[#b85d2b] flex items-center space-x-3 text-left transition-colors"
                      >
                        <span className="w-8 h-8 rounded-xl bg-neutral-300 dark:bg-neutral-700 text-black dark:text-white font-mono font-black text-xs flex items-center justify-center shrink-0">
                          {getAvatarInitials(acc.name)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-black text-black dark:text-white truncate">
                            {acc.name}
                          </p>
                          <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 truncate">
                            {acc.email}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    dialogRef.current?.close();
                    onRerunWizard();
                  }}
                  className="py-2.5 px-4 rounded-2xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-xs font-black flex items-center justify-center space-x-2 hover:border-neutral-400 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{t.preferences.rerunWizard}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    dialogRef.current?.close();
                    onSignOut();
                  }}
                  className="py-2.5 px-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-300 dark:border-red-900 text-red-700 dark:text-red-300 text-xs font-black flex items-center justify-center space-x-2 hover:bg-red-100 dark:hover:bg-red-950/50 transition-colors"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>{t.preferences.signOutToLanding}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-neutral-200/90 dark:border-neutral-800 flex items-center justify-between shrink-0">
          <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
            {t.preferences.savedToast}
          </span>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="py-2 px-5 rounded-full bg-[#b85d2b] hover:bg-[#a24f22] text-white text-xs font-black transition-all active:scale-95"
          >
            {t.common.close}
          </button>
        </div>
      </div>
    </dialog>
  );
};
