import React, { useState } from 'react';
import type { CaptureItem, AreaCategory } from '../../types/diary';
import { Feather, Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { formatDetailedDate } from '../../utils/date';

interface CapturesViewProps {
  captures: CaptureItem[];
  onToggleProcessed: (id: string) => void;
  onDeleteCapture: (id: string) => void;
  onOpenQuickCapture: () => void;
}

export const CapturesView: React.FC<CapturesViewProps> = ({
  captures,
  onToggleProcessed,
  onDeleteCapture,
  onOpenQuickCapture,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<AreaCategory | 'unclassified' | 'all'>('all');
  const [showProcessed, setShowProcessed] = useState(false);

  const filteredCaptures = captures.filter((c) => {
    if (!showProcessed && c.processed) return false;
    if (selectedFilter !== 'all' && c.category !== selectedFilter) return false;
    return true;
  });

  return (
    <div className="flex-1 h-full overflow-y-auto bg-neutral-50 dark:bg-[#141416] p-4 sm:p-8 md:p-12 transition-colors duration-200">
      <div className="max-w-4xl mx-auto space-y-8 pb-20">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-wider text-amber-600 dark:text-amber-400 uppercase">
              Mental Offload
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-neutral-100 tracking-tight">
              Captures Inbox
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              "Capture is not commitment." Thoughts parked without obligation.
            </p>
          </div>

          <button
            onClick={onOpenQuickCapture}
            className="py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-semibold text-xs transition-all shadow-xs flex items-center space-x-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Capture Idea</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'All' },
              { id: 'unclassified', label: 'Unclassified' },
              { id: 'incubation', label: '💡 Incubation' },
              { id: 'experiment', label: '🧪 Experiment' },
              { id: 'project', label: '🚀 Project' },
              { id: 'pillar', label: '🏛️ Pillar' },
              { id: 'maintenance', label: '🛠️ Maintenance' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedFilter(f.id as any)}
                className={`py-1 px-3 rounded-lg text-xs font-medium transition-all ${
                  selectedFilter === f.id
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-white dark:bg-[#1a1a1c] border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <label className="flex items-center space-x-2 text-xs text-neutral-500 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showProcessed}
              onChange={(e) => setShowProcessed(e.target.checked)}
              className="rounded accent-amber-500"
            />
            <span>Show Processed</span>
          </label>
        </div>

        {/* Captures List */}
        {filteredCaptures.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center p-8 bg-white dark:bg-[#1a1a1c] rounded-3xl border border-neutral-200/80 dark:border-neutral-800">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 mb-3">
              <Feather className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-sm text-neutral-800 dark:text-neutral-200">
              No captures in this view
            </h4>
            <p className="text-xs text-neutral-400 max-w-xs mt-1">
              Use the "+ Capture" button anytime an idea or friction arises.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredCaptures.map((item) => (
              <div
                key={item.id}
                className={`p-4 sm:p-5 rounded-2xl transition-all border ${
                  item.processed
                    ? 'bg-neutral-100/60 dark:bg-neutral-900/40 border-neutral-200 dark:border-neutral-800 opacity-60'
                    : 'bg-white dark:bg-[#1a1a1c] border-neutral-200/80 dark:border-neutral-800 shadow-xs'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start space-x-3 flex-1">
                    <button
                      onClick={() => onToggleProcessed(item.id)}
                      title={item.processed ? 'Mark active' : 'Mark processed / reviewed'}
                      className="mt-0.5 text-neutral-400 hover:text-emerald-500 transition-colors shrink-0"
                    >
                      {item.processed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-500/20" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>

                    <div className="space-y-1">
                      <p
                        className={`text-sm sm:text-base leading-relaxed ${
                          item.processed
                            ? 'line-through text-neutral-400'
                            : 'text-neutral-900 dark:text-neutral-100 font-medium'
                        }`}
                      >
                        {item.text}
                      </p>

                      {item.notes && (
                        <p className="text-xs text-neutral-400 italic">
                          Note: {item.notes}
                        </p>
                      )}

                      <div className="flex items-center space-x-2 text-[11px] text-neutral-400 pt-1">
                        <span className="capitalize font-semibold text-amber-600 dark:text-amber-400">
                          {item.category}
                        </span>
                        <span>•</span>
                        <span>{formatDetailedDate(item.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteCapture(item.id)}
                    className="p-1.5 text-neutral-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
