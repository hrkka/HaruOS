import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  PanelLeft,
  Sun,
  Moon,
  Feather,
  BookOpen,
  FileText,
  Zap,
  ClipboardCheck,
} from 'lucide-react';
import type { Folder, Note, ViewFilter } from './types/notes';
import type { CaptureItem, SystemConfig } from './types/diary';
import type {
  HaruModule,
  LanguageCode,
  LocalAccount,
  UserPreferences,
} from './types/account';
import {
  loadStoredFolders,
  saveStoredFolders,
  loadStoredNotes,
  saveStoredNotes,
} from './services/storage';
import {
  loadSystemConfig,
  loadCaptures,
  saveCaptures,
} from './services/diaryStorage';
import {
  applyPreferencesToSuite,
  createLocalAccount,
  detectInitialLanguage,
  getAvatarInitials,
  loadActiveAccountId,
  loadLocalAccounts,
  saveActiveAccountId,
  saveGuestLanguage,
  updateLocalAccount,
} from './services/accountStorage';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { Sidebar } from './components/Sidebar';
import { NotesList } from './components/NotesList';
import { Editor } from './components/Editor';
import { DiaryModule } from './components/diary/DiaryModule';
import { QuickCaptureModal } from './components/diary/QuickCaptureModal';
import { StateModule } from './components/state/StateModule';
import { ReviewModule } from './components/review/ReviewModule';
import { usePomodoro } from './hooks/usePomodoro';
import { PomodoroHeaderControl } from './components/pomodoro/PomodoroHeaderControl';
import { PomodoroFloatingWidget } from './components/pomodoro/PomodoroFloatingWidget';
import { PomodoroCompletionToast } from './components/pomodoro/PomodoroCompletionToast';
import { LandingPage } from './components/onboarding/LandingPage';
import { OnboardingWizard } from './components/onboarding/OnboardingWizard';
import { AccountPreferencesModal } from './components/onboarding/AccountPreferencesModal';

export const App: React.FC = () => {
  // Local Accounts & Session State
  const [accounts, setAccounts] = useState<LocalAccount[]>(loadLocalAccounts);
  const [activeAccountId, setActiveAccountId] = useState<string | null>(loadActiveAccountId);
  const [guestLanguage, setGuestLanguage] = useState<LanguageCode>(detectInitialLanguage);
  const [isReRunningWizard, setIsReRunningWizard] = useState(false);

  // Dark mode state (persisted in localStorage, synced with active account preferences)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('haruos_dark_mode');
    if (saved !== null) {
      return saved === 'true';
    }
    return false;
  });

  const activeAccount = useMemo(
    () => accounts.find((a) => a.id === activeAccountId) || null,
    [accounts, activeAccountId]
  );

  // Apply dark mode class to <html> element and sync native macOS titlebar if running in HaruOs.app
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('haruos_dark_mode', String(isDarkMode));
    window.__HARUOS_NATIVE__?.setTheme?.(isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const effectiveLanguage: LanguageCode = activeAccount
    ? activeAccount.preferences.language
    : guestLanguage;
  const effectiveMeasurement = activeAccount
    ? activeAccount.preferences.measurementSystem
    : 'metric';
  const effectiveTimeFormat = activeAccount
    ? activeAccount.preferences.timeFormat
    : '24h';

  const handleChangeLanguage = useCallback(
    (lang: LanguageCode) => {
      setGuestLanguage(lang);
      saveGuestLanguage(lang);
      if (activeAccount) {
        const updated: LocalAccount = {
          ...activeAccount,
          preferences: { ...activeAccount.preferences, language: lang },
        };
        setAccounts(updateLocalAccount(updated));
      }
    },
    [activeAccount]
  );

  const handleToggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => {
      const next = !prev;
      if (activeAccount) {
        const updated: LocalAccount = {
          ...activeAccount,
          preferences: {
            ...activeAccount.preferences,
            theme: next ? 'dark' : 'light',
          },
        };
        setAccounts(updateLocalAccount(updated));
      }
      return next;
    });
  }, [activeAccount]);

  const handleAuthenticated = (account: LocalAccount) => {
    setAccounts(loadLocalAccounts());
    setActiveAccountId(account.id);
    saveActiveAccountId(account.id);
    setIsDarkMode(account.preferences.theme === 'dark');
    setIsReRunningWizard(false);
    if (account.onboardingCompleted) {
      applyPreferencesToSuite(account.preferences);
    }
  };

  const handleQuickStartDemo = async () => {
    const existing = loadLocalAccounts();
    const demoEmail = 'local@haruos.app';
    const found = existing.find((a) => a.email === demoEmail);
    if (found) {
      const updated: LocalAccount = {
        ...found,
        onboardingCompleted: true,
        preferences: { ...found.preferences, language: guestLanguage },
      };
      setAccounts(updateLocalAccount(updated));
      setActiveAccountId(updated.id);
      saveActiveAccountId(updated.id);
      applyPreferencesToSuite(updated.preferences);
      setIsDarkMode(updated.preferences.theme === 'dark');
      return;
    }

    const res = await createLocalAccount({
      name: 'Haru Explorer',
      email: demoEmail,
      password: 'haruos-local-demo',
      language: guestLanguage,
      onboardingCompleted: true,
    });
    if (res.ok) {
      applyPreferencesToSuite(res.account.preferences);
      setAccounts(loadLocalAccounts());
      setActiveAccountId(res.account.id);
      setIsDarkMode(res.account.preferences.theme === 'dark');
    }
  };

  const handleLivePreviewPreferences = (prefs: UserPreferences) => {
    setGuestLanguage(prefs.language);
    setIsDarkMode(prefs.theme === 'dark');
    if (activeAccount) {
      const updated: LocalAccount = { ...activeAccount, preferences: prefs };
      setAccounts(updateLocalAccount(updated));
    }
  };

  const handleCompleteOnboarding = (finalPrefs: UserPreferences) => {
    if (!activeAccount) return;
    const updated: LocalAccount = {
      ...activeAccount,
      onboardingCompleted: true,
      preferences: finalPrefs,
    };
    setAccounts(updateLocalAccount(updated));
    applyPreferencesToSuite(finalPrefs);
    localStorage.setItem('haruos_active_module', finalPrefs.defaultModule);
    setIsDarkMode(finalPrefs.theme === 'dark');
    setIsReRunningWizard(false);
  };

  const handleSignOut = () => {
    saveActiveAccountId(null);
    setActiveAccountId(null);
    setIsReRunningWizard(false);
  };

  const handleSwitchAccount = (accountId: string) => {
    const target = accounts.find((a) => a.id === accountId);
    if (!target) return;
    saveActiveAccountId(target.id);
    setActiveAccountId(target.id);
    setIsDarkMode(target.preferences.theme === 'dark');
    applyPreferencesToSuite(target.preferences);
  };

  const handleUpdateAccountPreferences = (prefs: UserPreferences) => {
    if (!activeAccount) return;
    const updated: LocalAccount = { ...activeAccount, preferences: prefs };
    setAccounts(updateLocalAccount(updated));
    applyPreferencesToSuite(prefs);
    setIsDarkMode(prefs.theme === 'dark');
  };

  return (
    <I18nProvider
      language={effectiveLanguage}
      measurementSystem={effectiveMeasurement}
      timeFormat={effectiveTimeFormat}
      onChangeLanguage={handleChangeLanguage}
    >
      {!activeAccount ? (
        <LandingPage
          existingAccounts={accounts}
          isDarkMode={isDarkMode}
          onToggleDarkMode={handleToggleDarkMode}
          onAuthenticated={handleAuthenticated}
          onQuickStartDemo={handleQuickStartDemo}
        />
      ) : !activeAccount.onboardingCompleted || isReRunningWizard ? (
        <OnboardingWizard
          account={activeAccount}
          onLivePreviewPreferences={handleLivePreviewPreferences}
          onComplete={handleCompleteOnboarding}
        />
      ) : (
        <HaruWorkspace
          account={activeAccount}
          allAccounts={accounts}
          isDarkMode={isDarkMode}
          onToggleDarkMode={handleToggleDarkMode}
          onUpdatePreferences={handleUpdateAccountPreferences}
          onRerunWizard={() => setIsReRunningWizard(true)}
          onSwitchAccount={handleSwitchAccount}
          onSignOut={handleSignOut}
        />
      )}
    </I18nProvider>
  );
};

interface HaruWorkspaceProps {
  account: LocalAccount;
  allAccounts: LocalAccount[];
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onUpdatePreferences: (prefs: UserPreferences) => void;
  onRerunWizard: () => void;
  onSwitchAccount: (accountId: string) => void;
  onSignOut: () => void;
}

const HaruWorkspace: React.FC<HaruWorkspaceProps> = ({
  account,
  allAccounts,
  isDarkMode,
  onToggleDarkMode,
  onUpdatePreferences,
  onRerunWizard,
  onSwitchAccount,
  onSignOut,
}) => {
  const { t, tr, languageMeta } = useI18n();

  // Suite Module Switcher ('state' vs 'diary' vs 'review' vs 'notes')
  const [activeModule, setActiveModule] = useState<HaruModule>(() => {
    const saved = localStorage.getItem('haruos_active_module');
    if (saved === 'notes' || saved === 'diary' || saved === 'state' || saved === 'review') {
      return saved;
    }
    return account.preferences.defaultModule || 'state';
  });

  useEffect(() => {
    localStorage.setItem('haruos_active_module', activeModule);
  }, [activeModule]);

  // Quick Capture & Account Preferences Modals
  const [isCaptureModalOpen, setIsCaptureModalOpen] = useState(false);
  const [isPrefsModalOpen, setIsPrefsModalOpen] = useState(false);
  const [systemConfig, setSystemConfig] = useState<SystemConfig>(loadSystemConfig);
  const [captures, setCaptures] = useState<CaptureItem[]>(loadCaptures);

  // Global Cross-Page Local Pomodoro Timer
  const pomodoro = usePomodoro(systemConfig.areas);
  const [pomodoroToggleSignal, setPomodoroToggleSignal] = useState(0);

  // Sync updated account preferences into live SystemConfig & Pomodoro settings
  const handlePreferencesUpdated = (prefs: UserPreferences) => {
    onUpdatePreferences(prefs);
    setSystemConfig(loadSystemConfig());
    pomodoro.updateSettings({
      focusMinutes: prefs.pomodoroFocusMinutes,
      shortBreakMinutes: prefs.pomodoroShortBreakMinutes,
      longBreakMinutes: prefs.pomodoroLongBreakMinutes,
    });
  };

  // Notes Module State
  const [folders, setFolders] = useState<Folder[]>(loadStoredFolders);
  const [notes, setNotes] = useState<Note[]>(loadStoredNotes);
  const [currentFilter, setCurrentFilter] = useState<ViewFilter>({ type: 'all' });
  const [activeNoteId, setActiveNoteId] = useState<string | null>(() => {
    const initialNotes = loadStoredNotes();
    return initialNotes.length > 0 ? initialNotes[0].id : null;
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    saveStoredFolders(folders);
  }, [folders]);

  useEffect(() => {
    saveStoredNotes(notes);
  }, [notes]);

  useEffect(() => {
    saveCaptures(captures);
  }, [captures]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        setIsCaptureModalOpen(true);
      }
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setPomodoroToggleSignal((n) => n + 1);
      }
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'n' && activeModule === 'notes') {
        e.preventDefault();
        handleCreateNote();
      }
      if ((e.metaKey || e.ctrlKey) && e.altKey && e.key.toLowerCase() === 's' && activeModule === 'notes') {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleSaveCapture = (item: Omit<CaptureItem, 'id' | 'createdAt' | 'processed'>) => {
    const newItem: CaptureItem = {
      ...item,
      id: `cap-${Date.now()}`,
      createdAt: Date.now(),
      processed: false,
    };
    setCaptures([newItem, ...captures]);
  };

  // Notes Action Handlers
  const handleCreateFolder = (parentId: string | null, name: string) => {
    const newFolder: Folder = {
      id: `f-${Date.now()}`,
      name: name.trim() || 'New Folder',
      parentId,
      createdAt: Date.now(),
    };
    const updated = [...folders, newFolder];
    setFolders(updated);
    setCurrentFilter({ type: 'folder', folderId: newFolder.id });
  };

  const handleRenameFolder = (folderId: string, newName: string) => {
    const updated = folders.map((f) => (f.id === folderId ? { ...f, name: newName } : f));
    setFolders(updated);
  };

  const handleDeleteFolder = (folderId: string) => {
    const collectIds = (id: string): string[] => {
      const children = folders.filter((f) => f.parentId === id);
      return [id, ...children.flatMap((c) => collectIds(c.id))];
    };
    const idsToDelete = new Set(collectIds(folderId));

    const remainingFolders = folders.filter((f) => !idsToDelete.has(f.id));
    const fallbackFolderId = remainingFolders[0]?.id || 'f-quick';

    const updatedNotes = notes.map((n) =>
      idsToDelete.has(n.folderId) ? { ...n, folderId: fallbackFolderId } : n
    );

    setFolders(remainingFolders);
    setNotes(updatedNotes);

    if (currentFilter.type === 'folder' && idsToDelete.has(currentFilter.folderId)) {
      setCurrentFilter({ type: 'all' });
    }
  };

  const handleCreateNote = () => {
    let targetFolderId = 'f-quick';
    if (currentFilter.type === 'folder') {
      targetFolderId = currentFilter.folderId;
    } else if (folders.length > 0) {
      targetFolderId = folders[0].id;
    }

    const newNote: Note = {
      id: `n-${Date.now()}`,
      folderId: targetFolderId,
      title: '',
      content: '',
      isPinned: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
  };

  const handleUpdateNote = (updated: Partial<Note> & { id: string }) => {
    setNotes((prevNotes) =>
      prevNotes.map((n) => (n.id === updated.id ? { ...n, ...updated } : n))
    );
  };

  const handleTogglePin = (noteId: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, isPinned: !n.isPinned, updatedAt: Date.now() } : n))
    );
  };

  const handleDeleteNote = (noteId: string) => {
    const remaining = notes.filter((n) => n.id !== noteId);
    setNotes(remaining);
    if (activeNoteId === noteId) {
      setActiveNoteId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  const handleMoveFolder = (noteId: string, targetFolderId: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, folderId: targetFolderId, updatedAt: Date.now() } : n))
    );
  };

  const handleDataImported = (data: { folders: Folder[]; notes: Note[] }) => {
    setFolders(data.folders);
    setNotes(data.notes);
    if (data.notes.length > 0) {
      setActiveNoteId(data.notes[0].id);
    }
  };

  const activeNote = useMemo(() => {
    return notes.find((n) => n.id === activeNoteId) || null;
  }, [notes, activeNoteId]);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-white dark:bg-[#000000] text-black dark:text-white antialiased select-none font-sans">
      {/* GLOBAL HARUOS SUITE HEADER BAR - Industrial Hardware Theme */}
      <header className="h-16 px-3 sm:px-6 lg:px-8 bg-white dark:bg-[#121214] border-b border-neutral-200/90 dark:border-neutral-800 flex items-center justify-between gap-2 sm:gap-3 shrink-0 select-none z-30">
        {/* Left: Suite Logo & Module Switcher */}
        <div className="flex items-center space-x-2 sm:space-x-4 min-w-0">
          <div className="flex items-center space-x-2 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-[#b85d2b] flex items-center justify-center text-white font-black text-sm shadow-xs font-mono">
              H
            </div>
            <span className="font-black text-base tracking-tight text-black dark:text-white hidden xl:inline font-mono">
              {t.common.appName}
            </span>
          </div>

          {/* Module Switcher Tabs - Tactile Capsule Pill */}
          <nav
            aria-label={tr('Primary modules')}
            className="flex items-center p-1 rounded-full bg-[#f4f4f6] dark:bg-[#1c1c1e] border border-neutral-300 dark:border-neutral-800 shadow-inner overflow-x-auto scrollbar-none min-w-0"
          >
            <button
              type="button"
              onClick={() => setActiveModule('state')}
              className={`py-1.5 px-2.5 sm:px-3.5 lg:px-4 rounded-full text-xs sm:text-sm font-black flex items-center space-x-1.5 sm:space-x-2 transition-all shrink-0 ${
                activeModule === 'state'
                  ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
              }`}
            >
              <Zap className={`w-4 h-4 ${activeModule === 'state' ? 'text-black dark:text-white' : 'text-[#b85d2b]'}`} aria-hidden="true" />
              <span>{t.nav.state}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveModule('diary')}
              className={`py-1.5 px-2.5 sm:px-3.5 lg:px-4 rounded-full text-xs sm:text-sm font-black flex items-center space-x-1.5 sm:space-x-2 transition-all shrink-0 ${
                activeModule === 'diary'
                  ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
              }`}
            >
              <BookOpen className={`w-4 h-4 ${activeModule === 'diary' ? 'text-black dark:text-white' : 'text-[#b85d2b]'}`} aria-hidden="true" />
              <span className="lg:hidden">{t.nav.diary}</span>
              <span className="hidden lg:inline">{t.nav.diaryFull}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveModule('review')}
              className={`py-1.5 px-2.5 sm:px-3.5 lg:px-4 rounded-full text-xs sm:text-sm font-black flex items-center space-x-1.5 sm:space-x-2 transition-all shrink-0 ${
                activeModule === 'review'
                  ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
              }`}
            >
              <ClipboardCheck className={`w-4 h-4 ${activeModule === 'review' ? 'text-black dark:text-white' : 'text-[#b85d2b]'}`} aria-hidden="true" />
              <span>{t.nav.review}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveModule('notes')}
              className={`py-1.5 px-2.5 sm:px-3.5 lg:px-4 rounded-full text-xs sm:text-sm font-black flex items-center space-x-1.5 sm:space-x-2 transition-all shrink-0 ${
                activeModule === 'notes'
                  ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
              }`}
            >
              <FileText className={`w-4 h-4 ${activeModule === 'notes' ? 'text-black dark:text-white' : 'text-[#b85d2b]'}`} aria-hidden="true" />
              <span>{t.nav.notes}</span>
            </button>
          </nav>
        </div>

        {/* Right: Cross-Page Pomodoro, Quick Capture, Theme & Account Preferences */}
        <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
          {/* Universal Cross-Page Local Pomodoro */}
          <PomodoroHeaderControl
            pomodoro={pomodoro}
            areas={systemConfig.areas}
            externalToggleSignal={pomodoroToggleSignal}
          />

          {/* Universal Capture Button */}
          <button
            type="button"
            onClick={() => setIsCaptureModalOpen(true)}
            aria-label={t.nav.capture}
            title={`${t.nav.capture} (Cmd+Shift+C)`}
            className="py-2 px-2.5 sm:px-3.5 rounded-full bg-[#b85d2b] hover:bg-[#a24f22] text-white text-xs sm:text-sm font-black flex items-center space-x-1.5 transition-all active:scale-95 shadow-xs"
          >
            <Feather className="w-4 h-4" aria-hidden="true" />
            <span className="hidden md:inline">{t.nav.capture}</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={isDarkMode ? t.common.switchToLight : t.common.switchToDark}
            title={isDarkMode ? t.common.switchToLight : t.common.switchToDark}
            className="p-2 rounded-full text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition-colors"
          >
            {isDarkMode ? (
              <Sun className="w-5 h-5 text-[#b85d2b]" aria-hidden="true" />
            ) : (
              <Moon className="w-5 h-5" aria-hidden="true" />
            )}
          </button>

          {/* Account & Preferences Button */}
          <button
            type="button"
            onClick={() => setIsPrefsModalOpen(true)}
            aria-label={t.nav.accountSettings}
            title={`${account.name} • ${t.nav.accountSettings}`}
            className="flex items-center space-x-1.5 pl-1 pr-2 sm:pr-2.5 py-1 rounded-full bg-[#f4f4f6] dark:bg-[#1c1c1e] border border-neutral-300 dark:border-neutral-800 hover:border-[#b85d2b] transition-colors"
          >
            <span className="w-7 h-7 rounded-full bg-black dark:bg-white text-white dark:text-black font-mono font-black text-[11px] flex items-center justify-center shrink-0">
              {getAvatarInitials(account.name)}
            </span>
            <span className="text-[11px] font-mono font-black text-neutral-700 dark:text-neutral-300 hidden sm:inline">
              {languageMeta.shortCode}
            </span>
          </button>
        </div>
      </header>

      {/* SUITE CONTENT AREA */}
      <div className="flex-1 flex overflow-hidden">
        {activeModule === 'state' && (
          <StateModule
            systemConfig={systemConfig}
            onOpenGlobalCapture={() => setIsCaptureModalOpen(true)}
          />
        )}

        {activeModule === 'diary' && (
          <DiaryModule onOpenQuickCapture={() => setIsCaptureModalOpen(true)} />
        )}

        {activeModule === 'review' && <ReviewModule />}

        {activeModule === 'notes' && (
          <div className="flex-1 flex h-full overflow-hidden">
            {isSidebarOpen && (
              <Sidebar
                folders={folders}
                notes={notes}
                currentFilter={currentFilter}
                isDarkMode={isDarkMode}
                onToggleDarkMode={onToggleDarkMode}
                onSelectFilter={setCurrentFilter}
                onCreateFolder={handleCreateFolder}
                onRenameFolder={handleRenameFolder}
                onDeleteFolder={handleDeleteFolder}
                onDataImported={handleDataImported}
                onCloseSidebar={() => setIsSidebarOpen(false)}
              />
            )}

            {!isSidebarOpen && (
              <div className="h-full border-r border-[#e3e3e8] dark:border-[#2e2e32] px-2 py-3 bg-[#f4f4f7] dark:bg-[#1c1c1e] flex flex-col items-center shrink-0">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  title={tr('Expand Sidebar')}
                  className="p-2 rounded-xl hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 transition-colors"
                >
                  <PanelLeft className="w-5 h-5" />
                </button>
              </div>
            )}

            <NotesList
              notes={notes}
              folders={folders}
              activeNoteId={activeNoteId}
              currentFilter={currentFilter}
              onSelectNote={setActiveNoteId}
              onCreateNote={handleCreateNote}
              onTogglePin={handleTogglePin}
              onDeleteNote={handleDeleteNote}
            />

            <Editor
              note={activeNote}
              folders={folders}
              onUpdateNote={handleUpdateNote}
              onTogglePin={handleTogglePin}
              onDeleteNote={handleDeleteNote}
              onMoveFolder={handleMoveFolder}
            />
          </div>
        )}
      </div>

      {/* UNIVERSAL QUICK CAPTURE MODAL */}
      <QuickCaptureModal
        isOpen={isCaptureModalOpen}
        onClose={() => setIsCaptureModalOpen(false)}
        onSaveCapture={handleSaveCapture}
        areas={systemConfig.areas}
        onCreateNote={(title, content) => {
          const newNote: Note = {
            id: `note-${Date.now()}`,
            folderId: 'notes',
            title,
            content,
            isPinned: false,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          };
          setNotes((prev) => [newNote, ...prev]);
          setActiveNoteId(newNote.id);
          setActiveModule('notes');
        }}
      />

      {/* NATIVE ACCOUNT & PREFERENCES DIALOG */}
      <AccountPreferencesModal
        isOpen={isPrefsModalOpen}
        account={account}
        allAccounts={allAccounts}
        onClose={() => setIsPrefsModalOpen(false)}
        onUpdatePreferences={handlePreferencesUpdated}
        onRerunWizard={onRerunWizard}
        onSwitchAccount={onSwitchAccount}
        onSignOut={onSignOut}
      />

      {/* OPTIONAL PINNED FLOATING MINI-TIMER (PERSISTS ACROSS ALL PAGES) */}
      <PomodoroFloatingWidget
        pomodoro={pomodoro}
        onExpandPanel={() => setPomodoroToggleSignal((n) => n + 1)}
      />

      {/* PERSISTENT TOP-LAYER COMPLETION NOTIFICATION TOAST */}
      <PomodoroCompletionToast
        event={isCaptureModalOpen || isPrefsModalOpen ? null : pomodoro.completionEvent}
        onStartNext={pomodoro.start}
        onDismiss={pomodoro.dismissCompletionEvent}
      />
    </div>
  );
};

export default App;
