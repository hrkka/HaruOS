import React, { useEffect, useRef, useState } from 'react';
import Image from '@tiptap/extension-image';
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from '@tiptap/react';
import { Maximize2, Trash2, X } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { isSafeImageSrc, resolveNoteImageUrl } from '../../services/imageStore';

const HaruImageNodeView: React.FC<NodeViewProps> = ({ node, deleteNode, selected }) => {
  const { tr } = useI18n();
  const src = String(node.attrs.src || '');
  const alt = String(node.attrs.alt || '');
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let active = true;
    setFailed(false);
    if (!isSafeImageSrc(src)) {
      setResolvedUrl(null);
      setFailed(true);
      return;
    }
    resolveNoteImageUrl(src)
      .then((url) => {
        if (!active) return;
        if (url) setResolvedUrl(url);
        else setFailed(true);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [src]);

  return (
    <NodeViewWrapper
      as="figure"
      className={`my-4 block select-none ${selected ? 'ring-2 ring-[#b85d2b] rounded-xl' : ''}`}
      contentEditable={false}
    >
      {failed || !resolvedUrl ? (
        <div className="px-4 py-3 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 font-mono flex items-center justify-between gap-2">
          <span>{failed ? tr('Image unavailable') : tr('Loading image...')}</span>
          <button
            type="button"
            onClick={deleteNode}
            aria-label={tr('Remove image')}
            title={tr('Remove image')}
            className="p-1 rounded-md text-neutral-400 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="relative inline-block max-w-full group">
          <img
            src={resolvedUrl}
            alt={alt || tr('Image')}
            loading="lazy"
            decoding="async"
            onClick={() => dialogRef.current?.showModal()}
            onError={() => setFailed(true)}
            className="max-w-full max-h-[520px] rounded-xl border border-neutral-200/80 dark:border-neutral-800 shadow-xs object-contain bg-neutral-50 dark:bg-neutral-900/60 cursor-zoom-in block"
          />
          <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => dialogRef.current?.showModal()}
              aria-label={tr('View full size')}
              title={tr('View full size')}
              className="p-1.5 rounded-lg bg-black/70 hover:bg-black text-white transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={deleteNode}
              aria-label={tr('Remove image')}
              title={tr('Remove image')}
              className="p-1.5 rounded-lg bg-black/70 hover:bg-red-600 text-white transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          {alt && alt !== 'Image' && (
            <figcaption className="text-xs text-neutral-500 dark:text-neutral-400 mt-1.5 font-mono">
              {alt}
            </figcaption>
          )}
        </div>
      )}

      {resolvedUrl && (
        <dialog
          ref={dialogRef}
          onClick={(e) => {
            if (e.target === dialogRef.current) dialogRef.current?.close();
          }}
          className="backdrop:bg-black/80 bg-transparent p-4 max-w-[92vw] max-h-[92vh] m-auto outline-none"
        >
          <div className="relative flex flex-col items-center">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label={tr('Close preview')}
              className="self-end mb-2 p-2 rounded-full bg-black/80 text-white hover:bg-[#b85d2b] transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <img
              src={resolvedUrl}
              alt={alt || tr('Image')}
              className="max-w-[88vw] max-h-[82vh] rounded-xl object-contain shadow-2xl"
            />
          </div>
        </dialog>
      )}
    </NodeViewWrapper>
  );
};

export const HaruImage = Image.extend({
  addNodeView() {
    return ReactNodeViewRenderer(HaruImageNodeView);
  },
});
