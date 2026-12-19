import React, { useState } from 'react';
import {
  FileText,
  Pin,
  FolderPlus,
  PanelLeftClose,
  Download,
  Upload,
  Sun,
  Moon,
} from 'lucide-react';
import type { Folder, Note, ViewFilter } from '../types/notes';
import { FolderTree } from './FolderTree';
import { exportAllData, importAllData } from '../services/storage';
import { useI18n } from '../i18n/I18nContext';

interface SidebarProps {
  folders: Folder[];
  notes: Note[];
  currentFilter: ViewFilter;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onSelectFilter: (filter: ViewFilter) => void;
  onCreateFolder: (parentId: string | null, name: string) => void;
  onRenameFolder: (folderId: string, newName: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onDataImported: (data: { folders: Folder[]; notes: Note[] }) => void;
  onCloseSidebar?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  folders,
  notes,
  currentFilter,
  isDarkMode,
  onToggleDarkMode,
  onSelectFilter,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onDataImported,
  onCloseSidebar,
}) => {
  const { t, tr } = useI18n();
  const [isCreatingRoot, setIsCreatingRoot] = useState(false);
  const [rootFolderName, setRootFolderName] = useState('');

  // Calculate note counts
  const totalNotes = notes.length;
  const pinnedNotesCount = notes.filter((n) => n.isPinned).length;

  const getFolderNoteCount = (folderId: string): number => {
    const collectSubfolderIds = (id: string): string[] => {
      const children = folders.filter((f) => f.parentId === id);
      return [id, ...children.flatMap((c) => collectSubfolderIds(c.id))];
    };
    const allRelevantIds = new Set(collectSubfolderIds(folderId));
    return notes.filter((n) => allRelevantIds.has(n.folderId)).length;
  };

  const handleConfirmRootCreate = () => {
    if (rootFolderName.trim()) {
      onCreateFolder(null, rootFolderName.trim());
    }
    setIsCreatingRoot(false);
    setRootFolderName('');
  };

  const handleExport = () => {
    const jsonStr = exportAllData(folders, notes);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `haru-notes-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          const result = importAllData(content);
          if (result) {
            onDataImported(result);
          } else {
            alert(tr('Could not parse the notes backup file.'));
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const isAllSelected = currentFilter.type === 'all';
  const isPinnedSelected = currentFilter.type === 'pinned';
  const activeFolderId = currentFilter.type === 'folder' ? currentFilter.folderId : null;

  return (
    <aside className="w-72 lg:w-80 h-full bg-[#f4f4f7] dark:bg-[#1c1c1e] border-r border-[#e3e3e8] dark:border-[#2e2e32] flex flex-col select-none shrink-0 transition-colors duration-200">
      {/* App Header with Traffic Light style window spacing */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-[#e3e3e8]/70 dark:border-[#2e2e32]/70">
        <div className="flex items-center space-x-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 flex items-center justify-center text-white shadow-sm font-bold text-xs">
            🍎
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-sm tracking-tight text-[#1c1c1e] dark:text-[#f2f2f7]">
              {tr('Haru Notes')}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          {/* Light / Dark Mode Toggle */}
          <button
            onClick={onToggleDarkMode}
            title={isDarkMode ? tr('Switch to Light Mode') : tr('Switch to Dark Mode')}
            className="p-2 rounded-lg hover:bg-neutral-200/80 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 transition-colors"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {onCloseSidebar && (
            <button
              onClick={onCloseSidebar}
              title={tr('Toggle sidebar (Cmd+Alt+S)')}
              className="p-2 rounded-lg hover:bg-neutral-200/80 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 transition-colors"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Navigation Items */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {/* Quick Views */}
        <div className="space-y-1">
          {/* All Notes */}
          <button
            onClick={() => onSelectFilter({ type: 'all' })}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-all ${
              isAllSelected
                ? 'bg-[#e5e5ea] dark:bg-[#323236] text-[#1c1c1e] dark:text-[#f2f2f7] font-semibold shadow-xs'
                : 'text-[#3c3c43] dark:text-[#ebebf5] hover:bg-[#eaeaea] dark:hover:bg-[#262629]'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <FileText className="w-5 h-5 text-amber-500 shrink-0" />
              <span className="text-sm">{t.modules.notes.allNotes}</span>
            </div>
            <span className="text-xs text-[#8e8e93] font-medium px-2 py-0.5 rounded-full bg-neutral-200/50 dark:bg-neutral-800/60">
              {totalNotes}
            </span>
          </button>

          {/* Pinned Notes */}
          <button
            onClick={() => onSelectFilter({ type: 'pinned' })}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-all ${
              isPinnedSelected
                ? 'bg-[#e5e5ea] dark:bg-[#323236] text-[#1c1c1e] dark:text-[#f2f2f7] font-semibold shadow-xs'
                : 'text-[#3c3c43] dark:text-[#ebebf5] hover:bg-[#eaeaea] dark:hover:bg-[#262629]'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Pin className="w-5 h-5 text-amber-500 shrink-0 fill-amber-500/20" />
              <span className="text-sm">{t.modules.notes.pinnedNotes}</span>
            </div>
            <span className="text-xs text-[#8e8e93] font-medium px-2 py-0.5 rounded-full bg-neutral-200/50 dark:bg-neutral-800/60">
              {pinnedNotesCount}
            </span>
          </button>
        </div>

        {/* Folders Section */}
        <div>
          <div className="flex items-center justify-between px-3 mb-2">
            <span className="text-xs font-semibold tracking-wider text-[#8e8e93] dark:text-[#98989f] uppercase">
              {t.modules.notes.folders}
            </span>
            <button
              onClick={() => setIsCreatingRoot(true)}
              title={tr('Create Root Folder')}
              className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-[#8e8e93] hover:text-[#1c1c1e] dark:hover:text-white transition-colors"
            >
              <FolderPlus className="w-4 h-4" />
            </button>
          </div>

          {/* Inline input if creating root folder */}
          {isCreatingRoot && (
            <div className="py-2 px-3 flex items-center space-x-2 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl mb-1 border border-amber-400">
              <div className="w-5 h-5 rounded-md bg-amber-500/20 flex items-center justify-center text-amber-600 text-xs font-bold">
                +
              </div>
              <input
                type="text"
                autoFocus
                placeholder={tr('Folder name...')}
                value={rootFolderName}
                onChange={(e) => setRootFolderName(e.target.value)}
                onBlur={handleConfirmRootCreate}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleConfirmRootCreate();
                  if (e.key === 'Escape') setIsCreatingRoot(false);
                }}
                className="w-full text-sm py-0.5 bg-transparent outline-none text-black dark:text-white"
              />
            </div>
          )}

          {/* Recursive Nested Folder Tree */}
          <FolderTree
            folders={folders}
            activeFolderId={activeFolderId}
            onSelectFolder={(folderId) => onSelectFilter({ type: 'folder', folderId })}
            onCreateFolder={onCreateFolder}
            onRenameFolder={onRenameFolder}
            onDeleteFolder={onDeleteFolder}
            getNoteCount={getFolderNoteCount}
          />
        </div>
      </div>

      {/* Sidebar Footer with Data Management & Status */}
      <div className="h-14 px-4 border-t border-[#e3e3e8]/70 dark:border-[#2e2e32]/70 bg-[#ededf2] dark:bg-[#161618] flex items-center justify-between text-xs text-neutral-500">
        <button
          onClick={() => setIsCreatingRoot(true)}
          className="flex items-center space-x-1.5 text-sm text-amber-600 dark:text-amber-400 font-semibold hover:underline"
        >
          <FolderPlus className="w-4 h-4" />
          <span>{tr('New Folder')}</span>
        </button>

        <div className="flex items-center space-x-1.5">
          <button
            onClick={handleExport}
            title={tr('Export all notes (JSON backup)')}
            className="p-2 rounded-lg hover:bg-neutral-300/60 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={handleImport}
            title={tr('Import notes backup')}
            className="p-2 rounded-lg hover:bg-neutral-300/60 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors"
          >
            <Upload className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
