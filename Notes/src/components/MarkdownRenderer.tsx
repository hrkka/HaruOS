import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Plus, Minus, ZoomIn, X } from 'lucide-react';
import { isSafeImageSrc, resolveNoteImageUrl } from '../services/imageStore';
import { useI18n } from '../i18n/I18nContext';

interface MarkdownRendererProps {
  content: string;
  onToggleChecklistLine?: (lineIndex: number) => void;
  onReplaceLineRange?: (startLine: number, endLine: number, newLines: string[]) => void;
}

// ============================================================================
// SAFE IMAGE COMPONENT (supports haruos://, haru-img:// IndexedDB, data:, https:)
// ============================================================================
const NoteImage: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const { tr } = useI18n();
  const [resolvedUrl, setResolvedUrl] = useState<string>(() =>
    src.startsWith('haru-img://') ? '' : src
  );
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let active = true;
    if (src.startsWith('haru-img://')) {
      resolveNoteImageUrl(src).then((url) => {
        if (active) setResolvedUrl(url);
      });
    } else {
      setResolvedUrl(src);
    }
    return () => {
      active = false;
    };
  }, [src]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isLightboxOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isLightboxOpen && dialog.open) {
      dialog.close();
    }
  }, [isLightboxOpen]);

  if (!isSafeImageSrc(src)) {
    return null;
  }

  return (
    <>
      <figure className="my-4 group relative inline-block max-w-full">
        {resolvedUrl ? (
          <div className="relative rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 shadow-xs">
            <img
              src={resolvedUrl}
              alt={alt || tr('Image')}
              loading="lazy"
              onClick={() => setIsLightboxOpen(true)}
              className="max-h-[480px] max-w-full object-contain cursor-zoom-in block"
            />
            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              aria-label={tr('Zoom image')}
              title={tr('Zoom image')}
              className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-2.5 right-2.5 p-2 rounded-xl bg-black/70 text-white hover:bg-black/90"
            >
              <ZoomIn className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="h-32 w-64 rounded-2xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 animate-pulse" />
        )}
        {alt && alt !== 'Image' && (
          <figcaption className="text-xs font-mono text-neutral-500 dark:text-neutral-400 mt-1.5">
            {alt}
          </figcaption>
        )}
      </figure>

      <dialog
        ref={dialogRef}
        onClose={() => setIsLightboxOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setIsLightboxOpen(false);
        }}
        {...({ closedby: 'any' } as Record<string, unknown>)}
        className="haru-dialog"
      >
        {isLightboxOpen && resolvedUrl && (
          <div className="relative max-w-[92vw] max-h-[90dvh] p-2 rounded-2xl bg-black/90 border border-neutral-800 shadow-2xl">
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              aria-label={tr('Close')}
              className="absolute top-3 right-3 p-2 rounded-full bg-black/75 text-white hover:bg-[#b85d2b] transition-colors z-10"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
            <img
              src={resolvedUrl}
              alt={alt || tr('Image')}
              className="max-w-[88vw] max-h-[84dvh] object-contain rounded-xl block"
            />
          </div>
        )}
      </dialog>
    </>
  );
};

// ============================================================================
// SAFE INLINE MARKDOWN PARSER (zero innerHTML / pure React JSX)
// ============================================================================
function isSafeLink(url: string): boolean {
  const lower = url.trim().toLowerCase();
  return (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    lower.startsWith('mailto:')
  );
}

function renderInline(text: string, keyPrefix = 'in'): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let remaining = text;
  let idx = 0;

  // Combined inline token regex ordered by precedence:
  // 1. Inline code: `...`
  // 2. Image: ![alt](src)
  // 3. Link: [label](url)
  // 4. Bold + Italic: ***...***
  // 5. Bold: **...** or __...__
  // 6. Strikethrough: ~~...~~
  // 7. Italic: *...* or _..._
  const tokenRegex =
    /(`[^`\n]+`|!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*\*([^*\n]+)\*\*\*|\*\*([^*\n]+)\*\*|__([^_\n]+)__|~~([^~\n]+)~~|\*([^*\n]+)\*|_([^_\n]+)_)/;

  while (remaining.length > 0) {
    const match = tokenRegex.exec(remaining);
    if (!match) {
      nodes.push(remaining);
      break;
    }

    if (match.index > 0) {
      nodes.push(remaining.slice(0, match.index));
    }

    const full = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (full.startsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 font-mono text-[0.86em] text-[#b85d2b] dark:text-[#e58958]"
        >
          {full.slice(1, -1)}
        </code>
      );
    } else if (full.startsWith('![')) {
      const alt = match[2] || '';
      const src = match[3] || '';
      nodes.push(<NoteImage key={key} src={src} alt={alt} />);
    } else if (full.startsWith('[')) {
      const label = match[4] || '';
      const href = match[5] || '';
      if (isSafeLink(href)) {
        nodes.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#b85d2b] dark:text-[#e58958] underline decoration-[#b85d2b]/50 underline-offset-2 hover:decoration-[#b85d2b] font-medium"
          >
            {renderInline(label, key)}
          </a>
        );
      } else {
        nodes.push(label);
      }
    } else if (full.startsWith('***')) {
      nodes.push(
        <strong key={key} className="font-extrabold italic">
          {renderInline(match[6], key)}
        </strong>
      );
    } else if (full.startsWith('**') || full.startsWith('__')) {
      const inner = match[7] ?? match[8] ?? '';
      nodes.push(
        <strong key={key} className="font-extrabold text-[#111113] dark:text-white">
          {renderInline(inner, key)}
        </strong>
      );
    } else if (full.startsWith('~~')) {
      nodes.push(
        <del key={key} className="line-through text-neutral-400 dark:text-neutral-500">
          {renderInline(match[9], key)}
        </del>
      );
    } else if (full.startsWith('*') || full.startsWith('_')) {
      const inner = match[10] ?? match[11] ?? '';
      nodes.push(
        <em key={key} className="italic">
          {renderInline(inner, key)}
        </em>
      );
    }

    remaining = remaining.slice(match.index + full.length);
  }

  return nodes;
}

// ============================================================================
// INTERACTIVE GFM TABLE BLOCK (Follows Modern Web Guidance responsive-table)
// ============================================================================
interface ParsedTable {
  headers: string[];
  alignments: ('left' | 'center' | 'right')[];
  rows: string[][];
  startLine: number;
  endLine: number;
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let current = '';
  for (let i = 0; i < trimmed.length; i++) {
    if (trimmed[i] === '\\' && trimmed[i + 1] === '|') {
      current += '|';
      i++;
    } else if (trimmed[i] === '|') {
      cells.push(current.trim());
      current = '';
    } else {
      current += trimmed[i];
    }
  }
  cells.push(current.trim());
  return cells;
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|') && !trimmed.includes('-')) return false;
  const cells = splitTableRow(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

function parseAlignments(line: string): ('left' | 'center' | 'right')[] {
  return splitTableRow(line).map((c) => {
    const t = c.trim();
    if (t.startsWith(':') && t.endsWith(':')) return 'center';
    if (t.endsWith(':')) return 'right';
    return 'left';
  });
}

function serializeTableToMarkdown(
  headers: string[],
  alignments: ('left' | 'center' | 'right')[],
  rows: string[][]
): string[] {
  const esc = (s: string) => s.replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim();
  const sep = headers.map((_, idx) => {
    const a = alignments[idx] || 'left';
    if (a === 'center') return ':---:';
    if (a === 'right') return '---:';
    return '---';
  });
  return [
    `| ${headers.map(esc).join(' | ')} |`,
    `| ${sep.join(' | ')} |`,
    ...rows.map((r) => `| ${headers.map((_, ci) => esc(r[ci] || '')).join(' | ')} |`),
  ];
}

const InteractiveMarkdownTable: React.FC<{
  table: ParsedTable;
  onReplaceLineRange?: (startLine: number, endLine: number, newLines: string[]) => void;
}> = ({ table, onReplaceLineRange }) => {
  const { tr } = useI18n();
  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);
  const [draftValue, setDraftValue] = useState('');

  const commitCell = (row: number, col: number, value: string) => {
    if (!onReplaceLineRange) return;
    const nextHeaders = [...table.headers];
    const nextRows = table.rows.map((r) => [...r]);

    if (row === -1) {
      nextHeaders[col] = value;
    } else if (nextRows[row]) {
      while (nextRows[row].length < nextHeaders.length) nextRows[row].push('');
      nextRows[row][col] = value;
    }

    onReplaceLineRange(
      table.startLine,
      table.endLine,
      serializeTableToMarkdown(nextHeaders, table.alignments, nextRows)
    );
    setEditingCell(null);
  };

  const handleAddRow = () => {
    if (!onReplaceLineRange) return;
    const emptyRow = Array.from({ length: table.headers.length }, () => '');
    const nextRows = [...table.rows, emptyRow];
    onReplaceLineRange(
      table.startLine,
      table.endLine,
      serializeTableToMarkdown(table.headers, table.alignments, nextRows)
    );
  };

  const handleRemoveRow = () => {
    if (!onReplaceLineRange || table.rows.length <= 1) return;
    const nextRows = table.rows.slice(0, -1);
    onReplaceLineRange(
      table.startLine,
      table.endLine,
      serializeTableToMarkdown(table.headers, table.alignments, nextRows)
    );
  };

  const handleAddCol = () => {
    if (!onReplaceLineRange || table.headers.length >= 10) return;
    const nextHeaders = [...table.headers, `${tr('Header')} ${table.headers.length + 1}`];
    const nextAligns: ('left' | 'center' | 'right')[] = [...table.alignments, 'left'];
    const nextRows = table.rows.map((r) => [...r, '']);
    onReplaceLineRange(
      table.startLine,
      table.endLine,
      serializeTableToMarkdown(nextHeaders, nextAligns, nextRows)
    );
  };

  const handleRemoveCol = () => {
    if (!onReplaceLineRange || table.headers.length <= 1) return;
    const nextHeaders = table.headers.slice(0, -1);
    const nextAligns = table.alignments.slice(0, -1);
    const nextRows = table.rows.map((r) => r.slice(0, -1));
    onReplaceLineRange(
      table.startLine,
      table.endLine,
      serializeTableToMarkdown(nextHeaders, nextAligns, nextRows)
    );
  };

  const alignClass = (idx: number) => {
    const a = table.alignments[idx] || 'left';
    if (a === 'center') return 'text-center';
    if (a === 'right') return 'text-right';
    return 'text-left';
  };

  return (
    <div className="my-5 space-y-2 group">
      <div
        tabIndex={0}
        role="region"
        aria-label={tr('Note table')}
        className="haru-table-wrapper rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#18181b] shadow-xs"
      >
        <table className="w-full text-sm border-separate border-spacing-0">
          <thead className="sticky top-0 z-10 bg-[#f4f4f6] dark:bg-[#222226]">
            <tr>
              {table.headers.map((header, ci) => {
                const isEditing = editingCell?.row === -1 && editingCell?.col === ci;
                return (
                  <th
                    key={ci}
                    scope="col"
                    onClick={() => {
                      if (!onReplaceLineRange || isEditing) return;
                      setEditingCell({ row: -1, col: ci });
                      setDraftValue(header);
                    }}
                    className={`px-4 py-3 font-mono font-bold text-xs uppercase tracking-wider text-neutral-700 dark:text-neutral-200 border-b border-neutral-200 dark:border-neutral-800 ${
                      ci > 0 ? 'border-l border-neutral-200/80 dark:border-neutral-800' : ''
                    } ${alignClass(ci)} ${onReplaceLineRange ? 'cursor-text hover:bg-neutral-200/60 dark:hover:bg-neutral-800' : ''}`}
                  >
                    {isEditing ? (
                      <input
                        type="text"
                        autoFocus
                        value={draftValue}
                        onChange={(e) => setDraftValue(e.target.value)}
                        onBlur={() => commitCell(-1, ci, draftValue)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitCell(-1, ci, draftValue);
                          if (e.key === 'Escape') setEditingCell(null);
                        }}
                        className="w-full bg-white dark:bg-[#111113] px-2 py-0.5 rounded-md text-xs font-mono text-black dark:text-white border border-[#b85d2b] outline-none"
                      />
                    ) : (
                      renderInline(header, `th-${ci}`)
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, ri) => (
              <tr
                key={ri}
                className="hover:bg-neutral-50/90 dark:hover:bg-neutral-900/60 transition-colors"
              >
                {table.headers.map((headerLabel, ci) => {
                  const val = row[ci] || '';
                  const isEditing = editingCell?.row === ri && editingCell?.col === ci;
                  return (
                    <td
                      key={ci}
                      data-label={headerLabel}
                      onClick={() => {
                        if (!onReplaceLineRange || isEditing) return;
                        setEditingCell({ row: ri, col: ci });
                        setDraftValue(val);
                      }}
                      className={`px-4 py-2.5 text-sm text-[#1c1c1e] dark:text-[#e5e5ea] border-b border-neutral-200/70 dark:border-neutral-800/70 align-top ${
                        ci > 0 ? 'border-l border-neutral-200/70 dark:border-neutral-800/70' : ''
                      } ${alignClass(ci)} ${onReplaceLineRange ? 'cursor-text' : ''}`}
                    >
                      {isEditing ? (
                        <input
                          type="text"
                          autoFocus
                          value={draftValue}
                          onChange={(e) => setDraftValue(e.target.value)}
                          onBlur={() => commitCell(ri, ci, draftValue)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitCell(ri, ci, draftValue);
                            if (e.key === 'Escape') setEditingCell(null);
                          }}
                          className="w-full bg-white dark:bg-[#111113] px-2 py-0.5 rounded-md text-sm text-black dark:text-white border border-[#b85d2b] outline-none"
                        />
                      ) : val ? (
                        renderInline(val, `td-${ri}-${ci}`)
                      ) : (
                        <span className="text-neutral-300 dark:text-neutral-700 select-none">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Interactive Table Controls */}
      {onReplaceLineRange && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
          <button
            type="button"
            onClick={handleAddRow}
            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-200 dark:border-neutral-800 hover:border-[#b85d2b] hover:text-[#b85d2b] transition-colors"
          >
            <Plus className="w-3 h-3" aria-hidden="true" />
            <span>{tr('Add row')}</span>
          </button>
          {table.rows.length > 1 && (
            <button
              type="button"
              onClick={handleRemoveRow}
              className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-200 dark:border-neutral-800 hover:border-red-500 hover:text-red-500 transition-colors"
            >
              <Minus className="w-3 h-3" aria-hidden="true" />
              <span>{tr('Remove row')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleAddCol}
            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-200 dark:border-neutral-800 hover:border-[#b85d2b] hover:text-[#b85d2b] transition-colors"
          >
            <Plus className="w-3 h-3" aria-hidden="true" />
            <span>{tr('Add column')}</span>
          </button>
          {table.headers.length > 1 && (
            <button
              type="button"
              onClick={handleRemoveCol}
              className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-200 dark:border-neutral-800 hover:border-red-500 hover:text-red-500 transition-colors"
            >
              <Minus className="w-3 h-3" aria-hidden="true" />
              <span>{tr('Remove column')}</span>
            </button>
          )}
          <span className="ml-auto hidden sm:inline text-neutral-400">
            {tr('Click any cell to edit')}
          </span>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// FENCED CODE BLOCK WITH COPY BUTTON
// ============================================================================
const CodeBlockView: React.FC<{ language: string; code: string }> = ({ language, code }) => {
  const { tr } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="my-4 rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-[#f6f6f8] dark:bg-[#111114] shadow-xs">
      <div className="px-4 py-2 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs font-mono text-neutral-500 dark:text-neutral-400">
        <span className="uppercase font-bold">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg hover:bg-neutral-200/70 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">{tr('Copied')}</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr('Copy')}</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm font-mono leading-relaxed text-[#1c1c1e] dark:text-[#e5e5ea]">
        <code>{code}</code>
      </pre>
    </div>
  );
};

// ============================================================================
// MAIN BLOCK-LEVEL GFM MARKDOWN RENDERER
// ============================================================================
export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  onToggleChecklistLine,
  onReplaceLineRange,
}) => {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // 1. Fenced code block ```
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const start = i;
      i++;
      const codeLines: string[] = [];
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++; // skip closing ```
      elements.push(
        <CodeBlockView key={`code-${start}`} language={lang} code={codeLines.join('\n')} />
      );
      continue;
    }

    // 2. GFM Pipe Table (Header row + separator row + optional data rows)
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparatorLine(lines[i + 1])
    ) {
      const startLine = i;
      const headers = splitTableRow(line);
      const alignments = parseAlignments(lines[i + 1]);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim() !== '' && lines[i].includes('|')) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      const endLine = i - 1;
      elements.push(
        <InteractiveMarkdownTable
          key={`table-${startLine}`}
          table={{ headers, alignments, rows, startLine, endLine }}
          onReplaceLineRange={onReplaceLineRange}
        />
      );
      continue;
    }

    // 3. Standalone Image line ![alt](src)
    const imgMatch = line.trim().match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (imgMatch) {
      elements.push(<NoteImage key={`img-${i}`} alt={imgMatch[1]} src={imgMatch[2]} />);
      i++;
      continue;
    }

    // 4. Interactive Checklist Line
    const checklistMatch = line.match(/^(\s*)- \[([ xX])\] (.*)$/);
    if (checklistMatch) {
      const lineIdx = i;
      const indentLevel = Math.floor(checklistMatch[1].length / 2);
      const isChecked = checklistMatch[2].toLowerCase() === 'x';
      const itemText = checklistMatch[3];
      elements.push(
        <div
          key={`chk-${lineIdx}`}
          style={{ paddingLeft: `${indentLevel * 20}px` }}
          onClick={() => onToggleChecklistLine?.(lineIdx)}
          className="flex items-start space-x-3 cursor-pointer group py-1"
        >
          <div
            className={`w-5 h-5 mt-1 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
              isChecked
                ? 'bg-[#b85d2b] border-[#b85d2b] text-white shadow-xs'
                : 'border-neutral-300 dark:border-neutral-600 group-hover:border-[#b85d2b]'
            }`}
          >
            {isChecked && <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />}
          </div>
          <span
            className={`flex-1 transition-all ${
              isChecked
                ? 'line-through text-neutral-400 dark:text-neutral-500'
                : 'text-[#1c1c1e] dark:text-[#e5e5ea]'
            }`}
          >
            {renderInline(itemText, `chk-${lineIdx}`)}
          </span>
        </div>
      );
      i++;
      continue;
    }

    // 5. Headings # - ######
    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const headingClasses: Record<number, string> = {
        1: 'text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 pt-4 pb-1.5 border-b border-neutral-200/80 dark:border-neutral-800',
        2: 'text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 pt-3 pb-1',
        3: 'text-lg sm:text-xl font-bold tracking-tight text-neutral-800 dark:text-neutral-200 pt-2',
        4: 'text-base sm:text-lg font-bold text-neutral-800 dark:text-neutral-200 pt-2',
        5: 'text-sm sm:text-base font-bold text-neutral-700 dark:text-neutral-300 pt-1.5',
        6: 'text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 pt-1.5',
      };
      elements.push(
        React.createElement(
          `h${level}`,
          { key: `h-${i}`, className: headingClasses[level] },
          renderInline(text, `h-${i}`)
        )
      );
      i++;
      continue;
    }

    // 6. Bullet item (- or *)
    const bulletMatch = line.match(/^(\s*)[-*]\s+(.*)$/);
    if (bulletMatch) {
      const indentLevel = Math.floor(bulletMatch[1].length / 2);
      elements.push(
        <div
          key={`ul-${i}`}
          style={{ paddingLeft: `${indentLevel * 20 + 8}px` }}
          className="flex items-start space-x-3"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#b85d2b] mt-3 shrink-0" />
          <span className="flex-1">{renderInline(bulletMatch[2], `ul-${i}`)}</span>
        </div>
      );
      i++;
      continue;
    }

    // 7. Numbered list item
    const numMatch = line.match(/^(\s*)(\d+)\.\s+(.*)$/);
    if (numMatch) {
      const indentLevel = Math.floor(numMatch[1].length / 2);
      elements.push(
        <div
          key={`ol-${i}`}
          style={{ paddingLeft: `${indentLevel * 20 + 8}px` }}
          className="flex items-start space-x-2.5"
        >
          <span className="font-mono font-bold text-[#b85d2b] shrink-0">{numMatch[2]}.</span>
          <span className="flex-1">{renderInline(numMatch[3], `ol-${i}`)}</span>
        </div>
      );
      i++;
      continue;
    }

    // 8. Blockquote
    if (line.startsWith('> ')) {
      const quoteStart = i;
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <blockquote
          key={`bq-${quoteStart}`}
          className="border-l-4 border-[#b85d2b] pl-4 py-2 my-3 italic text-neutral-700 dark:text-neutral-300 bg-[#b85d2b]/5 dark:bg-[#b85d2b]/10 rounded-r-xl space-y-1"
        >
          {quoteLines.map((ql, qi) => (
            <p key={qi}>{renderInline(ql, `bq-${quoteStart}-${qi}`)}</p>
          ))}
        </blockquote>
      );
      continue;
    }

    // 9. Horizontal Rule
    if (/^(\s*)(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      elements.push(<hr key={`hr-${i}`} className="my-6 border-neutral-200 dark:border-neutral-800" />);
      i++;
      continue;
    }

    // 10. Empty line
    if (!line.trim()) {
      elements.push(<div key={`sp-${i}`} className="h-3" />);
      i++;
      continue;
    }

    // 11. Normal Paragraph (with full inline Markdown support!)
    elements.push(
      <p key={`p-${i}`} className="leading-[1.8]">
        {renderInline(line, `p-${i}`)}
      </p>
    );
    i++;
  }

  return <div className="space-y-2">{elements}</div>;
};
