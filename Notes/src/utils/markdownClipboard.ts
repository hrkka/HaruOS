/**
 * Safe, zero-dependency HTML <-> GFM Markdown + LaTeX Math conversion utilities.
 * - Uses native Document.parseHTML() when available (Sanitizer API), falling back
 *   to a detached DOMParser document whose nodes are strictly walked and serialized
 *   to plain Markdown text (never inserted into the live DOM).
 * - Provides XSS-safe GFM Markdown + LaTeX ($...$, $$...$$, \(...\), \[...\]) ->
 *   TipTap-compatible HTML conversion (all raw text and attributes are HTML-escaped
 *   and URLs are protocol-checked).
 */

function parseSafeHtmlDocument(rawHtml: string): Document {
  const docStatic = Document as unknown as {
    parseHTML?: (html: string) => Document;
  };
  if (typeof docStatic.parseHTML === 'function') {
    return docStatic.parseHTML(rawHtml);
  }
  return new DOMParser().parseFromString(rawHtml, 'text/html');
}

function isSafeLinkHref(href: string): boolean {
  const trimmed = href.trim().toLowerCase();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('#')
  );
}

function isSafeMediaSrc(src: string): boolean {
  const trimmed = src.trim().toLowerCase();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('haruos://') ||
    trimmed.startsWith('haru-img://') ||
    trimmed.startsWith('blob:')
  );
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeTableCell(text: string): string {
  return text.replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim();
}

function wrapInlinePerLine(text: string, marker: string): string {
  if (!text.trim()) return text;
  if (!text.includes('\n')) {
    const lead = text.match(/^\s*/)?.[0] || '';
    const trail = text.match(/\s*$/)?.[0] || '';
    return `${lead}${marker}${text.trim()}${marker}${trail}`;
  }
  return text
    .split('\n')
    .map((line) => {
      if (!line.trim()) return line;
      const lead = line.match(/^\s*/)?.[0] || '';
      const trail = line.match(/\s*$/)?.[0] || '';
      return `${lead}${marker}${line.trim()}${marker}${trail}`;
    })
    .join('\n');
}

function tableElementToMarkdown(table: HTMLElement): string {
  const rows = Array.from(table.querySelectorAll('tr'));
  if (rows.length === 0) return '';

  const matrix: string[][] = rows.map((tr) =>
    Array.from(tr.children)
      .filter((el) => el.tagName === 'TH' || el.tagName === 'TD')
      .map((cell) => escapeTableCell(serializeChildren(cell)))
  );

  const maxCols = Math.max(...matrix.map((r) => r.length), 0);
  if (maxCols === 0) return '';

  const normalized = matrix.map((r) => {
    const padded = [...r];
    while (padded.length < maxCols) padded.push('');
    return padded;
  });

  const header = normalized[0];
  const separator = Array.from({ length: maxCols }, () => '---');
  const body = normalized.slice(1);

  const lines = [
    `| ${header.join(' | ')} |`,
    `| ${separator.join(' | ')} |`,
    ...body.map((r) => `| ${r.join(' | ')} |`),
  ];

  return `\n\n${lines.join('\n')}\n\n`;
}

function serializeList(listEl: HTMLElement, ordered: boolean, depth: number): string {
  const indent = '  '.repeat(depth);
  const items = Array.from(listEl.children).filter((el) => el.tagName === 'LI');
  let index = 1;

  const lines = items.map((li) => {
    const isTipTapTask = li.getAttribute('data-type') === 'taskItem';
    const directCheckbox = li.querySelector(':scope > input[type="checkbox"]') as HTMLInputElement | null;
    const labelCheckbox = li.querySelector(':scope > label input[type="checkbox"]') as HTMLInputElement | null;
    const isTask = isTipTapTask || Boolean(directCheckbox) || Boolean(labelCheckbox);
    const isChecked = isTipTapTask
      ? li.getAttribute('data-checked') === 'true'
      : Boolean((directCheckbox || labelCheckbox)?.checked);

    const nestedLists: string[] = [];
    const inlineParts: string[] = [];

    const walkListItemChildren = (parent: Element) => {
      Array.from(parent.childNodes).forEach((child) => {
        if (child.nodeType === Node.ELEMENT_NODE) {
          const el = child as HTMLElement;
          const tag = el.tagName.toUpperCase();
          if (tag === 'INPUT' && (el as HTMLInputElement).type === 'checkbox') {
            return;
          }
          if (isTipTapTask && tag === 'LABEL') {
            return;
          }
          if (isTipTapTask && tag === 'DIV') {
            walkListItemChildren(el);
            return;
          }
          if (tag === 'UL') {
            nestedLists.push(serializeList(el, false, depth + 1));
            return;
          }
          if (tag === 'OL') {
            nestedLists.push(serializeList(el, true, depth + 1));
            return;
          }
        }
        inlineParts.push(serializeNode(child, depth));
      });
    };

    walkListItemChildren(li);

    const content = inlineParts.join('').replace(/\n+/g, ' ').trim();
    let prefix: string;
    if (isTask) {
      prefix = isChecked ? '- [x] ' : '- [ ] ';
    } else if (ordered) {
      prefix = `${index++}. `;
    } else {
      prefix = '- ';
    }

    const nestedBlock = nestedLists.length > 0 ? `\n${nestedLists.join('\n')}` : '';
    return `${indent}${prefix}${content}${nestedBlock}`;
  });

  return lines.join('\n');
}

function serializeChildren(el: Element, listDepth = 0): string {
  return Array.from(el.childNodes)
    .map((node) => serializeNode(node, listDepth))
    .join('');
}

function extractTexAnnotation(el: HTMLElement): string | null {
  const ann = el.querySelector('annotation[encoding="application/x-tex"]');
  if (ann && ann.textContent?.trim()) {
    return ann.textContent.trim();
  }
  return null;
}

function serializeNode(node: Node, listDepth = 0): string {
  if (node.nodeType === Node.TEXT_NODE) {
    const raw = node.textContent || '';
    return raw.replace(/\u00a0/g, ' ');
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const el = node as HTMLElement;
  const tag = el.tagName.toUpperCase();

  // Drop non-content tags
  if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'OBJECT', 'META', 'LINK', 'HEAD'].includes(tag)) {
    return '';
  }

  // Haru TipTap Math nodes
  const dataType = el.getAttribute('data-type');
  if (dataType === 'inline-math') {
    const tex = (el.getAttribute('data-latex') || el.textContent || '').trim();
    return tex ? `$${tex}$` : '';
  }
  if (dataType === 'block-math') {
    const tex = (el.getAttribute('data-latex') || el.textContent || '').trim();
    if (!tex) return '';
    return tex.includes('\n') ? `\n\n$$\n${tex}\n$$\n\n` : `\n\n$$${tex}$$\n\n`;
  }

  // External KaTeX / MathML HTML copied from ChatGPT, Notion, Wikipedia, etc.
  if (el.classList.contains('katex-display')) {
    const tex = extractTexAnnotation(el);
    if (tex) {
      return tex.includes('\n') ? `\n\n$$\n${tex}\n$$\n\n` : `\n\n$$${tex}$$\n\n`;
    }
  }
  if (el.classList.contains('katex')) {
    const tex = extractTexAnnotation(el);
    if (tex) {
      return `$${tex}$`;
    }
  }
  if (tag === 'MATH') {
    const tex = extractTexAnnotation(el);
    if (tex) {
      const isDisplay = el.getAttribute('display') === 'block';
      return isDisplay ? `\n\n$$${tex}$$\n\n` : `$${tex}$`;
    }
  }

  switch (tag) {
    case 'H1':
    case 'H2':
    case 'H3':
    case 'H4':
    case 'H5':
    case 'H6': {
      const level = Number(tag.slice(1));
      const text = serializeChildren(el).trim();
      return text ? `\n\n${'#'.repeat(level)} ${text}\n\n` : '';
    }
    case 'P': {
      const text = serializeChildren(el);
      if (!text.trim()) return '';
      return `\n\n${text.replace(/^\n+|\n+$/g, '')}\n\n`;
    }
    case 'BR':
      return '\n';
    case 'HR':
      return '\n\n---\n\n';
    case 'STRONG':
    case 'B':
      return wrapInlinePerLine(serializeChildren(el), '**');
    case 'EM':
    case 'I':
      return wrapInlinePerLine(serializeChildren(el), '*');
    case 'DEL':
    case 'S':
    case 'STRIKE':
      return wrapInlinePerLine(serializeChildren(el), '~~');
    case 'CODE': {
      if (el.parentElement?.tagName.toUpperCase() === 'PRE') {
        return el.textContent || '';
      }
      const text = el.textContent || '';
      if (!text) return '';
      return text.includes('`') ? `\`\` ${text} \`\`` : `\`${text}\``;
    }
    case 'PRE': {
      const codeEl = el.querySelector('code');
      const rawCode = (codeEl ? codeEl.textContent : el.textContent) || '';
      const langClass = codeEl?.className || el.className || '';
      const langMatch = langClass.match(/(?:language-|lang-)([\w-]+)/i);
      const lang = langMatch ? langMatch[1] : '';
      return `\n\n\`\`\`${lang}\n${rawCode.replace(/\n$/, '')}\n\`\`\`\n\n`;
    }
    case 'BLOCKQUOTE': {
      const inner = serializeChildren(el).trim();
      if (!inner) return '';
      const quoted = inner
        .split('\n')
        .map((line) => `> ${line}`)
        .join('\n');
      return `\n\n${quoted}\n\n`;
    }
    case 'UL':
      return `\n\n${serializeList(el, false, listDepth)}\n\n`;
    case 'OL':
      return `\n\n${serializeList(el, true, listDepth)}\n\n`;
    case 'A': {
      const href = el.getAttribute('href') || '';
      const label = serializeChildren(el).trim();
      if (!href || !isSafeLinkHref(href)) return label;
      if (!label || label === href) return href;
      return `[${label}](${href})`;
    }
    case 'IMG': {
      const src = el.getAttribute('data-haru-src') || el.getAttribute('src') || '';
      const alt = (el.getAttribute('alt') || 'Image').replace(/[\[\]]/g, '');
      if (!src || !isSafeMediaSrc(src)) return '';
      return `\n\n![${alt}](${src})\n\n`;
    }
    case 'TABLE':
      return tableElementToMarkdown(el);
    case 'DIV':
    case 'SECTION':
    case 'ARTICLE':
    case 'HEADER':
    case 'FOOTER':
    case 'MAIN': {
      const inner = serializeChildren(el, listDepth);
      if (!inner.trim()) return '';
      return `\n${inner}\n`;
    }
    default:
      return serializeChildren(el, listDepth);
  }
}

export function htmlToMarkdown(rawHtml: string): string {
  const doc = parseSafeHtmlDocument(rawHtml);
  const raw = serializeChildren(doc.body);
  return raw
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Inline LaTeX math matcher: supports \$ inside math, rejects currency like "$100 and $200"
const INLINE_DOLLAR_MATH_RE = /(?<!\\|\$)\$(?!\s)((?:\\\$|[^$\n])+?)(?<!\s)\$(?!\$|\d)/;

/**
 * Checks whether a plain text string contains intentional Markdown or LaTeX math syntax.
 */
export function looksLikeMarkdown(plainText: string): boolean {
  if (!plainText || !plainText.trim()) return false;
  return (
    /(^|\n)#{1,6}\s+\S/.test(plainText) ||
    /\*\*[^*\n]+?\*\*/.test(plainText) ||
    /__[^_\n]+?__/.test(plainText) ||
    /~~[^~\n]+?~~/.test(plainText) ||
    /(^|\n)\|[^|\n]+\|\s*\n\|[\s:|-]+\|/.test(plainText) ||
    /(^|\n)```/.test(plainText) ||
    /(^|\n)\s*[-*]\s\[[ xX]\]\s/.test(plainText) ||
    /(^|\n)\s*[-*]\s+\S/.test(plainText) ||
    /(^|\n)\s*\d+\.\s+\S/.test(plainText) ||
    /(^|\n)>\s+\S/.test(plainText) ||
    /!\[[^\]]*\]\([^)\s]+\)/.test(plainText) ||
    /\[[^\]]+\]\(https?:\/\/[^)\s]+\)/.test(plainText) ||
    /`[^`\n]+`/.test(plainText) ||
    /\$\$[\s\S]+?\$\$/.test(plainText) ||
    /\\\[[\s\S]+?\\\]/.test(plainText) ||
    /\\\([^\n]+?\\\)/.test(plainText) ||
    INLINE_DOLLAR_MATH_RE.test(plainText)
  );
}

/**
 * Decides whether HTML clipboard data contains genuine rich structure that
 * should be converted to Markdown, vs. raw plain text / code copied from an editor.
 */
export function shouldConvertHtmlPaste(html: string, plainText: string): boolean {
  if (!html || !html.trim()) return false;
  if (looksLikeMarkdown(plainText)) return false;

  return /<(h[1-6]|strong|b|em|i|del|s|ul|ol|li|table|thead|tbody|tr|th|td|blockquote|pre|code|a\s+href|img\s+src|hr|math)\b|class="[^"]*katex/i.test(
    html
  );
}

// ---------------------------------------------------------------------------
// XSS-Safe GFM Markdown + LaTeX Math -> TipTap-Compatible HTML Converter
// ---------------------------------------------------------------------------

function parseMarkdownInlineToHtml(text: string): string {
  // Prioritize inline code and LaTeX math FIRST so underscores/asterisks inside formulas are never mangled
  const pattern =
    /(`([^`]+)`|\$\$(?!\s)((?:\\\$|[^$\n])+?)(?<!\s)\$\$|\\\(([^\n]+?)\\\)|(?<!\\|\$)\$(?!\s)((?:\\\$|[^$\n])+?)(?<!\s)\$(?!\$|\d)|!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*\*([\s\S]+?)\*\*\*|\*\*([^*\n]+?)\*\*|__([^_\n]+?)__|~~([^~\n]+?)~~|\*([^*\n]+?)\*|_([^_\n]+?)_)/g;

  let out = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      out += escapeHtml(text.slice(lastIndex, match.index));
    }

    if (match[2] !== undefined) {
      // Inline code
      out += `<code>${escapeHtml(match[2])}</code>`;
    } else if (match[3] !== undefined) {
      // Inline $$...$$ math
      out += `<span data-type="inline-math" data-latex="${escapeHtml(match[3].trim())}"></span>`;
    } else if (match[4] !== undefined) {
      // Inline \(...\) math
      out += `<span data-type="inline-math" data-latex="${escapeHtml(match[4].trim())}"></span>`;
    } else if (match[5] !== undefined) {
      // Inline $...$ math
      out += `<span data-type="inline-math" data-latex="${escapeHtml(match[5].trim())}"></span>`;
    } else if (match[6] !== undefined && match[7] !== undefined) {
      // Image
      const alt = escapeHtml(match[6]);
      const src = match[7].trim();
      if (isSafeMediaSrc(src)) {
        out += `<img src="${escapeHtml(src)}" alt="${alt}" />`;
      } else {
        out += escapeHtml(match[0]);
      }
    } else if (match[8] !== undefined && match[9] !== undefined) {
      // Link
      const label = parseMarkdownInlineToHtml(match[8]);
      const href = match[9].trim();
      if (isSafeLinkHref(href)) {
        out += `<a href="${escapeHtml(href)}">${label}</a>`;
      } else {
        out += label;
      }
    } else if (match[10] !== undefined) {
      // Bold + Italic
      out += `<strong><em>${parseMarkdownInlineToHtml(match[10])}</em></strong>`;
    } else if (match[11] !== undefined) {
      // Bold **
      out += `<strong>${parseMarkdownInlineToHtml(match[11])}</strong>`;
    } else if (match[12] !== undefined) {
      // Bold __
      out += `<strong>${parseMarkdownInlineToHtml(match[12])}</strong>`;
    } else if (match[13] !== undefined) {
      // Strikethrough
      out += `<s>${parseMarkdownInlineToHtml(match[13])}</s>`;
    } else if (match[14] !== undefined) {
      // Italic *
      out += `<em>${parseMarkdownInlineToHtml(match[14])}</em>`;
    } else if (match[15] !== undefined) {
      // Italic _
      out += `<em>${parseMarkdownInlineToHtml(match[15])}</em>`;
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    out += escapeHtml(text.slice(lastIndex));
  }

  return out;
}

function splitMarkdownTableRow(row: string): string[] {
  let trimmed = row.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);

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

function isMarkdownTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|') && !trimmed.includes('-')) return false;
  const cells = splitMarkdownTableRow(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c.trim()));
}

function isBlockStart(line: string, nextLine?: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return true;
  if (/^```/.test(trimmed)) return true;
  if (/^\$\$/.test(trimmed)) return true;
  if (/^\\\[/.test(trimmed)) return true;
  if (/^#{1,6}\s+/.test(line)) return true;
  if (/^(\*\*\*|---|___)\s*$/.test(trimmed)) return true;
  if (/^>\s?/.test(line)) return true;
  if (/^\s*[-*]\s\[[ xX]\]\s/.test(line)) return true;
  if (/^\s*[-*]\s+/.test(line)) return true;
  if (/^\s*\d+\.\s+/.test(line)) return true;
  if (/^!\[([^\]]*)\]\(([^)\s]+)\)$/.test(trimmed)) return true;
  if (line.includes('|') && nextLine !== undefined && isMarkdownTableSeparator(nextLine)) {
    return true;
  }
  return false;
}

export function markdownToHtml(markdown: string): string {
  if (!markdown || !markdown.trim()) return '<p></p>';

  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // 1. Fenced code block
    const fenceMatch = trimmed.match(/^```([\w-]*)\s*$/);
    if (fenceMatch) {
      const lang = fenceMatch[1] || '';
      i++;
      const codeLines: string[] = [];
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) i++;
      const langAttr = lang ? ` class="language-${escapeHtml(lang)}"` : '';
      blocks.push(`<pre><code${langAttr}>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      continue;
    }

    // 2. Display Math block: $$...$$ (single-line or multi-line, optional trailing punctuation)
    if (trimmed.startsWith('$$')) {
      const singleLineMatch = trimmed.match(/^\$\$([\s\S]+?)\$\$([.,;:]?)$/);
      if (singleLineMatch && singleLineMatch[1].trim()) {
        const tex = singleLineMatch[1].trim();
        blocks.push(`<div data-type="block-math" data-latex="${escapeHtml(tex)}"></div>`);
        i++;
        continue;
      }

      // Multi-line $$ ... $$
      const firstRest = trimmed.slice(2).trim();
      const mathLines: string[] = firstRest ? [firstRest] : [];
      let j = i + 1;
      let closed = false;
      while (j < lines.length) {
        const t = lines[j].trim();
        const closeMatch = t.match(/^(.*?)\$\$[.,;:]?$/);
        if (closeMatch) {
          if (closeMatch[1].trim()) mathLines.push(closeMatch[1].trim());
          closed = true;
          j++;
          break;
        }
        mathLines.push(lines[j]);
        j++;
      }
      if (closed && mathLines.join('\n').trim()) {
        blocks.push(
          `<div data-type="block-math" data-latex="${escapeHtml(mathLines.join('\n').trim())}"></div>`
        );
        i = j;
        continue;
      }
    }

    // 3. Display Math block: \[...\] (single-line or multi-line)
    if (trimmed.startsWith('\\[')) {
      const singleBracket = trimmed.match(/^\\\[([\s\S]+?)\\\]([.,;:]?)$/);
      if (singleBracket && singleBracket[1].trim()) {
        blocks.push(
          `<div data-type="block-math" data-latex="${escapeHtml(singleBracket[1].trim())}"></div>`
        );
        i++;
        continue;
      }

      const firstRest = trimmed.slice(2).trim();
      const mathLines: string[] = firstRest ? [firstRest] : [];
      let j = i + 1;
      let closed = false;
      while (j < lines.length) {
        const t = lines[j].trim();
        const closeMatch = t.match(/^(.*?)\\\][.,;:]?$/);
        if (closeMatch) {
          if (closeMatch[1].trim()) mathLines.push(closeMatch[1].trim());
          closed = true;
          j++;
          break;
        }
        mathLines.push(lines[j]);
        j++;
      }
      if (closed && mathLines.join('\n').trim()) {
        blocks.push(
          `<div data-type="block-math" data-latex="${escapeHtml(mathLines.join('\n').trim())}"></div>`
        );
        i = j;
        continue;
      }
    }

    // 4. GFM Table
    if (line.includes('|') && i + 1 < lines.length && isMarkdownTableSeparator(lines[i + 1])) {
      const headers = splitMarkdownTableRow(line);
      const colCount = headers.length;
      i += 2;
      const bodyRows: string[][] = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
        const row = splitMarkdownTableRow(lines[i]);
        while (row.length < colCount) row.push('');
        bodyRows.push(row.slice(0, colCount));
        i++;
      }
      const headerHtml = `<tr>${headers
        .map((h) => `<th><p>${parseMarkdownInlineToHtml(h)}</p></th>`)
        .join('')}</tr>`;
      const bodyHtml = bodyRows
        .map(
          (r) =>
            `<tr>${r
              .map((c) => `<td><p>${parseMarkdownInlineToHtml(c)}</p></td>`)
              .join('')}</tr>`
        )
        .join('');
      blocks.push(`<table><tbody>${headerHtml}${bodyHtml}</tbody></table>`);
      continue;
    }

    // 5. Heading
    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      blocks.push(`<h${level}>${parseMarkdownInlineToHtml(headingMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    // 6. Horizontal rule
    if (/^(\*\*\*|---|___)\s*$/.test(trimmed)) {
      blocks.push('<hr />');
      i++;
      continue;
    }

    // 7. Standalone image
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (imgMatch && isSafeMediaSrc(imgMatch[2])) {
      blocks.push(`<img src="${escapeHtml(imgMatch[2])}" alt="${escapeHtml(imgMatch[1])}" />`);
      i++;
      continue;
    }

    // 8. Blockquote
    if (/^>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        `<blockquote><p>${quoteLines.map(parseMarkdownInlineToHtml).join('<br />')}</p></blockquote>`
      );
      continue;
    }

    // 9. Task List (- [ ] / - [x])
    if (/^\s*[-*]\s\[[ xX]\]\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s\[[ xX]\]\s/.test(lines[i])) {
        const m = lines[i].match(/^\s*[-*]\s\[([ xX])\]\s(.*)$/);
        if (m) {
          const checked = m[1].toLowerCase() === 'x';
          items.push(
            `<li data-type="taskItem" data-checked="${checked ? 'true' : 'false'}"><p>${parseMarkdownInlineToHtml(
              m[2]
            )}</p></li>`
          );
        }
        i++;
      }
      blocks.push(`<ul data-type="taskList">${items.join('')}</ul>`);
      continue;
    }

    // 10. Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (
        i < lines.length &&
        /^\s*[-*]\s+/.test(lines[i]) &&
        !/^\s*[-*]\s\[[ xX]\]\s/.test(lines[i])
      ) {
        const m = lines[i].match(/^\s*[-*]\s+(.*)$/);
        if (m) {
          items.push(`<li><p>${parseMarkdownInlineToHtml(m[1])}</p></li>`);
        }
        i++;
      }
      blocks.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    // 11. Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const m = lines[i].match(/^\s*\d+\.\s+(.*)$/);
        if (m) {
          items.push(`<li><p>${parseMarkdownInlineToHtml(m[1])}</p></li>`);
        }
        i++;
      }
      blocks.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    // 12. Paragraph (preserve single newlines as <br /> inside the same paragraph)
    const paraLines: string[] = [];
    while (i < lines.length && !isBlockStart(lines[i], lines[i + 1])) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push(`<p>${paraLines.map(parseMarkdownInlineToHtml).join('<br />')}</p>`);
    } else {
      // Fallback: if a line matched isBlockStart (e.g. unclosed $$) but wasn't consumed above, treat as paragraph
      blocks.push(`<p>${parseMarkdownInlineToHtml(lines[i])}</p>`);
      i++;
    }
  }

  return blocks.length > 0 ? blocks.join('') : '<p></p>';
}

/**
 * Builds a clean GFM Markdown table snippet.
 */
export function generateMarkdownTable(
  dataRows: number,
  cols: number,
  headerPrefix = 'Header',
  cellPrefix = 'Cell'
): string {
  const safeCols = Math.max(1, Math.min(cols, 10));
  const safeRows = Math.max(1, Math.min(dataRows, 20));

  const header = Array.from({ length: safeCols }, (_, i) => `${headerPrefix} ${i + 1}`);
  const separator = Array.from({ length: safeCols }, () => '---');
  const bodyRows = Array.from({ length: safeRows }, (_, r) =>
    Array.from({ length: safeCols }, (_, c) => `${cellPrefix} ${r + 1}.${c + 1}`)
  );

  return [
    `| ${header.join(' | ')} |`,
    `| ${separator.join(' | ')} |`,
    ...bodyRows.map((row) => `| ${row.join(' | ')} |`),
  ].join('\n');
}
