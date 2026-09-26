import React, { useState, useEffect, useMemo } from 'react';
import { PanelLeft } from 'lucide-react';
import type { Folder, Note, ViewFilter } from './types/notes';
import {
  loadStoredFolders,
  saveStoredFolders,
  loadStoredNotes,
  saveStoredNotes,
} from './services/storage';
import { Sidebar } from './components/Sidebar';
import { NotesList } from './components/NotesList';
import { Editor } from './components/Editor';

export const App: React.FC = () => {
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

  // Sync to localStorage whenever folders change
  useEffect(() => {
    saveStoredFolders(folders);
  }, [folders]);

  // Sync to localStorage whenever notes change
  useEffect(() => {
    saveStoredNotes(notes);
  }, [notes]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + N: New Note
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleCreateNote();
      }
      // Cmd/Ctrl + Alt + S: Toggle Sidebar
      if ((e.metaKey || e.ctrlKey) && e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  // Create Folder (handles both root and nested subfolders)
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

  // Rename Folder
  const handleRenameFolder = (folderId: string, newName: string) => {
    const updated = folders.map((f) => (f.id === folderId ? { ...f, name: newName } : f));
    setFolders(updated);
  };

  // Delete Folder (moves orphaned notes to first existing folder)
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

  // Create Note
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

  // Update Note
  const handleUpdateNote = (updated: Partial<Note> & { id: string }) => {
    setNotes((prevNotes) =>
      prevNotes.map((n) => (n.id === updated.id ? { ...n, ...updated } : n))
    );
  };

  // Toggle Note Pin
  const handleTogglePin = (noteId: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, isPinned: !n.isPinned, updatedAt: Date.now() } : n))
    );
  };

  // Delete Note
  const handleDeleteNote = (noteId: string) => {
    const remaining = notes.filter((n) => n.id !== noteId);
    setNotes(remaining);
    if (activeNoteId === noteId) {
      setActiveNoteId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  // Move Note to Folder
  const handleMoveFolder = (noteId: string, targetFolderId: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, folderId: targetFolderId, updatedAt: Date.now() } : n))
    );
  };

  // Handle Full Data Import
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
    <div className="flex h-screen w-screen overflow-hidden bg-white dark:bg-[#151517] text-[#1c1c1e] dark:text-[#f2f2f7] antialiased select-none font-sans">
      {/* Sidebar (Folders & Hierarchy) */}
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

      {/* Button to reopen sidebar when collapsed */}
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

      {/* Notes List (Feed) */}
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
  );
};

export default App;
