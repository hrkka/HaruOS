import React, { useState, useEffect } from 'react';
import type { AreaCategory, CaptureItem, LifeArea } from '../../types/diary';
import { X, Sparkles, Feather } from 'lucide-react';

interface QuickCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveCapture: (item: Omit<CaptureItem, 'id' | 'createdAt' | 'processed'>) => void;
  areas: LifeArea[];
}

export const QuickCaptureModal: React.FC<QuickCaptureModalProps> = ({
  isOpen,
  onClose,
  onSaveCapture,
  areas,
}) => {
  const [text, setText] = useState('');
  const [category, setCategory] = useState<AreaCategory | 'unclassified'>('unclassified');
  const [areaId, setAreaId] = useState<string>('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen) {
      setText('');
      setCategory('unclassified');
      setAreaId('');
      setNotes('');
    }
  }, [isOpen]);

  // Global ESC shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    onSaveCapture({
      text: text.trim(),
      category,
      areaId: areaId || undefined,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  const filteredAreas = areas.filter(
    (a) => category === 'unclassified' || a.category === category
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl sm:max-w-3xl bg-white dark:bg-[#1c1c1f] rounded-3xl shadow-2xl border border-neutral-200/80 dark:border-neutral-800 p-7 sm:p-9 space-y-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 flex items-center justify-center text-amber-500 font-bold text-base shadow-xs">
              <Feather className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg sm:text-xl text-neutral-900 dark:text-neutral-100">
                Quick Capture
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400">
                Capture is not commitment. Get it out of your head.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <textarea
              autoFocus
              rows={4}
              placeholder="What is occupying your mind? An idea, friction, thought, observation..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  handleSubmit(e);
                }
              }}
              className="w-full p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 text-base sm:text-lg text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 outline-none focus:ring-2 focus:ring-amber-500/60 transition-all resize-none leading-relaxed"
            />
          </div>

          {/* Optional Classification */}
          <div className="space-y-2.5">
            <label className="text-xs sm:text-sm font-bold text-neutral-500 uppercase tracking-wider block">
              Optional Classification
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'unclassified', label: 'Unclassified' },
                { id: 'pillar', label: '🏛️ Pillar' },
                { id: 'project', label: '🚀 Project' },
                { id: 'experiment', label: '🧪 Experiment' },
                { id: 'incubation', label: '💡 Incubation' },
                { id: 'maintenance', label: '🛠️ Maintenance' },
              ].map((cat) => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setCategory(cat.id as any);
                      setAreaId('');
                    }}
                    className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      isSelected
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Linked Area (if relevant) */}
          {category !== 'unclassified' && filteredAreas.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs sm:text-sm font-bold text-neutral-500 uppercase tracking-wider block">
                Link to Specific Area (Optional)
              </label>
              <select
                value={areaId}
                onChange={(e) => setAreaId(e.target.value)}
                className="w-full py-2.5 px-4 text-sm bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-2xl text-neutral-800 dark:text-neutral-200 outline-none font-semibold"
              >
                <option value="">-- No specific area --</option>
                {filteredAreas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.icon} {a.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-3 flex items-center justify-between border-t border-neutral-100 dark:border-neutral-800 text-xs sm:text-sm">
            <span className="text-neutral-400 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Cmd + Enter to save</span>
            </span>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="py-2.5 px-5 rounded-2xl text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!text.trim()}
                className="py-2.5 px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-95 disabled:opacity-40 disabled:pointer-events-none text-white font-black transition-all shadow-sm"
              >
                Capture Thought
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
