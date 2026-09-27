import React, { useState, useEffect, useMemo } from 'react';
import {
  PanelLeft,
  Sun,
  Moon,
  Feather,
  BookOpen,
  FileText,
} from 'lucide-react';
import type { Folder, Note, ViewFilter } from './types/notes';
import type { CaptureItem, SystemConfig } from './types/diary';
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
import { Sidebar } from './components/Sidebar';
import { NotesList } from './components/NotesList';
import { Editor } from './components/Editor';
import { DiaryModule } from './components/diary/DiaryModule';
import { QuickCaptureModal } from './components/diary/QuickCaptureModal';

export const App: React.FC = () => {
  // Suite Module Switcher ('notes' vs 'diary')
  const [activeModule, setActiveModule] = useState<'notes' | 'diary'>(() => {
    const saved = localStorage.getItem('haruos_active_module');
    return (saved === 'notes' || saved === 'diary') ? saved : 'diary';
  });

  useEffect(() => {
    localStorage.setItem('haruos_active_module', activeModule);
  }, [activeModule]);

  // Quick Capture Modal State (Universal everywhere in HaruOs)
  const [isCaptureModalOpen, setIsCaptureModalOpen] = useState(false);
  const [systemConfig] = useState<SystemConfig>(loadSystemConfig);
  const [captures, setCaptures] = useState<CaptureItem[]>(loadCaptures);

  // Notes Module State
  const [folders, setFolders] = useState<Folder[]>(loadStoredFolders);
  const [notes, setNotes] = useState<Note[]>(loadStoredNotes);
  const [currentFilter, setCurrentFilter] = useState<ViewFilter>({ type: 'all' });
  const [activeNoteId, setActiveNoteId] = useState<string | null>(() => {
    const initialNotes = loadStoredNotes();
    return initialNotes.length > 0 ? initialNotes[0].id : null;
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Dark mode state (persisted in localStorage)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('haruos_dark_mode');
    if (saved !== null) {
      return saved === 'true';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Apply dark mode class to <html> element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('haruos_dark_mode', String(isDarkMode));
  }, [isDarkMode]);

  // Sync Notes to localStorage
  useEffect(() => {
    saveStoredFolders(folders);
  }, [folders]);

  useEffect(() => {
    saveStoredNotes(notes);
  }, [notes]);

  // Sync Captures to storage
  useEffect(() => {
    saveCaptures(captures);
  }, [captures]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + Shift + C: Quick Capture
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        setIsCaptureModalOpen(true);
      }
      // Cmd/Ctrl + N: New Note (if in notes)
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'n' && activeModule === 'notes') {
        e.preventDefault();
        handleCreateNote();
      }
      // Cmd/Ctrl + Alt + S: Toggle Sidebar
      if ((e.metaKey || e.ctrlKey) && e.altKey && e.key.toLowerCase() === 's' && activeModule === 'notes') {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  // Handle New Capture from anywhere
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
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-white dark:bg-[#151517] text-[#1c1c1e] dark:text-[#f2f2f7] antialiased select-none font-sans">
      {/* GLOBAL HARUOS SUITE HEADER BAR - Scaled for MacBook Pro & Responsive for Mobile */}
      <header className="h-16 px-4 sm:px-8 bg-[#f7f7fa] dark:bg-[#18181b] border-b border-[#e3e3e8] dark:border-[#2e2e32] flex items-center justify-between shrink-0 select-none z-30">
        {/* Left: Suite Logo & Module Switcher */}
        <div className="flex items-center space-x-3 sm:space-x-6">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center text-white font-bold text-sm shadow-sm">
              🍎
            </div>
            <span className="font-bold text-base tracking-tight text-neutral-900 dark:text-neutral-100 hidden sm:inline">
              HaruOs
            </span>
          </div>

          {/* Module Switcher Tabs (Larger & More Readable) */}
          <div className="flex items-center p-1 rounded-2xl bg-neutral-200/70 dark:bg-neutral-800/80 border border-neutral-300/40 dark:border-neutral-700/60 shadow-xs">
            <button
              onClick={() => setActiveModule('diary')}
              className={`py-1.5 px-3.5 sm:px-4.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all ${
                activeModule === 'diary'
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4 text-amber-500" />
              <span>Diary & Telemetry</span>
            </button>

            <button
              onClick={() => setActiveModule('notes')}
              className={`py-1.5 px-3.5 sm:px-4.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all ${
                activeModule === 'notes'
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4 text-amber-500" />
              <span>Notes</span>
            </button>
          </div>
        </div>

        {/* Right: Universal Quick Capture & Theme Toggle */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Universal Capture Button */}
          <button
            onClick={() => setIsCaptureModalOpen(true)}
            title="Quick Capture (Cmd+Shift+C)"
            className="py-2 px-3.5 sm:px-4.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 text-xs sm:text-sm font-bold flex items-center space-x-2 border border-amber-500/30 transition-all active:scale-95 shadow-xs"
          >
            <Feather className="w-4 h-4" />
            <span>+ Capture</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 sm:p-2.5 rounded-xl text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition-colors"
          >
            {isDarkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* SUITE CONTENT AREA */}
      <div className="flex-1 flex overflow-hidden">
        {/* MODULE 1: DIARY & TELEMETRY */}
        {activeModule === 'diary' && (
          <DiaryModule onOpenQuickCapture={() => setIsCaptureModalOpen(true)} />
        )}

        {/* MODULE 2: NOTES APP (Apple Notes + Notion Hybrid) */}
        {activeModule === 'notes' && (
          <div className="flex-1 flex h-full overflow-hidden">
            {/* Sidebar */}
            {isSidebarOpen && (
              <Sidebar
                folders={folders}
                notes={notes}
                currentFilter={currentFilter}
                isDarkMode={isDarkMode}
                onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
                onSelectFilter={setCurrentFilter}
                onCreateFolder={handleCreateFolder}
                onRenameFolder={handleRenameFolder}
                onDeleteFolder={handleDeleteFolder}
                onDataImported={handleDataImported}
                onCloseSidebar={() => setIsSidebarOpen(false)}
              />
            )}

            {/* Reopen Sidebar Button */}
            {!isSidebarOpen && (
              <div className="h-full border-r border-[#e3e3e8] dark:border-[#2e2e32] px-2 py-3 bg-[#f4f4f7] dark:bg-[#1c1c1e] flex flex-col items-center shrink-0">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  title="Expand Sidebar"
                  className="p-2 rounded-xl hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 transition-colors"
                >
                  <PanelLeft className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Notes List */}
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

            {/* Editor Canvas */}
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
      />
    </div>
  );
};

export default App;
