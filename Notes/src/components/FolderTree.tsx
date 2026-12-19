import React, { useState } from 'react';
import {
  Folder as FolderIcon,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Plus,
  MoreHorizontal,
  Trash2,
  Edit2,
} from 'lucide-react';
import type { Folder } from '../types/notes';
import { useI18n } from '../i18n/I18nContext';

interface FolderTreeProps {
  folders: Folder[];
  activeFolderId: string | null;
  onSelectFolder: (folderId: string) => void;
  onCreateFolder: (parentId: string | null, name: string) => void;
  onRenameFolder: (folderId: string, newName: string) => void;
  onDeleteFolder: (folderId: string) => void;
  getNoteCount: (folderId: string) => number;
}

export const FolderTree: React.FC<FolderTreeProps> = ({
  folders,
  activeFolderId,
  onSelectFolder,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  getNoteCount,
}) => {
  const { tr, trDynamic } = useI18n();
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    'f-personal': true,
    'f-projects': true,
    'f-haruos': true,
  });

  const [creatingParentId, setCreatingParentId] = useState<string | null | undefined>(undefined);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editFolderName, setEditFolderName] = useState('');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const toggleExpand = (folderId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedFolders((prev) => ({
      ...prev,
      [folderId]: !prev[folderId],
    }));
  };

  const handleStartCreate = (parentId: string | null, e: React.MouseEvent) => {
    e.stopPropagation();
    setCreatingParentId(parentId);
    setNewFolderName('');
    if (parentId) {
      setExpandedFolders((prev) => ({ ...prev, [parentId]: true }));
    }
  };

  const handleConfirmCreate = () => {
    if (newFolderName.trim() && creatingParentId !== undefined) {
      onCreateFolder(creatingParentId, newFolderName.trim());
    }
    setCreatingParentId(undefined);
    setNewFolderName('');
  };

  const handleStartRename = (folder: Folder, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingFolderId(folder.id);
    setEditFolderName(folder.name);
    setActiveMenuId(null);
  };

  const handleConfirmRename = () => {
    if (editingFolderId && editFolderName.trim()) {
      onRenameFolder(editingFolderId, editFolderName.trim());
    }
    setEditingFolderId(null);
    setEditFolderName('');
  };

  const handleDelete = (folderId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveMenuId(null);
    if (confirm(tr('Delete this folder and its subfolders? Notes will be moved to Quick Notes.'))) {
      onDeleteFolder(folderId);
    }
  };

  // Render a folder and all its nested subfolders recursively
  const renderFolderItem = (folder: Folder, depth: number = 0) => {
    const children = folders.filter((f) => f.parentId === folder.id);
    const hasChildren = children.length > 0;
    const isExpanded = !!expandedFolders[folder.id];
    const isSelected = activeFolderId === folder.id;
    const isEditing = editingFolderId === folder.id;
    const noteCount = getNoteCount(folder.id);
    const isMenuOpen = activeMenuId === folder.id;

    return (
      <div key={folder.id} className="select-none">
        <div
          onClick={() => onSelectFolder(folder.id)}
          style={{ paddingLeft: `${depth * 16 + 12}px` }}
          className={`group relative flex items-center justify-between py-2 pr-2.5 my-0.5 rounded-xl text-[13.5px] cursor-pointer transition-all duration-150 ${
            isSelected
              ? 'bg-[#e5e5ea] dark:bg-[#323236] text-[#1c1c1e] dark:text-[#f2f2f7] font-semibold shadow-xs'
              : 'text-[#3c3c43] dark:text-[#ebebf5] hover:bg-[#eaeaea] dark:hover:bg-[#28282b]'
          }`}
        >
          <div className="flex items-center min-w-0 flex-1 space-x-2">
            {/* Expand / Collapse Chevron */}
            <button
              onClick={(e) => hasChildren && toggleExpand(folder.id, e)}
              className={`p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors ${
                hasChildren ? 'visible' : 'invisible'
              }`}
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-[#8e8e93]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#8e8e93]" />
              )}
            </button>

            {/* Folder Icon */}
            {isExpanded && hasChildren ? (
              <FolderOpen className="w-[18px] h-[18px] text-amber-500 shrink-0" />
            ) : (
              <FolderIcon className="w-[18px] h-[18px] text-amber-500 shrink-0" />
            )}

            {/* Folder Name / Rename Input */}
            {isEditing ? (
              <input
                type="text"
                autoFocus
                value={editFolderName}
                onChange={(e) => setEditFolderName(e.target.value)}
                onBlur={handleConfirmRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleConfirmRename();
                  if (e.key === 'Escape') setEditingFolderId(null);
                }}
                onClick={(e) => e.stopPropagation()}
                className="w-full text-xs py-1 px-2 bg-white dark:bg-[#1c1c1e] border-2 border-amber-500 rounded-md outline-none text-black dark:text-white"
              />
            ) : (
              <span className="truncate tracking-tight font-medium">{trDynamic(folder.name)}</span>
            )}
          </div>

          {/* Right actions & Note Count */}
          <div className="flex items-center space-x-1 shrink-0 ml-1">
            {/* Hover Actions */}
            <div className="hidden group-hover:flex items-center space-x-0.5">
              {/* Add Subfolder button */}
              <button
                title={tr('Add subfolder inside')}
                onClick={(e) => handleStartCreate(folder.id, e)}
                className="p-1 rounded-md hover:bg-black/10 dark:hover:bg-white/15 text-[#8e8e93] hover:text-[#1c1c1e] dark:hover:text-white transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>

              {/* Menu options button */}
              <button
                title={tr('Folder options')}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenuId(isMenuOpen ? null : folder.id);
                }}
                className="p-1 rounded-md hover:bg-black/10 dark:hover:bg-white/15 text-[#8e8e93] hover:text-[#1c1c1e] dark:hover:text-white transition-colors"
              >
                <MoreHorizontal className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Note count badge */}
            {noteCount > 0 && (
              <span className="text-xs text-[#8e8e93] font-normal px-1.5 py-0.5 rounded-full bg-neutral-200/50 dark:bg-neutral-800/60">
                {noteCount}
              </span>
            )}
          </div>

          {/* Context Popover Menu */}
          {isMenuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-2 top-9 z-30 w-44 bg-white dark:bg-[#28282b] rounded-xl shadow-xl border border-neutral-200 dark:border-neutral-700 py-1.5 text-xs"
            >
              <button
                onClick={(e) => handleStartCreate(folder.id, e)}
                className="w-full text-left px-3.5 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center space-x-2.5 text-[#3c3c43] dark:text-[#ebebf5]"
              >
                <Plus className="w-4 h-4 text-neutral-500" />
                <span>{tr('New Subfolder')}</span>
              </button>
              <button
                onClick={(e) => handleStartRename(folder, e)}
                className="w-full text-left px-3.5 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center space-x-2.5 text-[#3c3c43] dark:text-[#ebebf5]"
              >
                <Edit2 className="w-4 h-4 text-neutral-500" />
                <span>{tr('Rename')}</span>
              </button>
              <div className="my-1 border-t border-neutral-100 dark:border-neutral-800" />
              <button
                onClick={(e) => handleDelete(folder.id, e)}
                className="w-full text-left px-3.5 py-2 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center space-x-2.5 text-red-600 dark:text-red-400"
              >
                <Trash2 className="w-4 h-4" />
                <span>{tr('Delete Folder')}</span>
              </button>
            </div>
          )}
        </div>

        {/* Subfolder Input if creating inside this folder */}
        {creatingParentId === folder.id && (
          <div
            style={{ paddingLeft: `${(depth + 1) * 16 + 12}px` }}
            className="py-1.5 pr-2.5 flex items-center space-x-2"
          >
            <FolderIcon className="w-4 h-4 text-amber-500/70 shrink-0" />
            <input
              type="text"
              autoFocus
              placeholder={tr('Subfolder name...')}
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onBlur={handleConfirmCreate}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleConfirmCreate();
                if (e.key === 'Escape') setCreatingParentId(undefined);
              }}
              className="w-full text-xs py-1.5 px-2 bg-white dark:bg-[#1c1c1e] border-2 border-amber-500 rounded-lg outline-none text-black dark:text-white"
            />
          </div>
        )}

        {/* Nested Subfolders Render */}
        {hasChildren && isExpanded && (
          <div className="relative">
            {/* Subtle tree guideline */}
            <div
              style={{ left: `${depth * 16 + 21}px` }}
              className="absolute top-0 bottom-1 w-[1px] bg-neutral-300 dark:bg-neutral-700/80 pointer-events-none"
            />
            {children.map((child) => renderFolderItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  // Root level folders (parentId is null)
  const rootFolders = folders.filter((f) => f.parentId === null);

  return (
    <div className="space-y-1">
      {rootFolders.map((f) => renderFolderItem(f, 0))}

      {/* Input when creating a root-level folder */}
      {creatingParentId === null && (
        <div className="py-1.5 px-3 flex items-center space-x-2">
          <FolderIcon className="w-4 h-4 text-amber-500/70 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder={tr('Folder name...')}
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            onBlur={handleConfirmCreate}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleConfirmCreate();
              if (e.key === 'Escape') setCreatingParentId(undefined);
            }}
            className="w-full text-xs py-1.5 px-2 bg-white dark:bg-[#1c1c1e] border-2 border-amber-500 rounded-lg outline-none text-black dark:text-white"
          />
        </div>
      )}
    </div>
  );
};
