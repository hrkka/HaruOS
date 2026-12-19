import React, { useState, useRef, useEffect } from 'react';
import {
  Zap,
  BookOpen,
  ClipboardCheck,
  FileText,
  Timer,
  Sun,
  Moon,
  ArrowRight,
  HardDrive,
  Eye,
  EyeOff,
  X,
  UserCheck,
  AlertCircle,
  Globe,
} from 'lucide-react';
import type { LanguageCode, LocalAccount } from '../../types/account';
import { SUPPORTED_LANGUAGES } from '../../i18n/translations';
import { useI18n } from '../../i18n/I18nContext';
import {
  authenticateLocalAccount,
  createLocalAccount,
  getAvatarInitials,
} from '../../services/accountStorage';
import { IndustrialClockWidget, SegmentedBarGauge } from '../telemetry/TelemetryWidgets';

interface LandingPageProps {
  existingAccounts: LocalAccount[];
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onAuthenticated: (account: LocalAccount) => void;
  onQuickStartDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  existingAccounts,
  isDarkMode,
  onToggleDarkMode,
  onAuthenticated,
  onQuickStartDemo,
}) => {
  const { language, setLanguage, t } = useI18n();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [authMode, setAuthMode] = useState<'signup' | 'signin'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Track field-level invalid states synced on blur/input/submit for ARIA consistency
  const [fieldInvalid, setFieldInvalid] = useState<{
    name: boolean;
    email: boolean;
    password: boolean;
  }>({ name: false, email: false, password: false });

  // Safari fallback for closedby="any" (pointerdown + pointerup outside dialog rect)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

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
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const openAuthDialog = (mode: 'signup' | 'signin', prefillEmail = '') => {
    setAuthMode(mode);
    setAuthError(null);
    setPassword('');
    setShowPassword(false);
    setFieldInvalid({ name: false, email: false, password: false });
    if (prefillEmail) {
      setEmail(prefillEmail);
    } else if (mode === 'signup') {
      setEmail('');
    }
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const closeAuthDialog = () => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      dialog.close();
    }
  };

  const syncFieldAria = (
    field: 'name' | 'email' | 'password',
    el: HTMLInputElement
  ) => {
    const invalid = !el.validity.valid;
    setFieldInvalid((prev) =>
      prev[field] === invalid ? prev : { ...prev, [field]: invalid }
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const nameEl = form.elements.namedItem('full-name') as HTMLInputElement | null;
      const emailEl = form.elements.namedItem('email') as HTMLInputElement | null;
      const passEl = form.elements.namedItem('password') as HTMLInputElement | null;
      setFieldInvalid({
        name: nameEl ? !nameEl.validity.valid : false,
        email: emailEl ? !emailEl.validity.valid : false,
        password: passEl ? !passEl.validity.valid : false,
      });
      form.reportValidity();
      return;
    }

    setIsSubmitting(true);
    try {
      if (authMode === 'signup') {
        const res = await createLocalAccount({
          name,
          email,
          password,
          language,
          onboardingCompleted: false,
        });
        if (!res.ok) {
          setAuthError(t.landing.errEmailExists);
          return;
        }
        closeAuthDialog();
        onAuthenticated(res.account);
      } else {
        const res = await authenticateLocalAccount({ email, password });
        if (!res.ok) {
          setAuthError(t.landing.errInvalidCredentials);
          return;
        }
        closeAuthDialog();
        onAuthenticated(res.account);
      }
    } catch {
      setAuthError(t.landing.errGeneric);
    } finally {
      setIsSubmitting(false);
    }
  };

  const moduleCards = [
    {
      icon: Zap,
      title: t.landing.modules.stateTitle,
      desc: t.landing.modules.stateDesc,
    },
    {
      icon: BookOpen,
      title: t.landing.modules.diaryTitle,
      desc: t.landing.modules.diaryDesc,
    },
    {
      icon: ClipboardCheck,
      title: t.landing.modules.reviewTitle,
      desc: t.landing.modules.reviewDesc,
    },
    {
      icon: FileText,
      title: t.landing.modules.notesTitle,
      desc: t.landing.modules.notesDesc,
    },
    {
      icon: Timer,
      title: t.landing.modules.pomodoroTitle,
      desc: t.landing.modules.pomodoroDesc,
    },
  ];

  return (
    <div className="h-screen w-screen overflow-y-auto bg-white dark:bg-[#000000] text-black dark:text-white antialiased font-sans">
      {/* TOP LANDING HEADER */}
      <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 lg:px-12 bg-white/95 dark:bg-[#121214]/95 backdrop-blur-md border-b border-neutral-200/90 dark:border-neutral-800 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center space-x-2.5 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-[#b85d2b] flex items-center justify-center text-white font-black text-sm shadow-xs font-mono">
            H
          </div>
          <span className="font-black text-base tracking-tight text-black dark:text-white font-mono">
            {t.common.appName}
          </span>
          <span className="hidden md:inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-[#f4f4f6] dark:bg-[#1c1c1e] border border-neutral-300 dark:border-neutral-800 text-[10px] font-mono font-bold text-neutral-600 dark:text-neutral-400">
            <HardDrive className="w-3 h-3 text-[#b85d2b]" aria-hidden="true" />
            <span>{t.common.localBadge}</span>
          </span>
        </div>

        {/* Right: Language Switcher + Theme + Auth */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Multilanguage Capsule */}
          <div
            role="group"
            aria-label={t.onboarding.languageLabel}
            className="flex items-center p-1 rounded-full bg-[#f4f4f6] dark:bg-[#1c1c1e] border border-neutral-300 dark:border-neutral-800 shadow-inner"
          >
            <Globe className="w-3.5 h-3.5 text-[#b85d2b] ml-2 mr-1 hidden sm:block shrink-0" aria-hidden="true" />
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code as LanguageCode)}
                aria-pressed={language === lang.code}
                title={lang.nativeName}
                className={`py-1 px-2 sm:px-2.5 rounded-full text-[11px] sm:text-xs font-mono font-black transition-all ${
                  language === lang.code
                    ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
                }`}
              >
                {lang.shortCode}
              </button>
            ))}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={isDarkMode ? t.common.switchToLight : t.common.switchToDark}
            className="p-2 rounded-full text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition-colors"
          >
            {isDarkMode ? (
              <Sun className="w-5 h-5 text-[#b85d2b]" aria-hidden="true" />
            ) : (
              <Moon className="w-5 h-5" aria-hidden="true" />
            )}
          </button>

          {/* Sign In */}
          <button
            type="button"
            onClick={() => openAuthDialog('signin')}
            className="hidden sm:inline-flex py-2 px-4 rounded-full bg-[#f4f4f6] dark:bg-[#1c1c1e] border border-neutral-300 dark:border-neutral-800 text-xs sm:text-sm font-black text-black dark:text-white hover:border-neutral-400 dark:hover:border-neutral-700 transition-colors"
          >
            {t.landing.ctaSignIn}
          </button>

          {/* Primary Create Account */}
          <button
            type="button"
            onClick={() => openAuthDialog('signup')}
            className="py-2 px-3.5 sm:px-5 rounded-full bg-[#b85d2b] hover:bg-[#a24f22] text-white text-xs sm:text-sm font-black transition-all active:scale-95 shadow-xs"
          >
            {t.landing.ctaCreateAccount}
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-16 space-y-16 sm:space-y-24">
        {/* HERO SECTION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#f4f4f6] dark:bg-[#18181b] border border-neutral-300 dark:border-neutral-800">
              <span className="w-2 h-2 rounded-full bg-[#b85d2b]" aria-hidden="true" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                {t.landing.tagline}
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.05] text-black dark:text-white">
              {t.landing.heroTitleLine1}
              <br />
              <span className="text-[#b85d2b]">{t.landing.heroTitleLine2}</span>
            </h1>

            <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-2xl">
              {t.landing.heroSubtitle}
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openAuthDialog('signup')}
                className="py-3.5 px-6 sm:px-7 rounded-full bg-[#b85d2b] hover:bg-[#a24f22] text-white text-sm sm:text-base font-black flex items-center space-x-2 transition-all active:scale-95 shadow-md"
              >
                <span>{t.landing.ctaCreateAccount}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => openAuthDialog('signin')}
                className="py-3.5 px-6 rounded-full bg-white dark:bg-[#18181b] border border-neutral-300 dark:border-neutral-800 text-black dark:text-white text-sm sm:text-base font-black hover:border-neutral-400 dark:hover:border-neutral-700 transition-colors"
              >
                {t.landing.ctaSignIn}
              </button>

              <button
                type="button"
                onClick={onQuickStartDemo}
                className="py-3 px-4 rounded-full text-xs sm:text-sm font-mono font-bold text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white underline underline-offset-4 transition-colors"
              >
                {t.landing.ctaQuickStart}
              </button>
            </div>

            <p className="text-xs font-mono text-neutral-500 dark:text-neutral-400 pt-1">
              {t.landing.localGuarantee}
            </p>

            {/* Returning Local Accounts */}
            {existingAccounts.length > 0 && (
              <div className="pt-4 space-y-2.5">
                <p className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {t.landing.savedAccountsHeading}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {existingAccounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => openAuthDialog('signin', acc.email)}
                      className="flex items-center space-x-2.5 px-3.5 py-2 rounded-2xl bg-white dark:bg-[#18181b] border border-neutral-300 dark:border-neutral-800 hover:border-[#b85d2b] transition-colors text-left shadow-2xs"
                    >
                      <span className="w-7 h-7 rounded-xl bg-[#b85d2b] text-white font-mono font-black text-xs flex items-center justify-center shrink-0">
                        {getAvatarInitials(acc.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-black text-black dark:text-white leading-tight truncate max-w-[140px]">
                          {acc.name}
                        </p>
                        <p className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 truncate max-w-[160px]">
                          {acc.email}
                        </p>
                      </div>
                      <UserCheck className="w-4 h-4 text-[#b85d2b] shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Live Tactile Hardware Preview */}
          <div className="lg:col-span-5 space-y-4">
            <IndustrialClockWidget />

            <div className="rounded-[28px] sm:rounded-[32px] bg-white dark:bg-[#18181b] border border-neutral-300/80 dark:border-neutral-800 p-6 space-y-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
                  {t.landing.philosophyTitle}
                </span>
                <span className="text-xs font-mono font-bold text-neutral-500 dark:text-neutral-400">
                  EN · ES · RU · 中文
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {t.landing.philosophySteps.map((step, i) => (
                  <React.Fragment key={step}>
                    <span className="px-3 py-1.5 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 text-xs font-mono font-bold text-black dark:text-white">
                      {step}
                    </span>
                    {i < t.landing.philosophySteps.length - 1 && (
                      <span className="text-neutral-400 font-mono text-xs" aria-hidden="true">
                        →
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>

              <div className="pt-2 border-t border-neutral-200/90 dark:border-neutral-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono font-bold">
                  <span className="text-neutral-600 dark:text-neutral-400">
                    {t.onboarding.metricsList['metric-energy'].name}
                  </span>
                  <span className="text-[#b85d2b]">7.8 / 10</span>
                </div>
                <SegmentedBarGauge
                  value={7.8}
                  max={10}
                  barsCount={20}
                  activeColor="#b85d2b"
                  heightClass="h-6"
                  barWidthClass="w-1.5"
                />
              </div>
            </div>
          </div>
        </section>

        {/* MODULES SHOWCASE */}
        <section className="space-y-6 pb-10">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-black dark:text-white">
              {t.landing.modulesHeading}
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400">
              {t.landing.modulesSubheading}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {moduleCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-[28px] bg-white dark:bg-[#18181b] border border-neutral-300/80 dark:border-neutral-800 p-6 space-y-3 shadow-xs"
                >
                  <div className="w-10 h-10 rounded-2xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-800 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#b85d2b]" aria-hidden="true" />
                  </div>
                  <h3 className="font-black text-lg text-black dark:text-white tracking-tight">
                    {card.title}
                  </h3>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* NATIVE MODAL <dialog> FOR SIGN UP / SIGN IN */}
      <dialog
        ref={dialogRef}
        aria-labelledby="haru-auth-title"
        {...({ closedby: 'any' } as Record<string, unknown>)}
        className="haru-dialog"
      >
        <div className="w-[440px] max-w-[calc(100vw-1.5rem)] rounded-[28px] sm:rounded-[32px] bg-white dark:bg-[#18181b] text-black dark:text-white border border-neutral-300 dark:border-neutral-800 shadow-2xl p-6 sm:p-7 space-y-5">
          {/* Dialog Header */}
          <div className="flex items-start justify-between gap-3 border-b border-neutral-200/90 dark:border-neutral-800 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center space-x-1.5 text-[11px] font-mono font-bold uppercase text-[#b85d2b]">
                <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.common.localBadge}</span>
              </div>
              <h1 id="haru-auth-title" className="font-black text-xl sm:text-2xl tracking-tight">
                {authMode === 'signup'
                  ? t.landing.authModalCreateTitle
                  : t.landing.authModalSignInTitle}
              </h1>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                {authMode === 'signup'
                  ? t.landing.authSubtitleCreate
                  : t.landing.authSubtitleSignIn}
              </p>
            </div>

            <button
              type="button"
              onClick={closeAuthDialog}
              aria-label={t.common.close}
              className="p-2 rounded-xl text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Server / Auth Error Banner */}
          {authError && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-900 flex items-start space-x-2.5 text-xs sm:text-sm text-red-700 dark:text-red-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}

          {/* Semantic Auth Form (follows autofill & post-interaction validation guidance) */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {authMode === 'signup' && (
              <div className="space-y-1">
                <label
                  htmlFor="haru-full-name"
                  className="block text-xs font-mono font-bold uppercase text-black dark:text-white"
                >
                  {t.landing.fullNameLabel}
                </label>
                <span
                  id="haru-full-name-hint"
                  className="block text-[11px] text-neutral-500 dark:text-neutral-400"
                >
                  {t.landing.fullNameHint}
                </span>
                <input
                  id="haru-full-name"
                  name="full-name"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldInvalid.name) syncFieldAria('name', e.currentTarget);
                  }}
                  onBlur={(e) => syncFieldAria('name', e.currentTarget)}
                  aria-invalid={fieldInvalid.name ? 'true' : 'false'}
                  aria-describedby={
                    fieldInvalid.name
                      ? 'haru-full-name-hint haru-full-name-error'
                      : 'haru-full-name-hint'
                  }
                  placeholder={t.landing.fullNamePlaceholder}
                  className="haru-validated-input w-full py-2.5 px-3.5 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-700 text-sm text-black dark:text-white placeholder:text-neutral-400 outline-none focus:border-[#b85d2b]"
                />
                <div
                  id="haru-full-name-error"
                  className="haru-input-error items-center space-x-1.5 text-xs text-red-600 dark:text-red-400 pt-0.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.landing.fullNameError}</span>
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label
                htmlFor="haru-email"
                className="block text-xs font-mono font-bold uppercase text-black dark:text-white"
              >
                {t.landing.emailLabel}
              </label>
              <span
                id="haru-email-hint"
                className="block text-[11px] text-neutral-500 dark:text-neutral-400"
              >
                {t.landing.emailHint}
              </span>
              <input
                id="haru-email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldInvalid.email) syncFieldAria('email', e.currentTarget);
                }}
                onBlur={(e) => syncFieldAria('email', e.currentTarget)}
                aria-invalid={fieldInvalid.email ? 'true' : 'false'}
                aria-describedby={
                  fieldInvalid.email ? 'haru-email-hint haru-email-error' : 'haru-email-hint'
                }
                placeholder={t.landing.emailPlaceholder}
                className="haru-validated-input w-full py-2.5 px-3.5 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-700 text-sm text-black dark:text-white placeholder:text-neutral-400 outline-none focus:border-[#b85d2b]"
              />
              <div
                id="haru-email-error"
                className="haru-input-error items-center space-x-1.5 text-xs text-red-600 dark:text-red-400 pt-0.5"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.landing.emailError}</span>
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="haru-password"
                className="block text-xs font-mono font-bold uppercase text-black dark:text-white"
              >
                {t.landing.passwordLabel}
              </label>
              <span
                id="haru-password-hint"
                className="block text-[11px] text-neutral-500 dark:text-neutral-400"
              >
                {authMode === 'signup'
                  ? t.landing.passwordHintSignUp
                  : t.landing.passwordHintSignIn}
              </span>
              <div className="relative">
                <input
                  id="haru-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                  enterKeyHint="done"
                  minLength={6}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldInvalid.password) syncFieldAria('password', e.currentTarget);
                  }}
                  onBlur={(e) => syncFieldAria('password', e.currentTarget)}
                  aria-invalid={fieldInvalid.password ? 'true' : 'false'}
                  aria-describedby={
                    fieldInvalid.password
                      ? 'haru-password-hint haru-password-error'
                      : 'haru-password-hint'
                  }
                  placeholder={t.landing.passwordPlaceholder}
                  className="haru-validated-input w-full py-2.5 pl-3.5 pr-16 rounded-xl bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-700 text-sm text-black dark:text-white placeholder:text-neutral-400 outline-none focus:border-[#b85d2b]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? t.landing.hidePassword : t.landing.showPassword}
                  className="absolute right-2 top-1/2 -translate-y-1/2 py-1 px-2 rounded-lg text-xs font-mono font-bold text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white flex items-center space-x-1"
                >
                  {showPassword ? (
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{showPassword ? t.landing.hidePassword : t.landing.showPassword}</span>
                </button>
                <div
                  id="haru-password-error"
                  className="haru-input-error items-center space-x-1.5 text-xs text-red-600 dark:text-red-400 pt-1"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.landing.passwordError}</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-5 rounded-2xl bg-[#b85d2b] hover:bg-[#a24f22] disabled:opacity-60 text-white text-sm font-black transition-all active:scale-[0.99] shadow-sm flex items-center justify-center space-x-2"
            >
              <span>
                {authMode === 'signup'
                  ? t.landing.createAccountBtn
                  : t.landing.signInBtn}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          {/* Switch Auth Mode */}
          <div className="pt-3 border-t border-neutral-200/90 dark:border-neutral-800 text-center">
            <button
              type="button"
              onClick={() => {
                setAuthMode((m) => (m === 'signup' ? 'signin' : 'signup'));
                setAuthError(null);
              }}
              className="text-xs sm:text-sm font-bold text-neutral-600 dark:text-neutral-400 hover:text-[#b85d2b] transition-colors"
            >
              {authMode === 'signup' ? t.landing.switchToSignIn : t.landing.switchToSignUp}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
};
