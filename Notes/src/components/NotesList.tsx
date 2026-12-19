import React, { useState } from 'react';
import {
  Search,
  X,
  SquarePen,
  Pin,
  Trash2,
  Folder as FolderIcon,
} from 'lucide-react';
import type { Folder, Note, ViewFilter } from '../types/notes';
import { formatNoteDate } from '../utils/date';
import { useI18n } from '../i18n/I18nContext';

interface NotesListProps {
  notes: Note[];
  folders: Folder[];
  activeNoteId: string | null;
  currentFilter: ViewFilter;
  onSelectNote: (noteId: string) => void;
  onCreateNote: () => void;
  onTogglePin: (noteId: string) => void;
  onDeleteNote: (noteId: string) => void;
}

export const NotesList: React.FC<NotesListProps> = ({
  notes,
  folders,
  activeNoteId,
  currentFilter,
  onSelectNote,
  onCreateNote,
  onTogglePin,
  onDeleteNote,
}) => {
  const { tr, trDynamic, languageMeta } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');

  // Determine title for the current view
  let headerTitle = tr('All Notes');
  if (currentFilter.type === 'pinned') {
    headerTitle = tr('Pinned Notes');
  } else if (currentFilter.type === 'folder') {
    const f = folders.find((item) => item.id === currentFilter.folderId);
    headerTitle = f ? trDynamic(f.name) : tr('Folder');
  }

  // Filter notes based on view and search query
  const filteredNotes = notes.filter((note) => {
    // 1. Folder / view filter
    if (currentFilter.type === 'pinned' && !note.isPinned) {
      return false;
    }
    if (currentFilter.type === 'folder') {
      const collectIds = (id: string): string[] => {
        const children = folders.filter((f) => f.parentId === id);
        return [id, ...children.flatMap((c) => collectIds(c.id))];
      };
      const validFolderIds = new Set(collectIds(currentFilter.folderId));
      if (!validFolderIds.has(note.folderId)) {
        return false;
      }
    }

    // 2. Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = note.title.toLowerCase().includes(q);
      const matchContent = note.content.toLowerCase().includes(q);
      return matchTitle || matchContent;
    }

    return true;
  });

  const pinnedList = filteredNotes.filter((n) => n.isPinned);
  const unpinnedList = filteredNotes.filter((n) => !n.isPinned);

  const getFolderName = (folderId: string): string => {
    const found = folders.find((f) => f.id === folderId);
    return found ? trDynamic(found.name) : tr('Folder');
  };

  const renderNoteCard = (note: Note) => {
    const isSelected = activeNoteId === note.id;
    const snippet = note.content
      .replace(/^[#\-*>[\]x ]+/gm, '')
      .replace(/\n+/g, ' ')
      .trim();

    return (
      <div
        key={note.id}
        onClick={() => onSelectNote(note.id)}
        className={`group relative p-4 rounded-2xl mx-3 mb-2.5 cursor-pointer transition-all duration-150 ${
          isSelected
            ? 'bg-[#fbedc7] dark:bg-[#342e1f] border-2 border-amber-400 dark:border-amber-500/80 shadow-sm'
            : 'bg-white dark:bg-[#232326] hover:bg-neutral-50 dark:hover:bg-[#2b2b2f] border border-neutral-200/80 dark:border-neutral-800'
        }`}
      >
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h4
            className={`font-semibold text-[15px] truncate flex-1 leading-snug ${
              isSelected
                ? 'text-amber-950 dark:text-amber-100 font-bold'
                : 'text-[#1c1c1e] dark:text-[#f2f2f7]'
            }`}
          >
            {note.title.trim() || tr('Untitled Note')}
          </h4>

          {/* Quick Action Buttons */}
          <div className="flex items-center space-x-1 shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onTogglePin(note.id);
              }}
              title={note.isPinned ? tr('Unpin note') : tr('Pin note to top')}
              className={`p-1.5 rounded-lg transition-colors ${
                note.isPinned
                  ? 'text-amber-500 fill-amber-500'
                  : 'opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-amber-500 hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Pin className={`w-4 h-4 ${note.isPinned ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                if (confirm(tr('Delete this note?'))) {
                  onDeleteNote(note.id);
                }
              }}
              title={tr('Delete note')}
              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Date and snippet */}
        <div className="space-y-1">
          <div className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            {formatNoteDate(note.updatedAt, languageMeta.locale, tr('Yesterday'))}
          </div>
          <p className="text-[13px] text-neutral-600 dark:text-neutral-300 line-clamp-2 leading-relaxed">
            {snippet || tr('No additional text')}
          </p>
        </div>

        {/* Folder tag badge */}
        {currentFilter.type !== 'folder' && (
          <div className="mt-2.5 pt-2 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center space-x-1.5 text-xs text-neutral-400">
            <FolderIcon className="w-3.5 h-3.5 text-amber-500/70" />
            <span className="truncate">{getFolderName(note.folderId)}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-96 xl:w-[420px] h-full bg-[#fbfbfd] dark:bg-[#19191b] border-r border-[#e3e3e8] dark:border-[#2e2e32] flex flex-col shrink-0 select-none transition-colors duration-200">
      {/* Top Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-[#e3e3e8]/70 dark:border-[#2e2e32]/70">
        <h2 className="font-bold text-lg tracking-tight text-[#1c1c1e] dark:text-[#f2f2f7] truncate">
          {headerTitle}
        </h2>
        <button
          onClick={onCreateNote}
          title={tr('New Note (Cmd+N)')}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-semibold text-sm rounded-xl transition-all shadow-xs"
        >
          <SquarePen className="w-4 h-4" />
          <span>{tr('New Note')}</span>
        </button>
      </div>

      {/* Search Input Bar */}
      <div className="p-3 border-b border-[#e3e3e8]/70 dark:border-[#2e2e32]/70">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            placeholder={tr('Search all notes...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#eeeff2] dark:bg-[#252528] text-sm py-2 pl-9 pr-8 rounded-xl text-[#1c1c1e] dark:text-[#f2f2f7] placeholder-[#8e8e93] outline-none focus:ring-2 focus:ring-amber-500/60 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-neutral-400"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Notes List Content */}
      <div className="flex-1 overflow-y-auto py-3">
        {filteredNotes.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center px-6 text-[#8e8e93]">
            <p className="text-sm font-semibold">{tr('No Notes Found')}</p>
            <p className="text-xs mt-1 text-neutral-400">
              {searchQuery ? tr('Try a different search query') : tr('Click "+ New Note" above to write your first note')}
            </p>
          </div>
        ) : (
          <>
            {/* Pinned section */}
            {currentFilter.type !== 'pinned' && pinnedList.length > 0 && (
              <div className="mb-4">
                <div className="px-4 py-1.5 flex items-center space-x-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                  <Pin className="w-3.5 h-3.5 fill-current" />
                  <span>{tr('Pinned')}</span>
                </div>
                {pinnedList.map(renderNoteCard)}
              </div>
            )}

            {/* Regular notes section */}
            {currentFilter.type !== 'pinned' && unpinnedList.length > 0 && (
              <div>
                {pinnedList.length > 0 && (
                  <div className="px-4 py-1.5 text-xs font-bold text-[#8e8e93] uppercase tracking-wider">
                    {tr('Notes')}
                  </div>
                )}
                {unpinnedList.map(renderNoteCard)}
              </div>
            )}

            {/* Pinned-only filter */}
            {currentFilter.type === 'pinned' && filteredNotes.map(renderNoteCard)}
          </>
        )}
      </div>

      {/* Footer Status */}
      <div className="h-10 px-4 border-t border-[#e3e3e8]/70 dark:border-[#2e2e32]/70 flex items-center justify-center text-xs text-[#8e8e93] bg-[#f8f8fa] dark:bg-[#161618]">
        {filteredNotes.length} {filteredNotes.length === 1 ? tr('Note') : tr('Notes')}
      </div>
    </div>
  );
};
