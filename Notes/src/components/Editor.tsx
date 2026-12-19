import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  useEditor,
  useEditorState,
  EditorContent,
  Extension,
  type Editor as TiptapEditor,
} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Table, TableRow, TableHeader, TableCell } from '@tiptap/extension-table';
import { TaskList, TaskItem } from '@tiptap/extension-list';
import { Placeholder } from '@tiptap/extensions';
import {
  Pin,
  Trash2,
  Folder as FolderIcon,
  CheckCircle2,
  Eye,
  PenLine,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code,
  FileCode2,
  Link2,
  Minus,
  ChevronDown,
  Check,
  Table2,
  ImagePlus,
  Columns2,
  Keyboard,
  Copy,
  Upload,
  Plus,
  Code2,
  Sigma,
} from 'lucide-react';
import type { Note, Folder } from '../types/notes';
import { formatDetailedDate } from '../utils/date';
import { useI18n } from '../i18n/I18nContext';
import {
  htmlToMarkdown,
  markdownToHtml,
  looksLikeMarkdown,
  shouldConvertHtmlPaste,
  generateMarkdownTable,
} from '../utils/markdownClipboard';
import { saveNoteImage } from '../services/imageStore';
import { MATH_QUICK_SNIPPETS, renderKatexIntoElement } from '../utils/mathRender';
import { HaruImage } from './editor/HaruImageExtension';
import { InlineMath, BlockMath } from './editor/HaruMathExtension';

interface EditorProps {
  note: Note | null;
  folders: Folder[];
  onUpdateNote: (updated: Partial<Note> & { id: string }) => void;
  onTogglePin: (noteId: string) => void;
  onDeleteNote: (noteId: string) => void;
  onMoveFolder: (noteId: string, targetFolderId: string) => void;
}

type EditorViewMode = 'visual' | 'split' | 'markdown';

export const Editor: React.FC<EditorProps> = ({
  note,
  folders,
  onUpdateNote,
  onTogglePin,
  onDeleteNote,
  onMoveFolder,
}) => {
  const { tr, trDynamic, languageMeta } = useI18n();
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [viewMode, setViewMode] = useState<EditorViewMode>('visual');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [isFolderPickerOpen, setIsFolderPickerOpen] = useState(false);
  const [isTablePickerOpen, setIsTablePickerOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isLinkPopoverOpen, setIsLinkPopoverOpen] = useState(false);
  const [linkUrlInput, setLinkUrlInput] = useState('');
  const [isMathPopoverOpen, setIsMathPopoverOpen] = useState(false);
  const [mathMode, setMathMode] = useState<'inline' | 'block'>('block');
  const [mathDraft, setMathDraft] = useState('');
  const [hoverTableDims, setHoverTableDims] = useState({ rows: 3, cols: 3 });
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const statusTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const linkInputRef = useRef<HTMLInputElement>(null);
  const mathInputRef = useRef<HTMLTextAreaElement>(null);
  const mathPreviewRef = useRef<HTMLDivElement>(null);
  const pastePlainNextRef = useRef(false);

  // Refs for stable callbacks inside TipTap editorProps without recreating the editor
  const titleRef = useRef(title);
  titleRef.current = title;
  const noteIdRef = useRef(note?.id || null);
  noteIdRef.current = note?.id || null;
  const lastSerializedMdRef = useRef<string>(note?.content || '');
  const lastSyncedNoteIdRef = useRef<string | null>(note?.id || null);
  const viewModeRef = useRef<EditorViewMode>(viewMode);
  viewModeRef.current = viewMode;

  const announceStatus = useCallback((msg: string) => {
    setStatusMessage(msg);
    if (statusTimeoutRef.current) clearTimeout(statusTimeoutRef.current);
    statusTimeoutRef.current = setTimeout(() => setStatusMessage(''), 2600);
  }, []);

  // Debounced Auto-Save
  const triggerAutoSave = useCallback(
    (newTitle: string, newContent: string) => {
      const currentNoteId = noteIdRef.current;
      if (!currentNoteId) return;
      setSaveStatus('saving');
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      saveTimeoutRef.current = setTimeout(() => {
        onUpdateNote({
          id: currentNoteId,
          title: newTitle,
          content: newContent,
          updatedAt: Date.now(),
        });
        setSaveStatus('saved');
      }, 260);
    },
    [onUpdateNote]
  );

  // Refs to open link/math popovers from TipTap shortcuts
  const openLinkPopoverRef = useRef<() => void>(() => {});
  const openMathPopoverRef = useRef<() => void>(() => {});
  const insertImagesRef = useRef<(files: Blob[]) => Promise<void>>(async () => {});

  // Custom Haru keyboard shortcuts extension for TipTap
  const haruShortcutsExtension = useMemo(
    () =>
      Extension.create({
        name: 'haruShortcuts',
        addKeyboardShortcuts() {
          return {
            'Mod-1': () => this.editor.chain().focus().toggleHeading({ level: 1 }).run(),
            'Mod-2': () => this.editor.chain().focus().toggleHeading({ level: 2 }).run(),
            'Mod-3': () => this.editor.chain().focus().toggleHeading({ level: 3 }).run(),
            'Mod-Shift-x': () => this.editor.chain().focus().toggleStrike().run(),
            'Mod-Shift-7': () => this.editor.chain().focus().toggleOrderedList().run(),
            'Mod-Shift-8': () => this.editor.chain().focus().toggleBulletList().run(),
            'Mod-Shift-9': () => this.editor.chain().focus().toggleTaskList().run(),
            'Mod-Shift-t': () =>
              this.editor
                .chain()
                .focus()
                .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                .run(),
            'Mod-k': () => {
              openLinkPopoverRef.current();
              return true;
            },
            'Mod-Shift-e': () => {
              openMathPopoverRef.current();
              return true;
            },
            'Mod-Shift-v': () => {
              pastePlainNextRef.current = true;
              return false;
            },
          };
        },
      }),
    []
  );

  const placeholderText = tr('Write or paste Markdown, rich text, or images (⌘V)...');
  const placeholderRef = useRef(placeholderText);
  placeholderRef.current = placeholderText;
  const editorRef = useRef<TiptapEditor | null>(null);
  const trRef = useRef(tr);
  trRef.current = tr;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: {
            rel: 'noopener noreferrer',
            target: '_blank',
          },
        },
      }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({ nested: true }),
      HaruImage.configure({
        allowBase64: true,
        inline: false,
      }),
      InlineMath,
      BlockMath,
      Placeholder.configure({
        placeholder: () => placeholderRef.current,
      }),
      haruShortcutsExtension,
    ],
    content: note ? markdownToHtml(note.content) : '<p></p>',
    onCreate: ({ editor: ed }) => {
      editorRef.current = ed;
    },
    onDestroy: () => {
      editorRef.current = null;
    },
    editorProps: {
      attributes: {
        class: 'haru-prosemirror text-base lg:text-lg text-[#1c1c1e] dark:text-[#e5e5ea]',
      },
      handlePaste: (_view, event) => {
        const dt = event.clipboardData;
        const ed = editorRef.current;
        if (!dt) return false;

        // 1. Pasted image files (screenshots, Copy Image, Finder copy)
        const imageBlobs: Blob[] = [];
        if (dt.items) {
          for (let i = 0; i < dt.items.length; i++) {
            const item = dt.items[i];
            if (item.kind === 'file' && item.type.startsWith('image/')) {
              const file = item.getAsFile();
              if (file) imageBlobs.push(file);
            }
          }
        }
        if (imageBlobs.length === 0 && dt.files && dt.files.length > 0) {
          for (let i = 0; i < dt.files.length; i++) {
            if (dt.files[i].type.startsWith('image/')) {
              imageBlobs.push(dt.files[i]);
            }
          }
        }

        if (imageBlobs.length > 0) {
          event.preventDefault();
          void insertImagesRef.current(imageBlobs);
          return true;
        }

        // 2. Paste Plain Text (Cmd+Shift+V)
        if (pastePlainNextRef.current) {
          pastePlainNextRef.current = false;
          const plainOnly = dt.getData('text/plain');
          if (plainOnly && ed) {
            event.preventDefault();
            ed.commands.insertContent({
              type: 'text',
              text: plainOnly,
            });
            return true;
          }
          return false;
        }

        const html = dt.getData('text/html');
        const plain = dt.getData('text/plain');

        // 3. Plain text that contains Markdown syntax (e.g. **bold**, # Heading, tables, lists)
        if (plain && looksLikeMarkdown(plain) && ed) {
          event.preventDefault();
          const renderedHtml = markdownToHtml(plain);
          ed.chain().focus().insertContent(renderedHtml).run();
          announceStatus(trRef.current('Pasted formatted Markdown'));
          return true;
        }

        // 4. Rich HTML from external sources (ChatGPT, Notion, Google Docs, Excel, web)
        // Clean through semantic Markdown pipeline so external colors/fonts don't break light/dark mode
        if (html && shouldConvertHtmlPaste(html, plain) && ed) {
          const cleanMd = htmlToMarkdown(html);
          if (cleanMd) {
            event.preventDefault();
            ed.chain().focus().insertContent(markdownToHtml(cleanMd)).run();
            announceStatus(trRef.current('Pasted formatted Markdown'));
            return true;
          }
        }

        return false;
      },
      handleDrop: (_view, event) => {
        const files = Array.from(event.dataTransfer?.files || []).filter((f) =>
          f.type.startsWith('image/')
        );
        if (files.length > 0) {
          event.preventDefault();
          setIsDraggingImage(false);
          void insertImagesRef.current(files);
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      const md = htmlToMarkdown(ed.getHTML());
      lastSerializedMdRef.current = md;
      setContent(md);
      triggerAutoSave(titleRef.current, md);
    },
  });

  // Reactive active formatting state for toolbar highlights & contextual table bar
  const editorState = useEditorState({
    editor,
    selector: (ctx) => {
      const ed = ctx.editor;
      if (!ed) {
        return {
          h1: false,
          h2: false,
          h3: false,
          bold: false,
          italic: false,
          underline: false,
          strike: false,
          code: false,
          link: false,
          taskList: false,
          bulletList: false,
          orderedList: false,
          blockquote: false,
          codeBlock: false,
          inTable: false,
        };
      }
      return {
        h1: ed.isActive('heading', { level: 1 }),
        h2: ed.isActive('heading', { level: 2 }),
        h3: ed.isActive('heading', { level: 3 }),
        bold: ed.isActive('bold'),
        italic: ed.isActive('italic'),
        underline: ed.isActive('underline'),
        strike: ed.isActive('strike'),
        code: ed.isActive('code'),
        link: ed.isActive('link'),
        taskList: ed.isActive('taskList'),
        bulletList: ed.isActive('bulletList'),
        orderedList: ed.isActive('orderedList'),
        blockquote: ed.isActive('blockquote'),
        codeBlock: ed.isActive('codeBlock'),
        inTable: ed.isActive('table'),
      };
    },
  });

  // Sync editor content when switching to a different note
  useEffect(() => {
    const nextId = note?.id || null;
    const nextTitle = note?.title || '';
    const nextContent = note?.content || '';

    setTitle(nextTitle);
    setContent(nextContent);
    setSaveStatus('saved');
    setIsFolderPickerOpen(false);
    setIsTablePickerOpen(false);
    setIsShortcutsOpen(false);
    setIsLinkPopoverOpen(false);
    setIsMathPopoverOpen(false);

    if (editor && nextId !== lastSyncedNoteIdRef.current) {
      lastSyncedNoteIdRef.current = nextId;
      lastSerializedMdRef.current = nextContent;
      editor.commands.setContent(markdownToHtml(nextContent), { emitUpdate: false });
    }
  }, [note?.id, editor]);

  // Clear pending timers on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      if (statusTimeoutRef.current) clearTimeout(statusTimeoutRef.current);
    };
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    if (
      !isFolderPickerOpen &&
      !isTablePickerOpen &&
      !isShortcutsOpen &&
      !isLinkPopoverOpen &&
      !isMathPopoverOpen
    )
      return;
    const onDocClick = () => {
      setIsFolderPickerOpen(false);
      setIsTablePickerOpen(false);
      setIsShortcutsOpen(false);
      setIsLinkPopoverOpen(false);
      setIsMathPopoverOpen(false);
    };
    window.addEventListener('click', onDocClick);
    return () => window.removeEventListener('click', onDocClick);
  }, [isFolderPickerOpen, isTablePickerOpen, isShortcutsOpen, isLinkPopoverOpen, isMathPopoverOpen]);

  // Live KaTeX preview inside Insert Math Formula popover
  useEffect(() => {
    if (!isMathPopoverOpen) return;
    renderKatexIntoElement(mathPreviewRef.current, mathDraft, mathMode === 'block');
  }, [isMathPopoverOpen, mathDraft, mathMode]);

  // Accessible toolbar roving-tabindex fallback when native focusgroup is unavailable (Safari/WKWebView)
  useEffect(() => {
    const bar = toolbarRef.current;
    if (!bar || 'focusGroup' in HTMLElement.prototype) return;

    const getItems = () =>
      Array.from(bar.querySelectorAll<HTMLButtonElement>('button:not([disabled])'));

    const items = getItems();
    items.forEach((btn, i) => {
      btn.tabIndex = i === 0 ? 0 : -1;
    });

    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      const list = getItems();
      if (target && list.includes(target as HTMLButtonElement)) {
        list.forEach((b) => {
          b.tabIndex = b === target ? 0 : -1;
        });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const list = getItems();
      const currentIdx = list.indexOf(document.activeElement as HTMLButtonElement);
      if (currentIdx === -1) return;

      const rtl = getComputedStyle(bar).direction === 'rtl';
      let nextIdx: number | null = null;
      if (e.key === 'ArrowRight') nextIdx = (currentIdx + (rtl ? -1 : 1) + list.length) % list.length;
      else if (e.key === 'ArrowLeft') nextIdx = (currentIdx + (rtl ? 1 : -1) + list.length) % list.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = list.length - 1;

      if (nextIdx !== null) {
        e.preventDefault();
        list[nextIdx].focus();
      }
    };

    bar.addEventListener('focusin', onFocusIn);
    bar.addEventListener('keydown', onKeyDown);
    return () => {
      bar.removeEventListener('focusin', onFocusIn);
      bar.removeEventListener('keydown', onKeyDown);
    };
  }, [note?.id]);

  // Global view-mode shortcuts (Cmd+Shift+M -> toggle Markdown source, Cmd+\ -> toggle Split)
  useEffect(() => {
    if (!note) return;
    const onGlobalKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      if (e.shiftKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setViewMode((prev) => (prev === 'markdown' ? 'visual' : 'markdown'));
      } else if (!e.shiftKey && e.key === '\\') {
        e.preventDefault();
        setViewMode((prev) => (prev === 'split' ? 'visual' : 'split'));
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [note?.id]);

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    triggerAutoSave(newTitle, content);
  };

  // Raw Markdown textarea change handler (also keeps TipTap synced in Split or when returning to Visual)
  const handleRawMarkdownChange = useCallback(
    (newMarkdown: string) => {
      setContent(newMarkdown);
      lastSerializedMdRef.current = newMarkdown;
      triggerAutoSave(titleRef.current, newMarkdown);
      if (editor) {
        editor.commands.setContent(markdownToHtml(newMarkdown), { emitUpdate: false });
      }
    },
    [editor, triggerAutoSave]
  );

  /**
   * Raw Markdown textarea helper (used only when user explicitly switches to Markdown source view).
   * Preserves native Cmd+Z undo stack via execCommand('insertText').
   */
  const replaceSelectionText = useCallback(
    (
      replacement: string,
      selectOffsetStart?: number,
      selectOffsetEnd?: number,
      explicitRange?: { start: number; end: number }
    ) => {
      const textarea = textareaRef.current;
      if (!textarea) {
        handleRawMarkdownChange(content + replacement);
        return;
      }

      textarea.focus();
      const start = explicitRange ? explicitRange.start : textarea.selectionStart;
      const end = explicitRange ? explicitRange.end : textarea.selectionEnd;
      textarea.setSelectionRange(start, end);

      let insertedViaExec = false;
      try {
        insertedViaExec = document.execCommand('insertText', false, replacement);
      } catch {
        insertedViaExec = false;
      }

      if (insertedViaExec) {
        handleRawMarkdownChange(textarea.value);
      } else {
        const currentText = textarea.value;
        const newContent =
          currentText.substring(0, start) + replacement + currentText.substring(end);
        handleRawMarkdownChange(newContent);
      }

      const nextSelStart =
        selectOffsetStart !== undefined ? start + selectOffsetStart : start + replacement.length;
      const nextSelEnd =
        selectOffsetEnd !== undefined ? start + selectOffsetEnd : nextSelStart;

      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          textareaRef.current.setSelectionRange(nextSelStart, nextSelEnd);
        }
      });
    },
    [content, handleRawMarkdownChange]
  );

  // Raw Markdown inline wrap (multi-line & whitespace-safe!)
  const applyRawWrapFormatting = useCallback(
    (prefix: string, suffix: string = prefix, defaultText: string = '') => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const val = textarea.value;
      const selected = val.substring(start, end);

      if (!selected) {
        replaceSelectionText(
          `${prefix}${defaultText}${suffix}`,
          prefix.length,
          prefix.length + defaultText.length
        );
        return;
      }

      // Toggle off if already wrapped
      if (
        start >= prefix.length &&
        val.substring(start - prefix.length, start) === prefix &&
        val.substring(end, end + suffix.length) === suffix
      ) {
        replaceSelectionText(selected, 0, selected.length, {
          start: start - prefix.length,
          end: end + suffix.length,
        });
        return;
      }

      // Wrap each non-empty line individually, keeping leading/trailing spaces outside markers
      const wrapped = selected
        .split('\n')
        .map((line) => {
          if (!line.trim()) return line;
          const lead = line.match(/^\s*/)?.[0] || '';
          const trail = line.match(/\s*$/)?.[0] || '';
          return `${lead}${prefix}${line.trim()}${suffix}${trail}`;
        })
        .join('\n');

      replaceSelectionText(wrapped, 0, wrapped.length);
    },
    [replaceSelectionText]
  );

  const applyRawLinePrefix = useCallback(
    (prefix: string, defaultText: string = '') => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const val = textarea.value;

      const lineStart = val.lastIndexOf('\n', start - 1) + 1;
      const lineEndIdx = val.indexOf('\n', end);
      const lineEnd = lineEndIdx === -1 ? val.length : lineEndIdx;
      const selectedLines = val.substring(lineStart, lineEnd);

      if (!selectedLines.trim()) {
        replaceSelectionText(
          `${prefix}${defaultText}`,
          prefix.length,
          prefix.length + defaultText.length,
          { start: lineStart, end: lineEnd }
        );
        return;
      }

      const isHeading = /^#{1,6}\s$/.test(prefix);
      const updatedLines = selectedLines
        .split('\n')
        .map((line) => {
          if (isHeading) {
            if (line.startsWith(prefix)) return line.slice(prefix.length);
            return `${prefix}${line.replace(/^#{1,6}\s+/, '')}`;
          }
          if (line.startsWith(prefix)) return line.slice(prefix.length);
          return `${prefix}${line}`;
        })
        .join('\n');

      replaceSelectionText(updatedLines, 0, updatedLines.length, {
        start: lineStart,
        end: lineEnd,
      });
    },
    [replaceSelectionText]
  );

  // Unified Toolbar Formatting Actions (Visual TipTap mode OR Raw Markdown mode)
  const isVisualActive = viewMode !== 'markdown';

  const handleHeading = (level: 1 | 2 | 3) => {
    if (isVisualActive && editor) {
      editor.chain().focus().toggleHeading({ level }).run();
    } else {
      const hashes = '#'.repeat(level) + ' ';
      const label = level === 1 ? tr('Heading 1') : level === 2 ? tr('Heading 2') : tr('Heading 3');
      applyRawLinePrefix(hashes, label);
    }
  };

  const handleBold = () => {
    if (isVisualActive && editor) {
      editor.chain().focus().toggleBold().run();
    } else {
      applyRawWrapFormatting('**', '**', tr('bold text'));
    }
  };

  const handleItalic = () => {
    if (isVisualActive && editor) {
      editor.chain().focus().toggleItalic().run();
    } else {
      applyRawWrapFormatting('*', '*', tr('italic text'));
    }
  };

  const handleUnderline = () => {
    if (isVisualActive && editor) {
      editor.chain().focus().toggleUnderline().run();
    } else {
      applyRawWrapFormatting('<u>', '</u>', tr('Underline'));
    }
  };

  const handleStrike = () => {
    if (isVisualActive && editor) {
      editor.chain().focus().toggleStrike().run();
    } else {
      applyRawWrapFormatting('~~', '~~', tr('strikethrough'));
    }
  };

  const handleInlineCode = () => {
    if (isVisualActive && editor) {
      editor.chain().focus().toggleCode().run();
    } else {
      applyRawWrapFormatting('`', '`', tr('code here'));
    }
  };

  const handleChecklist = () => {
    if (isVisualActive && editor) {
      editor.chain().focus().toggleTaskList().run();
    } else {
      applyRawLinePrefix('- [ ] ', tr('Task to do'));
    }
  };

  const handleBulletList = () => {
    if (isVisualActive && editor) {
      editor.chain().focus().toggleBulletList().run();
    } else {
      applyRawLinePrefix('- ', tr('Bullet point'));
    }
  };

  const handleOrderedList = () => {
    if (isVisualActive && editor) {
      editor.chain().focus().toggleOrderedList().run();
    } else {
      applyRawLinePrefix('1. ', tr('Numbered point'));
    }
  };

  const handleBlockquote = () => {
    if (isVisualActive && editor) {
      editor.chain().focus().toggleBlockquote().run();
    } else {
      applyRawLinePrefix('> ', tr('Quote'));
    }
  };

  const handleCodeBlock = () => {
    if (isVisualActive && editor) {
      editor.chain().focus().toggleCodeBlock().run();
    } else {
      applyRawWrapFormatting('```\n', '\n```', tr('code here'));
    }
  };

  const handleHorizontalRule = () => {
    if (isVisualActive && editor) {
      editor.chain().focus().setHorizontalRule().run();
    } else {
      replaceSelectionText('\n---\n');
    }
  };

  // Inline Link Popover (works cleanly in WKWebView where window.prompt is blocked)
  const openLinkPopover = useCallback(() => {
    setIsTablePickerOpen(false);
    setIsShortcutsOpen(false);
    setIsMathPopoverOpen(false);
    if (viewModeRef.current !== 'markdown' && editor) {
      const existing = (editor.getAttributes('link').href as string | undefined) || '';
      setLinkUrlInput(existing || 'https://');
      setIsLinkPopoverOpen(true);
      requestAnimationFrame(() => {
        linkInputRef.current?.focus();
        linkInputRef.current?.select();
      });
    } else {
      const textarea = textareaRef.current;
      if (!textarea) return;
      const selected = textarea.value.substring(textarea.selectionStart, textarea.selectionEnd).trim();
      if (/^https?:\/\/\S+$/i.test(selected)) {
        const label = tr('link text');
        replaceSelectionText(`[${label}](${selected})`, 1, 1 + label.length);
      } else {
        const label = selected || tr('link text');
        const urlPlaceholder = 'https://';
        replaceSelectionText(
          `[${label}](${urlPlaceholder})`,
          label.length + 3,
          label.length + 3 + urlPlaceholder.length
        );
      }
    }
  }, [editor, replaceSelectionText, tr]);

  openLinkPopoverRef.current = openLinkPopover;

  const handleApplyLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    const raw = linkUrlInput.trim();
    if (!raw || raw === 'https://') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      setIsLinkPopoverOpen(false);
      return;
    }
    const href = /^https?:\/\/|^mailto:/i.test(raw) ? raw : `https://${raw}`;
    if (editor.state.selection.empty) {
      editor
        .chain()
        .focus()
        .insertContent(`<a href="${href}">${href}</a>`)
        .run();
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
    }
    setIsLinkPopoverOpen(false);
  };

  const handleRemoveLink = () => {
    if (!editor) return;
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    setIsLinkPopoverOpen(false);
  };

  // Insert LaTeX Math Formula Popover (Inline $...$ or Display $$...$$)
  const openMathPopover = useCallback(() => {
    setIsTablePickerOpen(false);
    setIsShortcutsOpen(false);
    setIsLinkPopoverOpen(false);
    // Pre-fill with selected text if user highlighted a formula
    let initial = '';
    if (viewModeRef.current !== 'markdown' && editor) {
      const { from, to } = editor.state.selection;
      if (from !== to) {
        initial = editor.state.doc.textBetween(from, to, ' ').trim();
        setMathMode('inline');
      }
    } else if (textareaRef.current) {
      const { selectionStart, selectionEnd, value } = textareaRef.current;
      if (selectionStart !== selectionEnd) {
        initial = value.substring(selectionStart, selectionEnd).trim();
        setMathMode('inline');
      }
    }
    setMathDraft(initial);
    setIsMathPopoverOpen(true);
    requestAnimationFrame(() => {
      mathInputRef.current?.focus();
    });
  }, [editor]);

  openMathPopoverRef.current = openMathPopover;

  const handleInsertMathSnippet = (snippet: string) => {
    const el = mathInputRef.current;
    if (!el) {
      setMathDraft((prev) => prev + snippet);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = mathDraft.slice(0, start) + snippet + mathDraft.slice(end);
    setMathDraft(next);
    requestAnimationFrame(() => {
      el.focus();
      const bracePos = snippet.indexOf('{}');
      const pos = bracePos !== -1 ? start + bracePos + 1 : start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleInsertMath = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = mathDraft
      .trim()
      .replace(/^\$\$|\$\$$/g, '')
      .replace(/^\$|\$$/g, '')
      .trim();
    if (!cleaned) {
      setIsMathPopoverOpen(false);
      return;
    }

    if (viewModeRef.current !== 'markdown' && editor) {
      if (mathMode === 'inline') {
        editor
          .chain()
          .focus()
          .insertContent({ type: 'inlineMath', attrs: { latex: cleaned } })
          .run();
      } else {
        editor
          .chain()
          .focus()
          .insertContent({ type: 'blockMath', attrs: { latex: cleaned } })
          .run();
      }
    } else {
      const mdSnippet =
        mathMode === 'inline' ? `$${cleaned}$` : `\n\n$$${cleaned}$$\n\n`;
      replaceSelectionText(mdSnippet);
    }

    setMathDraft('');
    setIsMathPopoverOpen(false);
    announceStatus(tr('Formula inserted'));
  };

  // Insert Visual Table
  const handleInsertTable = useCallback(
    (rows: number, cols: number) => {
      if (viewModeRef.current !== 'markdown' && editor) {
        // rows = data rows + 1 header row
        editor
          .chain()
          .focus()
          .insertTable({ rows: rows + 1, cols, withHeaderRow: true })
          .run();
        announceStatus(tr('Table inserted'));
      } else {
        const tableMd = generateMarkdownTable(rows, cols, tr('Header'), tr('Cell'));
        const textarea = textareaRef.current;
        const needsLeadingNewlines =
          textarea && textarea.selectionStart > 0 && textarea.value[textarea.selectionStart - 1] !== '\n';
        replaceSelectionText(`${needsLeadingNewlines ? '\n\n' : ''}${tableMd}\n\n`);
        announceStatus(tr('Table inserted'));
      }
      setIsTablePickerOpen(false);
    },
    [editor, replaceSelectionText, tr, announceStatus]
  );

  // Save & Insert Image Blobs (from paste, drag-drop, or file picker)
  const insertImageFiles = useCallback(
    async (files: Blob[]) => {
      const imageBlobs = files.filter((f) => f.type.startsWith('image/'));
      if (imageBlobs.length === 0) return;

      const savedItems: { src: string; alt: string }[] = [];
      for (const blob of imageBlobs) {
        try {
          const url = await saveNoteImage(blob);
          const rawName = (blob as File).name
            ? (blob as File).name.replace(/\.[^.]+$/, '').replace(/[\[\]]/g, '')
            : tr('Image');
          savedItems.push({ src: url, alt: rawName || tr('Image') });
        } catch {
          announceStatus(tr('Failed to save image'));
        }
      }

      if (savedItems.length === 0) return;

      if (viewModeRef.current !== 'markdown' && editor) {
        const nodes = savedItems.map((img) => ({
          type: 'image',
          attrs: { src: img.src, alt: img.alt },
        }));
        editor.chain().focus().insertContent(nodes).run();
        announceStatus(tr('Image saved & inserted'));
      } else {
        const lines = savedItems.map((img) => `![${img.alt}](${img.src})`).join('\n\n');
        const textarea = textareaRef.current;
        const prefix =
          textarea && textarea.selectionStart > 0 && textarea.value[textarea.selectionStart - 1] !== '\n'
            ? '\n\n'
            : '';
        replaceSelectionText(`${prefix}${lines}\n\n`);
        announceStatus(tr('Image saved & inserted'));
      }
    },
    [editor, replaceSelectionText, tr, announceStatus]
  );

  insertImagesRef.current = insertImageFiles;

  // Raw Markdown textarea paste handler
  const handleRawTextareaPaste = useCallback(
    (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const dt = e.clipboardData;
      if (!dt) return;

      const imageBlobs: Blob[] = [];
      if (dt.items) {
        for (let i = 0; i < dt.items.length; i++) {
          const item = dt.items[i];
          if (item.kind === 'file' && item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) imageBlobs.push(file);
          }
        }
      }
      if (imageBlobs.length > 0) {
        e.preventDefault();
        void insertImageFiles(imageBlobs);
        return;
      }

      if (pastePlainNextRef.current) {
        pastePlainNextRef.current = false;
        return;
      }

      const html = dt.getData('text/html');
      const plain = dt.getData('text/plain');
      if (html && shouldConvertHtmlPaste(html, plain)) {
        const converted = htmlToMarkdown(html);
        if (converted) {
          e.preventDefault();
          replaceSelectionText(converted);
          announceStatus(tr('Pasted formatted Markdown'));
        }
      }
    },
    [insertImageFiles, replaceSelectionText, announceStatus, tr]
  );

  // Raw Markdown textarea shortcuts
  const handleRawTextareaKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();

      if (mod && !e.altKey) {
        if (!e.shiftKey && key === 'b') {
          e.preventDefault();
          applyRawWrapFormatting('**', '**', tr('bold text'));
          return;
        }
        if (!e.shiftKey && key === 'i') {
          e.preventDefault();
          applyRawWrapFormatting('*', '*', tr('italic text'));
          return;
        }
        if (e.shiftKey && key === 'x') {
          e.preventDefault();
          applyRawWrapFormatting('~~', '~~', tr('strikethrough'));
          return;
        }
        if (!e.shiftKey && key === 'e') {
          e.preventDefault();
          applyRawWrapFormatting('`', '`', tr('code here'));
          return;
        }
        if (e.shiftKey && key === 'e') {
          e.preventDefault();
          openMathPopover();
          return;
        }
        if (!e.shiftKey && key === 'k') {
          e.preventDefault();
          openLinkPopover();
          return;
        }
        if (!e.shiftKey && (key === '1' || key === '2' || key === '3')) {
          e.preventDefault();
          const lvl = Number(key) as 1 | 2 | 3;
          applyRawLinePrefix('#'.repeat(lvl) + ' ', lvl === 1 ? tr('Heading 1') : lvl === 2 ? tr('Heading 2') : tr('Heading 3'));
          return;
        }
        if (e.shiftKey && (key === '7' || e.code === 'Digit7')) {
          e.preventDefault();
          applyRawLinePrefix('1. ', tr('Numbered point'));
          return;
        }
        if (e.shiftKey && (key === '8' || e.code === 'Digit8')) {
          e.preventDefault();
          applyRawLinePrefix('- ', tr('Bullet point'));
          return;
        }
        if (e.shiftKey && (key === '9' || e.code === 'Digit9')) {
          e.preventDefault();
          applyRawLinePrefix('- [ ] ', tr('Task to do'));
          return;
        }
        if (e.shiftKey && key === 't') {
          e.preventDefault();
          handleInsertTable(3, 3);
          return;
        }
        if (e.shiftKey && key === 'v') {
          pastePlainNextRef.current = true;
          return;
        }
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        const textarea = e.currentTarget;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const val = textarea.value;

        if (start === end && !e.shiftKey) {
          replaceSelectionText('  ');
          return;
        }

        const lineStart = val.lastIndexOf('\n', start - 1) + 1;
        const lineEndIdx = val.indexOf('\n', end);
        const lineEnd = lineEndIdx === -1 ? val.length : lineEndIdx;
        const block = val.substring(lineStart, lineEnd);

        const updated = block
          .split('\n')
          .map((line) => {
            if (e.shiftKey) {
              return line.startsWith('  ') ? line.slice(2) : line.startsWith('\t') ? line.slice(1) : line;
            }
            return `  ${line}`;
          })
          .join('\n');

        replaceSelectionText(updated, 0, updated.length, { start: lineStart, end: lineEnd });
      }
    },
    [applyRawWrapFormatting, applyRawLinePrefix, openLinkPopover, handleInsertTable, replaceSelectionText, tr]
  );

  const handleCopyFullMarkdown = async () => {
    const fullDoc = title.trim() ? `# ${title.trim()}\n\n${content}` : content;
    try {
      await navigator.clipboard.writeText(fullDoc);
      setCopiedMarkdown(true);
      announceStatus(tr('Markdown copied to clipboard'));
      setTimeout(() => setCopiedMarkdown(false), 1800);
    } catch {
      // ignore
    }
  };

  // Drag & Drop images onto editor container
  const handleDragOver = (e: React.DragEvent) => {
    if (Array.from(e.dataTransfer.types).includes('Files')) {
      e.preventDefault();
      setIsDraggingImage(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDraggingImage(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    const files = Array.from(e.dataTransfer.files || []).filter((f) =>
      f.type.startsWith('image/')
    );
    if (files.length > 0) {
      e.preventDefault();
      setIsDraggingImage(false);
      void insertImageFiles(files);
    } else {
      setIsDraggingImage(false);
    }
  };

  if (!note) {
    return (
      <div className="flex-1 h-full bg-[#fbfbfd] dark:bg-[#151517] flex flex-col items-center justify-center text-[#8e8e93] select-none">
        <div className="w-20 h-20 rounded-3xl bg-amber-500/10 dark:bg-amber-500/15 flex items-center justify-center text-amber-500 mb-4 shadow-xs">
          <FolderIcon className="w-10 h-10 opacity-80" />
        </div>
        <p className="text-xl font-bold text-[#1c1c1e] dark:text-[#f2f2f7]">
          {tr('No Note Selected')}
        </p>
        <p className="text-sm text-neutral-400 mt-1 max-w-sm text-center leading-relaxed">
          {tr('Select a note from the column on the left or create a new note to start writing.')}
        </p>
      </div>
    );
  }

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

  // Word & character counts based on rendered plain text when available
  const plainTextForStats = editor ? editor.getText() : content;
  const wordCount = plainTextForStats.trim() ? plainTextForStats.trim().split(/\s+/).length : 0;
  const charCount = plainTextForStats.length;

  const activeBtnClass = (active: boolean) =>
    active
      ? 'bg-[#b85d2b] text-white hover:bg-[#a24f22]'
      : 'hover:bg-neutral-200 dark:hover:bg-neutral-700';

  return (
    <main
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative flex-1 h-full bg-white dark:bg-[#151517] flex flex-col overflow-hidden transition-colors duration-200"
    >
      {/* Hidden native file input for Insert Image toolbar button */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          if (files.length > 0) void insertImageFiles(files);
          e.target.value = '';
        }}
      />

      {/* Drag & Drop Image Overlay */}
      {isDraggingImage && (
        <div className="absolute inset-0 z-50 bg-[#b85d2b]/15 dark:bg-[#b85d2b]/25 backdrop-blur-xs border-2 border-dashed border-[#b85d2b] rounded-2xl m-3 flex flex-col items-center justify-center pointer-events-none">
          <div className="px-6 py-4 rounded-2xl bg-white dark:bg-[#1c1c1e] border border-[#b85d2b] shadow-xl flex items-center space-x-3 text-[#b85d2b] font-bold">
            <Upload className="w-5 h-5" aria-hidden="true" />
            <span>{tr('Drop image to insert into note')}</span>
          </div>
        </div>
      )}

      {/* Top Action Bar */}
      <div className="h-14 px-5 md:px-8 flex items-center justify-between border-b border-[#e3e3e8]/70 dark:border-[#2e2e32]/70 bg-white/80 dark:bg-[#151517]/80 backdrop-blur-md shrink-0 gap-2">
        {/* Breadcrumbs & Folder Selector */}
        <div className="relative flex items-center space-x-2 text-sm text-[#8e8e93] min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsFolderPickerOpen(!isFolderPickerOpen);
            }}
            className="flex items-center space-x-2 hover:text-[#1c1c1e] dark:hover:text-[#f2f2f7] py-1.5 px-2.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors min-w-0"
          >
            <FolderIcon className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-sm text-[#1c1c1e] dark:text-[#f2f2f7] truncate">
              {breadcrumbFolders.map((f) => trDynamic(f.name)).join(' › ') || tr('Uncategorized')}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-400 shrink-0" aria-hidden="true" />
          </button>

          {/* Move to Folder Dropdown */}
          {isFolderPickerOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute left-0 top-11 z-40 w-64 bg-white dark:bg-[#252528] rounded-2xl shadow-2xl border border-neutral-200 dark:border-neutral-700 py-2 max-h-72 overflow-y-auto"
            >
              <div className="px-3.5 py-1 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                {tr('Move Note To Folder')}
              </div>
              {folders.map((f) => {
                const pathNames = getBreadcrumbs(f.id)
                  .map((i) => trDynamic(i.name))
                  .join(' › ');
                const isCurrent = f.id === note.folderId;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      onMoveFolder(note.id, f.id);
                      setIsFolderPickerOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-sm flex items-center justify-between hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${
                      isCurrent
                        ? 'font-bold text-amber-600 dark:text-amber-400'
                        : 'text-neutral-700 dark:text-neutral-300'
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

        {/* Right Tools (Visual / Split / Markdown Switcher, Save Status, Pin, Delete) */}
        <div className="flex items-center space-x-2.5 text-sm shrink-0">
          <div className="flex items-center p-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700">
            <button
              type="button"
              onClick={() => setViewMode('visual')}
              aria-pressed={viewMode === 'visual'}
              className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                viewMode === 'visual'
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr('Visual')}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('split')}
              aria-pressed={viewMode === 'split'}
              title={`${tr('Toggle Split View')} (⌘\\)`}
              className={`hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                viewMode === 'split'
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr('Split')}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('markdown')}
              aria-pressed={viewMode === 'markdown'}
              title={`${tr('Toggle Markdown Source')} (⌘⇧M)`}
              className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                viewMode === 'markdown'
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr('Markdown')}</span>
            </button>
          </div>

          {/* Auto-save indicator */}
          <div className="flex items-center space-x-1.5 text-xs text-[#8e8e93]">
            {saveStatus === 'saved' ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-hidden="true" />
                <span className="hidden lg:inline font-medium">{tr('Saved')}</span>
              </>
            ) : (
              <span className="text-amber-500 font-medium animate-pulse">{tr('Saving...')}</span>
            )}
          </div>

          <div className="h-5 w-[1px] bg-neutral-200 dark:bg-neutral-800" />

          {/* Pin Toggle */}
          <button
            type="button"
            onClick={() => onTogglePin(note.id)}
            aria-label={note.isPinned ? tr('Unpin Note') : tr('Pin Note')}
            title={note.isPinned ? tr('Unpin Note') : tr('Pin Note')}
            className={`p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${
              note.isPinned
                ? 'text-amber-500'
                : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
            }`}
          >
            <Pin className={`w-4.5 h-4.5 ${note.isPinned ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>

          {/* Delete Note */}
          <button
            type="button"
            onClick={() => {
              if (confirm(tr('Delete this note?'))) {
                onDeleteNote(note.id);
              }
            }}
            aria-label={tr('Delete Note')}
            title={tr('Delete Note')}
            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-neutral-400 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Accessible Formatting Toolbar */}
      <div className="relative px-5 md:px-8 py-2 border-b border-[#e3e3e8]/50 dark:border-[#2e2e32]/50 bg-[#fafafc] dark:bg-[#19191b] shrink-0">
        <div
          ref={toolbarRef}
          role="toolbar"
          aria-label={tr('Text formatting')}
          {...({ focusgroup: 'toolbar wrap' } as Record<string, unknown>)}
          className="flex items-center flex-wrap gap-0.5 text-neutral-600 dark:text-neutral-400 text-sm"
        >
          {/* Headings Group */}
          <div role="group" aria-label={tr('Headings')} className="flex items-center space-x-0.5">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleHeading(1)}
              aria-label={tr('Heading 1')}
              aria-pressed={isVisualActive && Boolean(editorState?.h1)}
              title={`${tr('Heading 1')} (⌘1)`}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${activeBtnClass(
                isVisualActive && Boolean(editorState?.h1)
              )}`}
            >
              <Heading1 className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleHeading(2)}
              aria-label={tr('Heading 2')}
              aria-pressed={isVisualActive && Boolean(editorState?.h2)}
              title={`${tr('Heading 2')} (⌘2)`}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${activeBtnClass(
                isVisualActive && Boolean(editorState?.h2)
              )}`}
            >
              <Heading2 className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleHeading(3)}
              aria-label={tr('Heading 3')}
              aria-pressed={isVisualActive && Boolean(editorState?.h3)}
              title={`${tr('Heading 3')} (⌘3)`}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${activeBtnClass(
                isVisualActive && Boolean(editorState?.h3)
              )}`}
            >
              <Heading3 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <span
            role="separator"
            aria-orientation="vertical"
            className="h-4 border-l border-neutral-300 dark:border-neutral-700 mx-1.5"
          />

          {/* Inline Style Group */}
          <div role="group" aria-label={tr('Inline style')} className="flex items-center space-x-0.5">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleBold}
              aria-label={tr('Bold (Cmd+B)')}
              aria-pressed={isVisualActive && Boolean(editorState?.bold)}
              title={tr('Bold (Cmd+B)')}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${activeBtnClass(
                isVisualActive && Boolean(editorState?.bold)
              )}`}
            >
              <Bold className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleItalic}
              aria-label={tr('Italic (Cmd+I)')}
              aria-pressed={isVisualActive && Boolean(editorState?.italic)}
              title={tr('Italic (Cmd+I)')}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${activeBtnClass(
                isVisualActive && Boolean(editorState?.italic)
              )}`}
            >
              <Italic className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleUnderline}
              aria-label={tr('Underline (Cmd+U)')}
              aria-pressed={isVisualActive && Boolean(editorState?.underline)}
              title={tr('Underline (Cmd+U)')}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${activeBtnClass(
                isVisualActive && Boolean(editorState?.underline)
              )}`}
            >
              <Underline className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleStrike}
              aria-label={tr('Strikethrough (Cmd+Shift+X)')}
              aria-pressed={isVisualActive && Boolean(editorState?.strike)}
              title={tr('Strikethrough (Cmd+Shift+X)')}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${activeBtnClass(
                isVisualActive && Boolean(editorState?.strike)
              )}`}
            >
              <Strikethrough className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleInlineCode}
              aria-label={tr('Inline Code (Cmd+E)')}
              aria-pressed={isVisualActive && Boolean(editorState?.code)}
              title={tr('Inline Code (Cmd+E)')}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${activeBtnClass(
                isVisualActive && Boolean(editorState?.code)
              )}`}
            >
              <Code className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation();
                openLinkPopover();
              }}
              aria-label={tr('Link (Cmd+K)')}
              aria-pressed={isVisualActive && Boolean(editorState?.link)}
              title={tr('Link (Cmd+K)')}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${activeBtnClass(
                (isVisualActive && Boolean(editorState?.link)) || isLinkPopoverOpen
              )}`}
            >
              <Link2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <span
            role="separator"
            aria-orientation="vertical"
            className="h-4 border-l border-neutral-300 dark:border-neutral-700 mx-1.5"
          />

          {/* Lists & Blocks Group */}
          <div role="group" aria-label={tr('Lists & blocks')} className="flex items-center space-x-0.5">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleChecklist}
              aria-label={tr('Checklist Item')}
              aria-pressed={isVisualActive && Boolean(editorState?.taskList)}
              title={`${tr('Checklist Item')} (⌘⇧9)`}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${
                isVisualActive && editorState?.taskList
                  ? 'bg-[#b85d2b] text-white'
                  : 'hover:bg-neutral-200 dark:hover:bg-neutral-700 text-[#b85d2b] dark:text-[#e58958]'
              }`}
            >
              <CheckSquare className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleBulletList}
              aria-label={tr('Bullet List')}
              aria-pressed={isVisualActive && Boolean(editorState?.bulletList)}
              title={`${tr('Bullet List')} (⌘⇧8)`}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${activeBtnClass(
                isVisualActive && Boolean(editorState?.bulletList)
              )}`}
            >
              <List className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleOrderedList}
              aria-label={tr('Numbered List')}
              aria-pressed={isVisualActive && Boolean(editorState?.orderedList)}
              title={`${tr('Numbered List')} (⌘⇧7)`}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${activeBtnClass(
                isVisualActive && Boolean(editorState?.orderedList)
              )}`}
            >
              <ListOrdered className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleBlockquote}
              aria-label={tr('Quote Block')}
              aria-pressed={isVisualActive && Boolean(editorState?.blockquote)}
              title={tr('Quote Block')}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${activeBtnClass(
                isVisualActive && Boolean(editorState?.blockquote)
              )}`}
            >
              <Quote className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleCodeBlock}
              aria-label={tr('Code Block')}
              aria-pressed={isVisualActive && Boolean(editorState?.codeBlock)}
              title={tr('Code Block')}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${activeBtnClass(
                isVisualActive && Boolean(editorState?.codeBlock)
              )}`}
            >
              <FileCode2 className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleHorizontalRule}
              aria-label={tr('Horizontal Divider')}
              title={tr('Horizontal Divider')}
              className="p-1.5 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors flex items-center justify-center"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <span
            role="separator"
            aria-orientation="vertical"
            className="h-4 border-l border-neutral-300 dark:border-neutral-700 mx-1.5"
          />

          {/* Rich Inserts & Tools */}
          <div role="group" aria-label={tr('Insert & tools')} className="flex items-center space-x-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsShortcutsOpen(false);
                setIsLinkPopoverOpen(false);
                setIsMathPopoverOpen(false);
                setIsTablePickerOpen((v) => !v);
              }}
              aria-label={tr('Insert Table (Cmd+Shift+T)')}
              aria-expanded={isTablePickerOpen}
              title={tr('Insert Table (Cmd+Shift+T)')}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${
                isTablePickerOpen || (isVisualActive && editorState?.inTable)
                  ? 'bg-[#b85d2b] text-white'
                  : 'hover:bg-neutral-200 dark:hover:bg-neutral-700 text-[#b85d2b] dark:text-[#e58958]'
              }`}
            >
              <Table2 className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label={tr('Insert Image')}
              title={`${tr('Insert Image')} (⌘V)`}
              className="p-1.5 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors text-[#b85d2b] dark:text-[#e58958] flex items-center justify-center"
            >
              <ImagePlus className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation();
                if (isMathPopoverOpen) {
                  setIsMathPopoverOpen(false);
                } else {
                  openMathPopover();
                }
              }}
              aria-label={tr('Insert Math Formula (Cmd+Shift+E)')}
              aria-expanded={isMathPopoverOpen}
              title={tr('Insert Math Formula (Cmd+Shift+E)')}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${
                isMathPopoverOpen
                  ? 'bg-[#b85d2b] text-white'
                  : 'hover:bg-neutral-200 dark:hover:bg-neutral-700 text-[#b85d2b] dark:text-[#e58958]'
              }`}
            >
              <Sigma className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleCopyFullMarkdown}
              aria-label={tr('Copy Markdown')}
              title={tr('Copy Markdown')}
              className="p-1.5 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors flex items-center justify-center"
            >
              {copiedMarkdown ? (
                <Check className="w-4 h-4 text-emerald-500" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsTablePickerOpen(false);
                setIsLinkPopoverOpen(false);
                setIsMathPopoverOpen(false);
                setIsShortcutsOpen((v) => !v);
              }}
              aria-label={tr('Keyboard Shortcuts')}
              aria-expanded={isShortcutsOpen}
              title={tr('Keyboard Shortcuts')}
              className={`p-1.5 rounded-lg transition-colors flex items-center justify-center ${
                isShortcutsOpen
                  ? 'bg-[#b85d2b] text-white'
                  : 'hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              <Keyboard className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Inline Link Editor Popover */}
        {isLinkPopoverOpen && (
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleApplyLink}
            className="absolute left-5 md:left-8 top-12 z-40 p-3 rounded-2xl bg-white dark:bg-[#222226] border border-neutral-300 dark:border-neutral-700 shadow-2xl flex items-center gap-2 w-80 max-w-[calc(100vw-2rem)]"
          >
            <input
              ref={linkInputRef}
              type="url"
              value={linkUrlInput}
              onChange={(e) => setLinkUrlInput(e.target.value)}
              placeholder={tr('Paste URL (https://...)')}
              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#f4f4f6] dark:bg-[#151517] border border-neutral-300 dark:border-neutral-700 text-xs text-black dark:text-white outline-none caret-[#b85d2b]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-[#b85d2b] hover:bg-[#a24f22] text-white text-xs font-bold shrink-0"
            >
              {tr('Apply')}
            </button>
            {editorState?.link && (
              <button
                type="button"
                onClick={handleRemoveLink}
                className="px-2 py-1.5 rounded-lg text-xs text-red-500 hover:bg-red-500/10 font-semibold shrink-0"
              >
                {tr('Remove')}
              </button>
            )}
          </form>
        )}

        {/* Insert LaTeX Math Formula Popover */}
        {isMathPopoverOpen && (
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleInsertMath}
            className="absolute left-5 md:left-8 top-12 z-40 p-4 rounded-2xl bg-white dark:bg-[#222226] border border-neutral-300 dark:border-neutral-700 shadow-2xl w-96 max-w-[calc(100vw-2rem)] space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
                {tr('Math Formula (LaTeX)')}
              </span>
              <div className="flex items-center p-0.5 rounded-lg bg-[#f4f4f6] dark:bg-[#151517] border border-neutral-300 dark:border-neutral-700 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setMathMode('inline')}
                  className={`px-2 py-0.5 rounded-md transition-colors ${
                    mathMode === 'inline'
                      ? 'bg-[#b85d2b] text-white'
                      : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                  }`}
                >
                  {tr('Inline')} ($...$)
                </button>
                <button
                  type="button"
                  onClick={() => setMathMode('block')}
                  className={`px-2 py-0.5 rounded-md transition-colors ${
                    mathMode === 'block'
                      ? 'bg-[#b85d2b] text-white'
                      : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                  }`}
                >
                  {tr('Block')} ($$...$$)
                </button>
              </div>
            </div>

            <textarea
              ref={mathInputRef}
              rows={2}
              value={mathDraft}
              onChange={(e) => setMathDraft(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleInsertMath();
                } else if (e.key === 'Enter' && mathMode === 'inline' && !e.shiftKey) {
                  e.preventDefault();
                  handleInsertMath();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  setIsMathPopoverOpen(false);
                }
              }}
              placeholder={tr('e.g. \\frac{\\$400}{216 \\text{ horas}} \\approx \\$1.85')}
              className="w-full px-3 py-2 rounded-xl bg-[#f4f4f6] dark:bg-[#151517] border border-neutral-300 dark:border-neutral-700 font-mono text-xs text-black dark:text-white outline-none caret-[#b85d2b] resize-y"
            />

            <div className="flex items-center flex-wrap gap-1">
              {MATH_QUICK_SNIPPETS.map((item) => (
                <button
                  key={item.snippet}
                  type="button"
                  onClick={() => handleInsertMathSnippet(item.snippet)}
                  className="px-2 py-0.5 rounded-md bg-[#f4f4f6] dark:bg-[#27272a] hover:bg-[#b85d2b] hover:text-white text-xs font-mono font-semibold text-neutral-700 dark:text-neutral-200 transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="px-3 py-2.5 rounded-xl bg-[#fafafc] dark:bg-[#151517] border border-neutral-200 dark:border-neutral-800 overflow-x-auto min-h-[2.75rem] flex items-center justify-center">
              {mathDraft.trim() ? (
                <div ref={mathPreviewRef} className="text-center" />
              ) : (
                <span className="text-xs text-neutral-400 font-mono">
                  {tr('Live math preview')}
                </span>
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsMathPopoverOpen(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                {tr('Cancel')}
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-[#b85d2b] hover:bg-[#a24f22] text-white text-xs font-bold"
              >
                {tr('Insert Formula')}
              </button>
            </div>
          </form>
        )}

        {/* Visual Table Dimensions Picker Popover */}
        {isTablePickerOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute left-5 md:left-8 top-12 z-40 p-4 rounded-2xl bg-white dark:bg-[#222226] border border-neutral-300 dark:border-neutral-700 shadow-2xl space-y-3 w-64"
          >
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-neutral-700 dark:text-neutral-200">
                {tr('Select table dimensions')}
              </span>
              <span className="font-black text-[#b85d2b]">
                {hoverTableDims.rows} × {hoverTableDims.cols}
              </span>
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {Array.from({ length: 6 }, (_, r) =>
                Array.from({ length: 6 }, (_, c) => {
                  const rowNum = r + 1;
                  const colNum = c + 1;
                  const active = rowNum <= hoverTableDims.rows && colNum <= hoverTableDims.cols;
                  return (
                    <button
                      key={`${rowNum}-${colNum}`}
                      type="button"
                      onMouseEnter={() => setHoverTableDims({ rows: rowNum, cols: colNum })}
                      onFocus={() => setHoverTableDims({ rows: rowNum, cols: colNum })}
                      onClick={() => handleInsertTable(rowNum, colNum)}
                      aria-label={tr('Insert table ({rows} × {cols})', { rows: rowNum, cols: colNum })}
                      className={`h-7 w-7 rounded-md border transition-colors ${
                        active
                          ? 'bg-[#b85d2b] border-[#b85d2b]'
                          : 'bg-[#f4f4f6] dark:bg-[#18181b] border-neutral-300 dark:border-neutral-700'
                      }`}
                    />
                  );
                })
              )}
            </div>

            <button
              type="button"
              onClick={() => handleInsertTable(hoverTableDims.rows, hoverTableDims.cols)}
              className="w-full py-2 rounded-xl bg-[#b85d2b] hover:bg-[#a24f22] text-white text-xs font-bold transition-colors"
            >
              {tr('Insert table ({rows} × {cols})', {
                rows: hoverTableDims.rows,
                cols: hoverTableDims.cols,
              })}
            </button>
          </div>
        )}

        {/* Keyboard Shortcuts Cheatsheet Popover */}
        {isShortcutsOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute right-5 md:right-8 top-12 z-40 p-4 rounded-2xl bg-white dark:bg-[#222226] border border-neutral-300 dark:border-neutral-700 shadow-2xl w-80 max-w-[calc(100vw-2rem)] space-y-2.5"
          >
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b] border-b border-neutral-200 dark:border-neutral-700 pb-2">
              {tr('Keyboard Shortcuts')}
            </div>
            <div className="space-y-1.5 text-xs">
              {[
                { label: tr('Bold'), keys: '⌘ B' },
                { label: tr('Italic'), keys: '⌘ I' },
                { label: tr('Underline'), keys: '⌘ U' },
                { label: tr('Strikethrough'), keys: '⌘ ⇧ X' },
                { label: tr('Inline Code'), keys: '⌘ E' },
                { label: tr('Insert Link'), keys: '⌘ K' },
                { label: `${tr('Heading 1')} / 2 / 3`, keys: '⌘ 1 / 2 / 3' },
                { label: tr('Checklist Item'), keys: '⌘ ⇧ 9' },
                { label: tr('Bullet List'), keys: '⌘ ⇧ 8' },
                { label: tr('Numbered List'), keys: '⌘ ⇧ 7' },
                { label: tr('Insert Table'), keys: '⌘ ⇧ T' },
                { label: tr('Math Formula (LaTeX)'), keys: '⌘ ⇧ E' },
                { label: tr('Paste Image'), keys: '⌘ V' },
                { label: tr('Paste Plain Text'), keys: '⌘ ⇧ V' },
                { label: tr('Indent / Outdent'), keys: 'Tab / ⇧ Tab' },
                { label: tr('Toggle Split View'), keys: '⌘ \\' },
                { label: tr('Toggle Markdown Source'), keys: '⌘ ⇧ M' },
              ].map((sc) => (
                <div key={sc.keys} className="flex items-center justify-between py-0.5">
                  <span className="text-neutral-700 dark:text-neutral-300 font-medium">
                    {sc.label}
                  </span>
                  <kbd className="px-2 py-0.5 rounded-md bg-[#f4f4f6] dark:bg-[#151517] border border-neutral-300 dark:border-neutral-700 font-mono font-bold text-[11px] text-neutral-800 dark:text-neutral-200">
                    {sc.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Contextual Table Controls Bar (appears automatically when cursor is inside a table) */}
      {isVisualActive && editor && editorState?.inTable && (
        <div
          role="group"
          aria-label={tr('Table tools')}
          className="px-5 md:px-8 py-1.5 border-b border-[#e3e3e8]/60 dark:border-[#2e2e32]/60 bg-[#b85d2b]/8 dark:bg-[#b85d2b]/15 flex items-center flex-wrap gap-1.5 text-xs shrink-0"
        >
          <span className="font-mono font-bold uppercase tracking-wider text-[#b85d2b] mr-1">
            {tr('Table tools')}:
          </span>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor.chain().focus().addRowAfter().run()}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white dark:bg-[#222226] border border-neutral-300 dark:border-neutral-700 hover:border-[#b85d2b] font-semibold transition-colors"
          >
            <Plus className="w-3 h-3" aria-hidden="true" />
            <span>{tr('Add row')}</span>
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor.chain().focus().deleteRow().run()}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white dark:bg-[#222226] border border-neutral-300 dark:border-neutral-700 hover:border-red-500 hover:text-red-500 font-semibold transition-colors"
          >
            <Minus className="w-3 h-3" aria-hidden="true" />
            <span>{tr('Remove row')}</span>
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor.chain().focus().addColumnAfter().run()}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white dark:bg-[#222226] border border-neutral-300 dark:border-neutral-700 hover:border-[#b85d2b] font-semibold transition-colors"
          >
            <Plus className="w-3 h-3" aria-hidden="true" />
            <span>{tr('Add column')}</span>
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor.chain().focus().deleteColumn().run()}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white dark:bg-[#222226] border border-neutral-300 dark:border-neutral-700 hover:border-red-500 hover:text-red-500 font-semibold transition-colors"
          >
            <Minus className="w-3 h-3" aria-hidden="true" />
            <span>{tr('Remove column')}</span>
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor.chain().focus().deleteTable().run()}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white dark:bg-[#222226] border border-red-300 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-500 hover:text-white font-semibold transition-colors ml-auto"
          >
            <Trash2 className="w-3 h-3" aria-hidden="true" />
            <span>{tr('Delete table')}</span>
          </button>
        </div>
      )}

      {/* Live Screen-Reader & Visual Status Toast */}
      <div
        role="status"
        aria-live="polite"
        className={
          statusMessage
            ? 'px-6 py-1.5 bg-[#b85d2b]/10 dark:bg-[#b85d2b]/20 border-b border-[#b85d2b]/30 text-xs font-mono font-bold text-[#b85d2b] dark:text-[#f09b6c] flex items-center justify-between shrink-0'
            : 'sr-only'
        }
      >
        {statusMessage}
      </div>

      {/* Main Editor Canvas: Visual (Live WYSIWYG), Split (Visual + Markdown), or Markdown Source */}
      {viewMode === 'split' ? (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#e3e3e8]/70 dark:divide-[#2e2e32]/70 overflow-hidden">
          {/* Left Pane: Live Visual Rich Editor */}
          <div className="h-full overflow-y-auto px-6 sm:px-8 py-8">
            <div className="max-w-2xl mx-auto space-y-5">
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-400 select-none">
                <span>{formatDetailedDate(note.updatedAt, languageMeta.locale)}</span>
                <span className="font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
                  {tr('Visual')}
                </span>
              </div>
              <input
                type="text"
                placeholder={tr('Title')}
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    editor?.commands.focus('start');
                  }
                }}
                className="w-full text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1c1c1e] dark:text-[#f2f2f7] placeholder-neutral-300 dark:placeholder-neutral-700 outline-none focus:outline-none focus-visible:outline-none caret-[#b85d2b] bg-transparent"
              />
              <EditorContent editor={editor} />
            </div>
          </div>

          {/* Right Pane: Live Markdown Source */}
          <div className="h-full overflow-y-auto px-6 sm:px-8 py-8 bg-[#fbfbfd] dark:bg-[#121214]">
            <div className="max-w-2xl mx-auto space-y-5">
              <div className="flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b] select-none">
                <span className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tr('Markdown')}</span>
                </span>
              </div>
              <textarea
                ref={textareaRef}
                placeholder={placeholderText}
                value={content}
                onChange={(e) => handleRawMarkdownChange(e.target.value)}
                onKeyDown={handleRawTextareaKeyDown}
                onPaste={handleRawTextareaPaste}
                className="w-full h-[calc(100vh-260px)] min-h-[460px] resize-none text-sm leading-[1.8] text-[#1c1c1e] dark:text-[#e5e5ea] placeholder-neutral-300 dark:placeholder-neutral-700 outline-none focus:outline-none focus-visible:outline-none caret-[#b85d2b] bg-transparent font-mono"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-6 sm:px-12 md:px-16 lg:px-24 py-10">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Note Date Header */}
            <div className="text-xs font-semibold text-neutral-400 select-none">
              {formatDetailedDate(note.updatedAt, languageMeta.locale)}
            </div>

            {/* Title Input */}
            <input
              type="text"
              placeholder={tr('Title')}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (viewMode === 'visual') editor?.commands.focus('start');
                  else textareaRef.current?.focus();
                }
              }}
              className="w-full text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#1c1c1e] dark:text-[#f2f2f7] placeholder-neutral-300 dark:placeholder-neutral-700 outline-none focus:outline-none focus-visible:outline-none caret-[#b85d2b] bg-transparent"
            />

            {viewMode === 'visual' ? (
              <EditorContent editor={editor} />
            ) : (
              <textarea
                ref={textareaRef}
                placeholder={placeholderText}
                value={content}
                onChange={(e) => handleRawMarkdownChange(e.target.value)}
                onKeyDown={handleRawTextareaKeyDown}
                onPaste={handleRawTextareaPaste}
                className="w-full h-[calc(100vh-340px)] min-h-[460px] resize-none text-base lg:text-lg leading-[1.8] text-[#1c1c1e] dark:text-[#e5e5ea] placeholder-neutral-300 dark:placeholder-neutral-700 outline-none focus:outline-none focus-visible:outline-none caret-[#b85d2b] bg-transparent font-mono"
              />
            )}
          </div>
        </div>
      )}

      {/* Footer Status Bar */}
      <div className="h-10 px-6 md:px-8 border-t border-[#e3e3e8]/70 dark:border-[#2e2e32]/70 flex items-center justify-between text-xs text-[#8e8e93] bg-[#fafafc] dark:bg-[#161618] select-none shrink-0">
        <div className="flex items-center space-x-2 min-w-0">
          <span className="font-medium text-neutral-600 dark:text-neutral-400">
            {tr('Haru Notes')}
          </span>
          <span>•</span>
          <span className="truncate">
            {currentFolder ? trDynamic(currentFolder.name) : tr('Folder')}
          </span>
        </div>
        <div className="flex items-center space-x-4 shrink-0">
          <span>{tr('{n} words', { n: wordCount })}</span>
          <span>{tr('{n} characters', { n: charCount })}</span>
        </div>
      </div>
    </main>
  );
};
