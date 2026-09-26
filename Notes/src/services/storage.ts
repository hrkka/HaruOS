import type { Folder, Note } from '../types/notes';

const FOLDERS_KEY = 'haruos_notes_folders_v1';
const NOTES_KEY = 'haruos_notes_items_v1';

export const DEFAULT_FOLDERS: Folder[] = [
  {
    id: 'f-quick',
    name: 'Quick Notes',
    parentId: null,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
  },
  {
    id: 'f-personal',
    name: 'Personal',
    parentId: null,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
  },
  {
    id: 'f-journal',
    name: 'Daily Journal',
    parentId: 'f-personal',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
  },
  {
    id: 'f-ideas',
    name: 'Life & Ideas',
    parentId: 'f-personal',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
  },
  {
    id: 'f-projects',
    name: 'Projects',
    parentId: null,
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
  },
  {
    id: 'f-haruos',
    name: 'HaruOs',
    parentId: 'f-projects',
    createdAt: Date.now() - 1000 * 60 * 60 * 12,
  },
  {
    id: 'f-notesapp',
    name: 'Phase 1: Notes App',
    parentId: 'f-haruos',
    createdAt: Date.now() - 1000 * 60 * 60 * 6,
  },
];

export const DEFAULT_NOTES: Note[] = [
  {
    id: 'n-welcome',
    folderId: 'f-notesapp',
    title: 'Welcome to Haru Notes! 🍎',
    isPinned: true,
    createdAt: Date.now() - 1000 * 60 * 30,
    updatedAt: Date.now() - 1000 * 60 * 10,
    content: `This is the starting point of your personal HaruOs ecosystem!

We started with a clean, fast Apple Notes foundation:
- 📁 Folders & Nested Subfolders (create folders inside folders infinitely)
- 📌 Pin important notes to the top
- ⚡ Instant writing, auto-saving locally
- 🔍 Fast real-time search across all titles and content
- 📱 Responsive layout that adapts to Mac, iPad, and iPhone screen sizes

### Interactive Checklist:
- [x] Test Haru Notes for the first time
- [ ] Create your first custom folder
- [ ] Add a subfolder inside it
- [ ] Try pinning a note
- [ ] Start writing down your daily ideas!

Next up: We will evolve this into Notion-style blocks, slash commands (/), callouts, and databases!`,
  },
  {
    id: 'n-ideas',
    folderId: 'f-ideas',
    title: 'HaruOs Ecosystem Ideas',
    isPinned: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
    updatedAt: Date.now() - 1000 * 60 * 45,
    content: `Apps to build for HaruOs:
1. Notes App (Apple Notes + Notion hybrid) - [In progress]
2. Tasks & Todo Manager (Things 3 / Linear style)
3. Habit & Routine Tracker
4. Daily Planner & Calendar integration

Key philosophy:
- Fast, local-first, zero latency
- Data stays completely under personal control
- Minimal, clean, tactile design`,
  },
  {
    id: 'n-quick-scratch',
    folderId: 'f-quick',
    title: 'Quick Scratchpad',
    isPinned: false,
    createdAt: Date.now() - 1000 * 60 * 15,
    updatedAt: Date.now() - 1000 * 60 * 15,
    content: `Jot down thoughts here quickly whenever inspiration strikes!`,
  }
];

export const loadStoredFolders = (): Folder[] => {
  try {
    const raw = localStorage.getItem(FOLDERS_KEY);
    if (!raw) {
      saveStoredFolders(DEFAULT_FOLDERS);
      return DEFAULT_FOLDERS;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load folders from localStorage', e);
    return DEFAULT_FOLDERS;
  }
};

export const saveStoredFolders = (folders: Folder[]): void => {
  try {
    localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
  } catch (e) {
    console.error('Failed to save folders to localStorage', e);
  }
};

export const loadStoredNotes = (): Note[] => {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (!raw) {
      saveStoredNotes(DEFAULT_NOTES);
      return DEFAULT_NOTES;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load notes from localStorage', e);
    return DEFAULT_NOTES;
  }
};

export const saveStoredNotes = (notes: Note[]): void => {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch (e) {
    console.error('Failed to save notes to localStorage', e);
  }
};

export const exportAllData = (folders: Folder[], notes: Note[]): string => {
  return JSON.stringify({
    version: 1,
    exportedAt: new Date().toISOString(),
    folders,
    notes,
  }, null, 2);
};

export const importAllData = (jsonStr: string): { folders: Folder[]; notes: Note[] } | null => {
  try {
    const data = JSON.parse(jsonStr);
    if (Array.isArray(data.folders) && Array.isArray(data.notes)) {
      saveStoredFolders(data.folders);
      saveStoredNotes(data.notes);
      return { folders: data.folders, notes: data.notes };
    }
    return null;
  } catch (e) {
    console.error('Failed to import data', e);
    return null;
  }
};
