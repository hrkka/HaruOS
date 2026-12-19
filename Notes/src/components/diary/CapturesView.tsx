import React, { useState } from 'react';
import type { CaptureItem, AreaCategory } from '../../types/diary';
import { Feather, Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { formatDetailedDate } from '../../utils/date';
import { useI18n } from '../../i18n/I18nContext';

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
  const { tr, trDynamic, languageMeta } = useI18n();
  const [selectedFilter, setSelectedFilter] = useState<AreaCategory | 'unclassified' | 'all'>('all');
  const [showProcessed, setShowProcessed] = useState(false);

  const filteredCaptures = captures.filter((c) => {
    if (!showProcessed && c.processed) return false;
    if (selectedFilter !== 'all' && c.category !== selectedFilter) return false;
    return true;
  });

  return (
    <div className="flex-1 h-full overflow-y-auto bg-white dark:bg-[#000000] text-black dark:text-white p-4 sm:p-8 lg:p-12 transition-colors duration-200">
      <div className="max-w-5xl xl:max-w-6xl mx-auto space-y-8 sm:space-y-10 pb-24">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-300 pb-6">
          <div>
            <span className="text-xs sm:text-sm font-mono font-bold tracking-wider text-[#b85d2b] uppercase">
              {tr('Mental Offload')}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-black tracking-tight mt-1">
              {tr('Captures Inbox')}
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 mt-1">
              {tr('"Capture is not commitment." Thoughts parked without obligation.')}
            </p>
          </div>

          <button
            onClick={onOpenQuickCapture}
            className="py-2.5 px-5 rounded-2xl bg-[#b85d2b] hover:bg-[#a24f22] active:scale-95 text-white font-bold text-sm transition-all shadow-sm flex items-center space-x-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{tr('Capture Idea')}</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: tr('All') },
              { id: 'unclassified', label: tr('Unclassified') },
              { id: 'incubation', label: `💡 ${tr('Incubation')}` },
              { id: 'experiment', label: `🧪 ${tr('Experiment')}` },
              { id: 'project', label: `🚀 ${tr('Project')}` },
              { id: 'pillar', label: `🏛️ ${tr('Pillar')}` },
              { id: 'maintenance', label: `🛠️ ${tr('Maintenance')}` },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedFilter(f.id as any)}
                className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  selectedFilter === f.id
                    ? 'bg-[#b85d2b] text-white shadow-xs'
                    : 'bg-[#f4f4f6] border border-neutral-300 text-black hover:bg-neutral-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <label className="flex items-center space-x-2.5 text-xs sm:text-sm font-semibold text-neutral-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showProcessed}
              onChange={(e) => setShowProcessed(e.target.checked)}
              className="w-4 h-4 rounded accent-[#b85d2b]"
            />
            <span>{tr('Show Processed')}</span>
          </label>
        </div>

        {/* Captures List */}
        {filteredCaptures.length === 0 ? (
          <div className="h-72 flex flex-col items-center justify-center text-center p-8 bg-white text-black rounded-[28px] sm:rounded-[32px] border border-neutral-300 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#f4f4f6] border border-neutral-300 flex items-center justify-center text-[#b85d2b] mb-3 shadow-xs">
              <Feather className="w-7 h-7" />
            </div>
            <h4 className="font-extrabold text-base text-black">
              {tr('No captures in this view')}
            </h4>
            <p className="text-xs sm:text-sm text-neutral-600 max-w-sm mt-1.5 leading-relaxed font-medium">
              {tr('Use the "+ Capture" button anytime an idea or friction arises without turning it into a task.')}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCaptures.map((item) => (
              <div
                key={item.id}
                className={`p-6 sm:p-7 rounded-[28px] sm:rounded-[32px] transition-all border ${
                  item.processed
                    ? 'bg-white/60 border-neutral-300/60 opacity-60 text-neutral-600'
                    : 'bg-white text-black border-neutral-300 shadow-xs hover:shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start space-x-4 flex-1">
                    <button
                      onClick={() => onToggleProcessed(item.id)}
                      title={item.processed ? tr('Mark active') : tr('Mark processed / reviewed')}
                      className="mt-1 text-neutral-500 hover:text-emerald-600 transition-colors shrink-0"
                    >
                      {item.processed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-600/20" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>

                    <div className="space-y-2 flex-1">
                      <p
                        className={`text-base sm:text-lg leading-relaxed ${
                          item.processed
                            ? 'line-through text-neutral-500'
                            : 'text-black font-extrabold'
                        }`}
                      >
                        {trDynamic(item.text)}
                      </p>

                      {item.notes && (
                        <p className="text-xs sm:text-sm text-neutral-600 italic">
                          {tr('Note:')} {trDynamic(item.notes)}
                        </p>
                      )}

                      <div className="flex items-center space-x-2.5 text-xs text-neutral-600 pt-1 font-mono">
                        <span className="capitalize font-bold text-black bg-white border border-neutral-300 px-2.5 py-0.5 rounded-full">
                          {trDynamic(item.category)}
                        </span>
                        <span>•</span>
                        <span>{formatDetailedDate(item.createdAt, languageMeta.locale)}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteCapture(item.id)}
                    className="p-2 text-neutral-500 hover:text-red-600 hover:bg-red-100 rounded-xl transition-colors"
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
