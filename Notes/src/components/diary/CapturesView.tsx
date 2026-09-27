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
    <div className="flex-1 h-full overflow-y-auto bg-neutral-50 dark:bg-[#141416] p-4 sm:p-8 lg:p-12 transition-colors duration-200">
      <div className="max-w-5xl xl:max-w-6xl mx-auto space-y-8 sm:space-y-10 pb-24">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/60 dark:border-neutral-800/80 pb-6">
          <div>
            <span className="text-xs sm:text-sm font-bold tracking-wider text-amber-600 dark:text-amber-400 uppercase">
              Mental Offload
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-neutral-900 dark:text-neutral-100 tracking-tight mt-1">
              Captures Inbox
            </h2>
            <p className="text-sm sm:text-base text-neutral-500 dark:text-neutral-400 mt-1">
              "Capture is not commitment." Thoughts parked without obligation.
            </p>
          </div>

          <button
            onClick={onOpenQuickCapture}
            className="py-2.5 px-5 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-sm transition-all shadow-sm flex items-center space-x-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Capture Idea</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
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
                className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  selectedFilter === f.id
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-white dark:bg-[#1c1c1f] border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <label className="flex items-center space-x-2.5 text-xs sm:text-sm font-semibold text-neutral-500 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showProcessed}
              onChange={(e) => setShowProcessed(e.target.checked)}
              className="w-4 h-4 rounded accent-amber-500"
            />
            <span>Show Processed</span>
          </label>
        </div>

        {/* Captures List */}
        {filteredCaptures.length === 0 ? (
          <div className="h-72 flex flex-col items-center justify-center text-center p-8 bg-white dark:bg-[#1c1c1f] rounded-3xl border border-neutral-200/80 dark:border-neutral-800">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 mb-3">
              <Feather className="w-7 h-7" />
            </div>
            <h4 className="font-extrabold text-base text-neutral-800 dark:text-neutral-200">
              No captures in this view
            </h4>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-sm mt-1.5 leading-relaxed">
              Use the "+ Capture" button anytime an idea or friction arises without turning it into a task.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCaptures.map((item) => (
              <div
                key={item.id}
                className={`p-6 sm:p-7 rounded-3xl transition-all border ${
                  item.processed
                    ? 'bg-neutral-100/60 dark:bg-neutral-900/40 border-neutral-200 dark:border-neutral-800 opacity-60'
                    : 'bg-white dark:bg-[#1c1c1f] border-neutral-200/80 dark:border-neutral-800/80 shadow-sm hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start space-x-4 flex-1">
                    <button
                      onClick={() => onToggleProcessed(item.id)}
                      title={item.processed ? 'Mark active' : 'Mark processed / reviewed'}
                      className="mt-1 text-neutral-400 hover:text-emerald-500 transition-colors shrink-0"
                    >
                      {item.processed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-500/20" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>

                    <div className="space-y-2 flex-1">
                      <p
                        className={`text-base sm:text-lg leading-relaxed ${
                          item.processed
                            ? 'line-through text-neutral-400'
                            : 'text-neutral-900 dark:text-neutral-100 font-semibold'
                        }`}
                      >
                        {item.text}
                      </p>

                      {item.notes && (
                        <p className="text-xs sm:text-sm text-neutral-400 italic">
                          Note: {item.notes}
                        </p>
                      )}

                      <div className="flex items-center space-x-2.5 text-xs text-neutral-400 pt-1">
                        <span className="capitalize font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-0.5 rounded-full">
                          {item.category}
                        </span>
                        <span>•</span>
                        <span>{formatDetailedDate(item.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteCapture(item.id)}
                    className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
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
