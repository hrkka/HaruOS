import React, { useState, useEffect, useRef } from 'react';
import {
  Pin,
  Trash2,
  Folder as FolderIcon,
  CheckCircle2,
  Heading1,
  Heading2,
  Bold,
  Italic,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code,
  Minus,
  Check,
  ChevronDown,
  Eye,
  PenLine,
} from 'lucide-react';
import type { Folder, Note } from '../types/notes';
import { formatDetailedDate } from '../utils/date';

interface EditorProps {
  note: Note | null;
  folders: Folder[];
  onUpdateNote: (updated: Partial<Note> & { id: string }) => void;
  onTogglePin: (noteId: string) => void;
  onDeleteNote: (noteId: string) => void;
  onMoveFolder: (noteId: string, targetFolderId: string) => void;
}

export const Editor: React.FC<EditorProps> = ({
  note,
  folders,
  onUpdateNote,
  onTogglePin,
  onDeleteNote,
  onMoveFolder,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [isFolderPickerOpen, setIsFolderPickerOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync state whenever note changes
  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setSaveStatus('saved');
    }
  }, [note?.id]);

  if (!note) {
    return (
      <div className="flex-1 h-full bg-[#fbfbfd] dark:bg-[#151517] flex flex-col items-center justify-center text-[#8e8e93] select-none">
        <div className="w-20 h-20 rounded-3xl bg-amber-500/10 dark:bg-amber-500/15 flex items-center justify-center text-amber-500 mb-4 shadow-xs">
          <FolderIcon className="w-10 h-10 opacity-80" />
        </div>
        <p className="text-xl font-bold text-[#1c1c1e] dark:text-[#f2f2f7]">
          No Note Selected
        </p>
        <p className="text-sm text-neutral-400 mt-1 max-w-sm text-center leading-relaxed">
          Select a note from the column on the left or create a new note to start writing.
        </p>
      </div>
    );
  }

  // Handle Title Change
  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    triggerAutoSave(newTitle, content);
  };

  // Handle Content Change
  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    triggerAutoSave(title, newContent);
  };

  // Debounced Auto-Save
  const triggerAutoSave = (newTitle: string, newContent: string) => {
    setSaveStatus('saving');
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      onUpdateNote({
        id: note.id,
        title: newTitle,
        content: newContent,
        updatedAt: Date.now(),
      });
      setSaveStatus('saved');
    }, 300);
  };

  // Helper to insert markdown formatting at cursor position
  const insertFormatting = (prefix: string, suffix: string = '', defaultText: string = '') => {
    setViewMode('edit');
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentText = textarea.value;

    const selectedText = currentText.substring(start, end) || defaultText;
    const replacement = `${prefix}${selectedText}${suffix}`;

    const newContent =
      currentText.substring(0, start) + replacement + currentText.substring(end);

    handleContentChange(newContent);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + selectedText.length
      );
    }, 0);
  };

  // Toggle checklist item at a specific line in preview mode
  const handleToggleChecklistLine = (lineIndex: number) => {
    const lines = content.split('\n');
    const targetLine = lines[lineIndex];

    if (targetLine.includes('- [ ] ')) {
      lines[lineIndex] = targetLine.replace('- [ ] ', '- [x] ');
    } else if (targetLine.includes('- [x] ')) {
      lines[lineIndex] = targetLine.replace('- [x] ', '- [ ] ');
    }

    const updated = lines.join('\n');
    handleContentChange(updated);
  };

  // Build folder hierarchy breadcrumbs
  const getBreadcrumbs = (folderId: string): Folder[] => {
    const path: Folder[] = [];
    let current = folders.find((f) => f.id === folderId);
    while (current) {
      path.unshift(current);
      current = current.parentId ? folders.find((f) => f.id === current?.parentId) : undefined;
    }
    return path;
  };

  const breadcrumbFolders = getBreadcrumbs(note.folderId);
  const currentFolder = folders.find((f) => f.id === note.folderId);

  // Word & character stats
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;

  return (
    <main className="flex-1 h-full bg-white dark:bg-[#151517] flex flex-col overflow-hidden transition-colors duration-200">
      {/* Top Action Bar */}
      <div className="h-14 px-6 md:px-10 flex items-center justify-between border-b border-[#e3e3e8]/70 dark:border-[#2e2e32]/70 bg-white/80 dark:bg-[#151517]/80 backdrop-blur-md shrink-0">
        {/* Breadcrumbs & Folder Selector */}
        <div className="relative flex items-center space-x-2 text-sm text-[#8e8e93]">
          <button
            onClick={() => setIsFolderPickerOpen(!isFolderPickerOpen)}
            className="flex items-center space-x-2 hover:text-[#1c1c1e] dark:hover:text-[#f2f2f7] py-1.5 px-2.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <FolderIcon className="w-4 h-4 text-amber-500" />
            <span className="font-semibold text-sm text-[#1c1c1e] dark:text-[#f2f2f7]">
              {breadcrumbFolders.map((f) => f.name).join(' › ') || 'Uncategorized'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
          </button>

          {/* Move to Folder Dropdown */}
          {isFolderPickerOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute left-0 top-11 z-40 w-64 bg-white dark:bg-[#252528] rounded-2xl shadow-2xl border border-neutral-200 dark:border-neutral-700 py-2 max-h-72 overflow-y-auto"
            >
              <div className="px-3.5 py-1 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                Move Note To Folder
              </div>
              {folders.map((f) => {
                const pathNames = getBreadcrumbs(f.id).map((i) => i.name).join(' › ');
                const isCurrent = f.id === note.folderId;
                return (
                  <button
                    key={f.id}
                    onClick={() => {
                      onMoveFolder(note.id, f.id);
                      setIsFolderPickerOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-sm flex items-center justify-between hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${
                      isCurrent ? 'font-bold text-amber-600 dark:text-amber-400' : 'text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    <span className="truncate">{pathNames}</span>
                    {isCurrent && <Check className="w-4 h-4 text-amber-500 shrink-0 ml-1" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Tools (Mode Switcher, Pin, Delete, Save Status) */}
        <div className="flex items-center space-x-3 text-sm">
          {/* View / Edit Mode Toggle (Apple Segmented Style) */}
          <div className="flex items-center p-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700">
            <button
              onClick={() => setViewMode('edit')}
              className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                viewMode === 'edit'
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                viewMode === 'preview'
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
          </div>

          {/* Auto-save indicator */}
          <div className="flex items-center space-x-1.5 text-xs text-[#8e8e93]">
            {saveStatus === 'saved' ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span className="hidden sm:inline font-medium">Saved</span>
              </>
            ) : (
              <span className="text-amber-500 font-medium animate-pulse">Saving...</span>
            )}
          </div>

          <div className="h-5 w-[1px] bg-neutral-200 dark:bg-neutral-800" />

          {/* Pin Toggle */}
          <button
            onClick={() => onTogglePin(note.id)}
            title={note.isPinned ? 'Unpin Note' : 'Pin Note'}
            className={`p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${
              note.isPinned ? 'text-amber-500' : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
            }`}
          >
            <Pin className={`w-4.5 h-4.5 ${note.isPinned ? 'fill-current' : ''}`} />
          </button>

          {/* Delete Note */}
          <button
            onClick={() => {
              if (confirm('Delete this note?')) {
                onDeleteNote(note.id);
              }
            }}
            title="Delete Note"
            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-neutral-400 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Formatting Quickbar (Apple Notes style with comfortable icons) */}
      <div className="px-6 md:px-12 py-2 border-b border-[#e3e3e8]/50 dark:border-[#2e2e32]/50 flex items-center space-x-1 overflow-x-auto text-neutral-600 dark:text-neutral-400 text-sm bg-[#fafafc] dark:bg-[#19191b] shrink-0">
        <button
          onClick={() => insertFormatting('# ', '', 'Heading 1')}
          title="Heading 1"
          className="p-2 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
        >
          <Heading1 className="w-4 h-4" />
        </button>
        <button
          onClick={() => insertFormatting('## ', '', 'Heading 2')}
          title="Heading 2"
          className="p-2 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
        >
          <Heading2 className="w-4 h-4" />
        </button>

        <div className="h-4 w-[1px] bg-neutral-300 dark:bg-neutral-700 mx-1.5" />

        <button
          onClick={() => insertFormatting('**', '**', 'bold text')}
          title="Bold (Cmd+B)"
          className="p-2 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          onClick={() => insertFormatting('*', '*', 'italic text')}
          title="Italic (Cmd+I)"
          className="p-2 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
        >
          <Italic className="w-4 h-4" />
        </button>

        <div className="h-4 w-[1px] bg-neutral-300 dark:bg-neutral-700 mx-1.5" />

        <button
          onClick={() => insertFormatting('- [ ] ', '', 'Task to do')}
          title="Checklist Item"
          className="p-2 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors text-amber-600 dark:text-amber-400 font-medium"
        >
          <CheckSquare className="w-4 h-4" />
        </button>
        <button
          onClick={() => insertFormatting('- ', '', 'Bullet point')}
          title="Bullet List"
          className="p-2 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          onClick={() => insertFormatting('1. ', '', 'Numbered point')}
          title="Numbered List"
          className="p-2 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
        >
          <ListOrdered className="w-4 h-4" />
        </button>

        <div className="h-4 w-[1px] bg-neutral-300 dark:bg-neutral-700 mx-1.5" />

        <button
          onClick={() => insertFormatting('> ', '', 'Quote')}
          title="Quote Block"
          className="p-2 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
        >
          <Quote className="w-4 h-4" />
        </button>
        <button
          onClick={() => insertFormatting('```\n', '\n```', 'code here')}
          title="Code Block"
          className="p-2 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
        >
          <Code className="w-4 h-4" />
        </button>
        <button
          onClick={() => insertFormatting('\n---\n')}
          title="Horizontal Divider"
          className="p-2 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
        >
          <Minus className="w-4 h-4" />
        </button>
      </div>

      {/* Editor Main Canvas (Generous Apple Sheet with Fluid Typography) */}
      <div className="flex-1 overflow-y-auto px-6 sm:px-12 md:px-16 lg:px-24 py-10">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Note Date Header */}
          <div className="text-xs font-semibold text-neutral-400 select-none">
            {formatDetailedDate(note.updatedAt)}
          </div>

          {/* Title Input */}
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="w-full text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#1c1c1e] dark:text-[#f2f2f7] placeholder-neutral-300 dark:placeholder-neutral-700 outline-none bg-transparent"
          />

          {/* Mode Switch: Edit vs Formatted Preview with Interactive Apple Checklist Bubbles */}
          {viewMode === 'edit' ? (
            <textarea
              ref={textareaRef}
              placeholder="Write your note here... Markdown shortcuts like # for headings, - [ ] for checklist, and - for bullet points are supported."
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              className="w-full h-[calc(100vh-320px)] min-h-[500px] resize-none text-lg lg:text-xl leading-[1.8] text-[#1c1c1e] dark:text-[#e5e5ea] placeholder-neutral-300 dark:placeholder-neutral-700 outline-none bg-transparent font-normal font-sans"
            />
          ) : (
            <div className="w-full min-h-[500px] text-lg lg:text-xl leading-[1.8] text-[#1c1c1e] dark:text-[#e5e5ea] space-y-3">
              {content.split('\n').map((line, idx) => {
                // Interactive Checklist Line
                if (line.startsWith('- [ ] ') || line.startsWith('- [x] ')) {
                  const isChecked = line.startsWith('- [x] ');
                  const text = line.replace(/^- \[[ x]\] /, '');
                  return (
                    <div
                      key={idx}
                      onClick={() => handleToggleChecklistLine(idx)}
                      className="flex items-start space-x-3.5 cursor-pointer group py-1"
                    >
                      <div
                        className={`w-6 h-6 mt-1 rounded-full border-2 flex items-center justify-center transition-all ${
                          isChecked
                            ? 'bg-amber-500 border-amber-500 text-white shadow-xs'
                            : 'border-neutral-300 dark:border-neutral-600 group-hover:border-amber-500'
                        }`}
                      >
                        {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <span
                        className={`flex-1 transition-all ${
                          isChecked
                            ? 'line-through text-neutral-400 dark:text-neutral-500'
                            : 'text-[#1c1c1e] dark:text-[#e5e5ea]'
                        }`}
                      >
                        {text}
                      </span>
                    </div>
                  );
                }

                // Heading 1
                if (line.startsWith('# ')) {
                  return (
                    <h1 key={idx} className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 pt-4 pb-1 border-b border-neutral-200/60 dark:border-neutral-800">
                      {line.replace(/^# /, '')}
                    </h1>
                  );
                }

                // Heading 2
                if (line.startsWith('## ')) {
                  return (
                    <h2 key={idx} className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 pt-3 pb-1">
                      {line.replace(/^## /, '')}
                    </h2>
                  );
                }

                // Heading 3
                if (line.startsWith('### ')) {
                  return (
                    <h3 key={idx} className="text-lg sm:text-xl font-bold tracking-tight text-neutral-800 dark:text-neutral-200 pt-2">
                      {line.replace(/^### /, '')}
                    </h3>
                  );
                }

                // Bullet item
                if (line.startsWith('- ')) {
                  return (
                    <div key={idx} className="flex items-start space-x-3 pl-2">
                      <span className="w-2 h-2 rounded-full bg-amber-500 mt-3 shrink-0" />
                      <span>{line.replace(/^- /, '')}</span>
                    </div>
                  );
                }

                // Numbered item
                if (/^\d+\. /.test(line)) {
                  const match = line.match(/^(\d+)\. (.*)$/);
                  return (
                    <div key={idx} className="flex items-start space-x-3 pl-2">
                      <span className="font-semibold text-amber-500 shrink-0">{match?.[1]}.</span>
                      <span>{match?.[2]}</span>
                    </div>
                  );
                }

                // Quote block
                if (line.startsWith('> ')) {
                  return (
                    <blockquote
                      key={idx}
                      className="border-l-4 border-amber-500 pl-4 py-1 my-2 italic text-neutral-600 dark:text-neutral-300 bg-amber-50/30 dark:bg-amber-950/20 rounded-r-lg"
                    >
                      {line.replace(/^> /, '')}
                    </blockquote>
                  );
                }

                // Horizontal Rule
                if (line.trim() === '---') {
                  return <hr key={idx} className="my-6 border-neutral-200 dark:border-neutral-800" />;
                }

                // Empty line
                if (!line.trim()) {
                  return <div key={idx} className="h-4" />;
                }

                // Normal Paragraph
                return <p key={idx}>{line}</p>;
              })}
            </div>
          )}
        </div>
      </div>

      {/* Footer Status Bar */}
      <div className="h-10 px-8 border-t border-[#e3e3e8]/70 dark:border-[#2e2e32]/70 flex items-center justify-between text-xs text-[#8e8e93] bg-[#fafafc] dark:bg-[#161618] select-none shrink-0">
        <div className="flex items-center space-x-2">
          <span className="font-medium text-neutral-600 dark:text-neutral-400">Haru Notes</span>
          <span>•</span>
          <span>{currentFolder ? currentFolder.name : 'Folder'}</span>
        </div>
        <div className="flex items-center space-x-4">
          <span>{wordCount} words</span>
          <span>{charCount} characters</span>
        </div>
      </div>
    </main>
  );
};
