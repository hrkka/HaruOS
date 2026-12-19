import React, { useEffect, useRef, useState } from 'react';
import { Node, mergeAttributes, nodeInputRule } from '@tiptap/core';
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from '@tiptap/react';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { MATH_QUICK_SNIPPETS, renderKatexIntoElement } from '../../utils/mathRender';

// ---------------------------------------------------------------------------
// Inline Math React NodeView ($...$)
// ---------------------------------------------------------------------------
const InlineMathNodeView: React.FC<NodeViewProps> = ({
  node,
  updateAttributes,
  deleteNode,
  selected,
}) => {
  const { tr } = useI18n();
  const latex = String(node.attrs.latex || '');
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(latex);
  const renderRef = useRef<HTMLSpanElement>(null);
  const previewRef = useRef<HTMLSpanElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(latex);
  }, [latex]);

  useEffect(() => {
    renderKatexIntoElement(renderRef.current, latex, false);
  }, [latex, isEditing]);

  useEffect(() => {
    if (isEditing) {
      renderKatexIntoElement(previewRef.current, draft, false);
    }
  }, [draft, isEditing]);

  const openEditor = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDraft(latex);
    setIsEditing(true);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  };

  const commit = () => {
    const trimmed = draft.trim();
    if (!trimmed) {
      deleteNode();
      return;
    }
    updateAttributes({ latex: trimmed });
    setIsEditing(false);
  };

  return (
    <NodeViewWrapper
      as="span"
      className="relative inline-block align-baseline mx-0.5"
      contentEditable={false}
    >
      <span
        role="button"
        tabIndex={0}
        onClick={openEditor}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setDraft(latex);
            setIsEditing(true);
            requestAnimationFrame(() => inputRef.current?.focus());
          }
        }}
        title={tr('Click to edit LaTeX formula')}
        className={`inline-flex items-center px-1.5 py-0.5 rounded-md cursor-pointer transition-colors haru-math-inline ${
          selected || isEditing
            ? 'bg-[#b85d2b]/15 ring-1 ring-[#b85d2b]'
            : 'hover:bg-[#b85d2b]/10'
        }`}
      >
        <span ref={renderRef} />
      </span>

      {isEditing && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute left-0 top-full mt-1.5 z-50 w-80 max-w-[calc(100vw-2rem)] p-3 rounded-2xl bg-white dark:bg-[#222226] border border-neutral-300 dark:border-neutral-700 shadow-2xl space-y-2.5"
        >
          <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
            <span>{tr('Inline Math (LaTeX)')}</span>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              aria-label={tr('Close')}
              className="p-0.5 rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commit();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setIsEditing(false);
              }
            }}
            placeholder={tr('e.g. E = mc^2 or \\frac{a}{b}')}
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#f4f4f6] dark:bg-[#151517] border border-neutral-300 dark:border-neutral-700 font-mono text-xs text-black dark:text-white outline-none caret-[#b85d2b]"
          />

          <div className="px-2.5 py-2 rounded-lg bg-[#fafafc] dark:bg-[#18181b] border border-neutral-200 dark:border-neutral-800 overflow-x-auto min-h-[2rem] flex items-center">
            <span ref={previewRef} className="text-sm" />
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              onClick={deleteNode}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-red-500 hover:bg-red-500/10 font-semibold"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr('Remove')}</span>
            </button>
            <button
              type="button"
              onClick={commit}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#b85d2b] hover:bg-[#a24f22] text-white text-xs font-bold"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr('Apply')}</span>
            </button>
          </div>
        </div>
      )}
    </NodeViewWrapper>
  );
};

// ---------------------------------------------------------------------------
// Block Display Math React NodeView ($$...$$)
// ---------------------------------------------------------------------------
const BlockMathNodeView: React.FC<NodeViewProps> = ({
  node,
  updateAttributes,
  deleteNode,
  selected,
}) => {
  const { tr } = useI18n();
  const latex = String(node.attrs.latex || '');
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(latex);
  const renderRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setDraft(latex);
  }, [latex]);

  useEffect(() => {
    renderKatexIntoElement(renderRef.current, latex, true);
  }, [latex, isEditing]);

  useEffect(() => {
    if (isEditing) {
      renderKatexIntoElement(previewRef.current, draft, true);
    }
  }, [draft, isEditing]);

  const openEditor = () => {
    setDraft(latex);
    setIsEditing(true);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const commit = () => {
    const trimmed = draft.trim();
    if (!trimmed) {
      deleteNode();
      return;
    }
    updateAttributes({ latex: trimmed });
    setIsEditing(false);
  };

  const insertSnippet = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      setDraft((prev) => prev + snippet);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = draft.slice(0, start) + snippet + draft.slice(end);
    setDraft(next);
    requestAnimationFrame(() => {
      el.focus();
      const bracePos = snippet.indexOf('{}');
      const pos = bracePos !== -1 ? start + bracePos + 1 : start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  return (
    <NodeViewWrapper className="my-4 block select-none" contentEditable={false}>
      {!isEditing ? (
        <div
          role="button"
          tabIndex={0}
          onClick={openEditor}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openEditor();
            }
          }}
          title={tr('Click to edit LaTeX formula')}
          className={`group relative px-4 py-3.5 rounded-2xl border transition-colors cursor-pointer overflow-x-auto haru-math-block ${
            selected
              ? 'border-[#b85d2b] bg-[#b85d2b]/8 dark:bg-[#b85d2b]/15'
              : 'border-neutral-200/80 dark:border-neutral-800 bg-[#fafafc] dark:bg-[#1a1a1d] hover:border-[#b85d2b]/60'
          }`}
        >
          <div ref={renderRef} className="text-center min-h-[2rem]" />
          <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openEditor();
              }}
              aria-label={tr('Edit formula')}
              title={tr('Edit formula')}
              className="p-1.5 rounded-lg bg-white/90 dark:bg-[#27272a]/90 border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:text-[#b85d2b]"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                deleteNode();
              }}
              aria-label={tr('Remove')}
              title={tr('Remove')}
              className="p-1.5 rounded-lg bg-white/90 dark:bg-[#27272a]/90 border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:text-red-500"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={(e) => e.stopPropagation()}
          className="p-4 rounded-2xl bg-white dark:bg-[#1e1e22] border-2 border-[#b85d2b] shadow-xl space-y-3"
        >
          <div className="flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-[#b85d2b]">
            <span>{tr('Display Math (LaTeX)')}</span>
            <span className="text-[11px] font-normal text-neutral-400">⌘↵</span>
          </div>

          <textarea
            ref={textareaRef}
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                commit();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setIsEditing(false);
              }
            }}
            placeholder={tr('e.g. \\frac{\\$400}{216 \\text{ horas}} \\approx \\$1.85')}
            className="w-full px-3 py-2 rounded-xl bg-[#f4f4f6] dark:bg-[#141417] border border-neutral-300 dark:border-neutral-700 font-mono text-sm text-black dark:text-white outline-none caret-[#b85d2b] resize-y"
          />

          <div className="flex items-center flex-wrap gap-1">
            {MATH_QUICK_SNIPPETS.map((item) => (
              <button
                key={item.snippet}
                type="button"
                onClick={() => insertSnippet(item.snippet)}
                className="px-2 py-0.5 rounded-md bg-[#f4f4f6] dark:bg-[#27272a] hover:bg-[#b85d2b] hover:text-white text-xs font-mono font-semibold text-neutral-700 dark:text-neutral-200 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="px-4 py-3 rounded-xl bg-[#fafafc] dark:bg-[#151517] border border-neutral-200 dark:border-neutral-800 overflow-x-auto min-h-[3rem]">
            <div ref={previewRef} className="text-center" />
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={deleteNode}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-red-500 hover:bg-red-500/10 font-semibold"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr('Remove')}</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                {tr('Cancel')}
              </button>
              <button
                type="button"
                onClick={commit}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#b85d2b] hover:bg-[#a24f22] text-white text-xs font-bold"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tr('Apply')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </NodeViewWrapper>
  );
};

// ---------------------------------------------------------------------------
// TipTap Node Definitions
// ---------------------------------------------------------------------------
export const InlineMath = Node.create({
  name: 'inlineMath',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      latex: {
        default: '',
        parseHTML: (el) => el.getAttribute('data-latex') || el.textContent || '',
        renderHTML: (attrs) => ({ 'data-latex': attrs.latex }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-type="inline-math"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes({ 'data-type': 'inline-math' }, HTMLAttributes)];
  },

  addInputRules() {
    return [
      nodeInputRule({
        // Matches $formula$ while ignoring $$ and currency like $100 and $200, and allowing \$ inside
        find: /(?<!\\|\$)\$(?!\s)((?:\\\$|[^$\n])+?)(?<!\s)\$(?!\$|\d)$/,
        type: this.type,
        getAttributes: (match) => ({ latex: match[1].trim() }),
      }),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(InlineMathNodeView);
  },
});

export const BlockMath = Node.create({
  name: 'blockMath',
  group: 'block',
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      latex: {
        default: '',
        parseHTML: (el) => el.getAttribute('data-latex') || el.textContent || '',
        renderHTML: (attrs) => ({ 'data-latex': attrs.latex }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="block-math"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes({ 'data-type': 'block-math' }, HTMLAttributes)];
  },

  addInputRules() {
    return [
      nodeInputRule({
        find: /\$\$(?!\s)((?:\\\$|[^$\n])+?)(?<!\s)\$\$$/,
        type: this.type,
        getAttributes: (match) => ({ latex: match[1].trim() }),
      }),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(BlockMathNodeView);
  },
});
