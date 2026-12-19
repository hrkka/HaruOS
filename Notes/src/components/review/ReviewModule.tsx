import React, { useState, useEffect, useMemo } from 'react';
import type {
  ReviewPeriod,
  ReviewPeriodType,
  FullReviewReport,
  SystemReflectionAnswers,
  SystemDecision,
} from '../../types/review';
import { generateReviewReport } from '../../services/reviewEngine';
import {
  loadSavedReviews,
  saveReviewReport,
  deleteSavedReview,
} from '../../services/reviewStorage';
import { ReviewReportView } from './ReviewReportView';
import { HistoricalReviewsView } from './HistoricalReviewsView';
import { AiExportModal } from './AiExportModal';
import {
  Calendar,
  Sparkles,
  History,
  FileText,
  Clock,
  ChevronDown,
  RefreshCw,
  Download,
  Bot,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

export const ReviewModule: React.FC = () => {
  const { t, tr, language } = useI18n();
  const [activeTab, setActiveTab] = useState<'current' | 'history'>('current');
  const [periodType, setPeriodType] = useState<ReviewPeriodType>('weekly');

  // Dates state
  const todayStr = new Date().toISOString().slice(0, 10);
  const sevenDaysAgoStr = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const [customStart, setCustomStart] = useState<string>(sevenDaysAgoStr);
  const [customEnd, setCustomEnd] = useState<string>(todayStr);

  // Compute active ReviewPeriod
  const activePeriod: ReviewPeriod = useMemo(() => {
    const end = todayStr;
    let start = sevenDaysAgoStr;
    let label = tr('Weekly Review ({start} – {end})', { start, end });

    if (periodType === 'weekly' || periodType === '7days') {
      start = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      label = tr('Weekly Review ({start} – {end})', { start, end });
    } else if (periodType === '14days') {
      start = new Date(Date.now() - 13 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      label = tr('14-Day Review ({start} – {end})', { start, end });
    } else if (periodType === '30days') {
      start = new Date(Date.now() - 29 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      label = tr('30-Day Review ({start} – {end})', { start, end });
    } else if (periodType === 'custom') {
      start = customStart;
      label = tr('Custom Review ({start} – {end})', { start: customStart, end: customEnd });
      return {
        type: 'custom',
        startDate: customStart,
        endDate: customEnd,
        label,
      };
    }

    return {
      type: periodType,
      startDate: start,
      endDate: end,
      label,
    };
  }, [periodType, customStart, customEnd, todayStr, sevenDaysAgoStr, language]);

  // Current active report
  const [currentReport, setCurrentReport] = useState<FullReviewReport>(() =>
    generateReviewReport(activePeriod, undefined, undefined, language)
  );

  // Historical reviews
  const [savedReviews, setSavedReviews] = useState<FullReviewReport[]>(loadSavedReviews);

  // AI Export Modal state
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);

  // Re-generate report when period or language changes
  useEffect(() => {
    setCurrentReport(generateReviewReport(activePeriod, undefined, undefined, language));
  }, [activePeriod, language]);

  const handleUpdateReflections = (reflections: SystemReflectionAnswers) => {
    setCurrentReport((prev) => ({
      ...prev,
      reflections,
    }));
  };

  const handleUpdateDecision = (decision: SystemDecision) => {
    setCurrentReport((prev) => ({
      ...prev,
      decision,
    }));
  };

  const handleSaveCurrentReview = () => {
    saveReviewReport(currentReport);
    setSavedReviews(loadSavedReviews());
  };

  const handleDeleteSavedReview = (id: string) => {
    deleteSavedReview(id);
    setSavedReviews(loadSavedReviews());
  };

  const handleSelectHistoricalReview = (report: FullReviewReport) => {
    setCurrentReport(report);
    setActiveTab('current');
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-[#000000] text-black dark:text-white">
      {/* Top Review Sub-Header Bar - Industrial Hardware Style */}
      <div className="h-16 px-4 sm:px-8 border-b border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#121214] flex flex-wrap items-center justify-between gap-3 shrink-0 z-20">
        {/* Left: View Mode Tabs */}
        <div className="flex items-center p-1 rounded-full bg-[#f4f4f6] dark:bg-[#1c1c1e] border border-neutral-300 dark:border-neutral-800 shadow-inner">
          <button
            onClick={() => setActiveTab('current')}
            className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-black transition-all ${
              activeTab === 'current'
                ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4 text-[#b85d2b]" />
            <span>{t.modules.review.currentTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-black transition-all ${
              activeTab === 'history'
                ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>{t.modules.review.historyTab}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-white dark:bg-[#18181b] text-[#b85d2b] font-mono border border-neutral-300 dark:border-neutral-700">
              {savedReviews.length}
            </span>
          </button>
        </div>

        {/* Right: Period Switcher & Actions */}
        <div className="flex items-center space-x-2 overflow-x-auto py-1">
          {/* Period selector */}
          <div className="flex items-center p-1 rounded-full bg-[#f4f4f6] dark:bg-[#1c1c1e] border border-neutral-300 dark:border-neutral-800 shadow-inner">
            {(
              [
                { id: 'weekly', label: t.modules.review.weekly },
                { id: '14days', label: t.modules.review.days14 },
                { id: '30days', label: t.modules.review.days30 },
                { id: 'custom', label: t.modules.review.custom },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => setPeriodType(opt.id)}
                className={`py-1.5 px-3.5 rounded-full text-xs font-bold transition-all ${
                  periodType === opt.id
                    ? 'bg-[#b85d2b] text-white shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* AI Report Button */}
          <button
            onClick={() => setIsAiModalOpen(true)}
            title={t.modules.review.aiReport}
            className="py-2 px-4 rounded-full bg-[#b85d2b] hover:bg-[#a24f22] text-white text-xs sm:text-sm font-black flex items-center space-x-1.5 transition-colors shadow-xs"
          >
            <Bot className="w-4 h-4" />
            <span className="hidden sm:inline">{t.modules.review.aiReport}</span>
          </button>
        </div>
      </div>

      {/* Custom Date Range Picker Bar (if custom selected) */}
      {periodType === 'custom' && (
        <div className="px-4 sm:px-8 py-3 bg-white dark:bg-[#18181b] border-b border-neutral-300 dark:border-neutral-800 flex flex-wrap items-center gap-3 text-xs sm:text-sm animate-in fade-in duration-100">
          <span className="font-bold text-neutral-700 dark:text-neutral-300 font-mono">{t.modules.review.customRange}</span>
          <div className="flex items-center space-x-2">
            <label className="text-neutral-600 dark:text-neutral-400 font-mono">{t.modules.review.from}</label>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="py-1 px-2.5 rounded-lg bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-700 text-black dark:text-white text-xs font-mono outline-none"
            />
          </div>
          <div className="flex items-center space-x-2">
            <label className="text-neutral-600 dark:text-neutral-400 font-mono">{t.modules.review.to}</label>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="py-1 px-2.5 rounded-lg bg-[#f4f4f6] dark:bg-[#202023] border border-neutral-300 dark:border-neutral-700 text-black dark:text-white text-xs font-mono outline-none"
            />
          </div>
        </div>
      )}

      {/* Main Content View */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-8">
        {activeTab === 'current' && (
          <ReviewReportView
            report={currentReport}
            onUpdateReflections={handleUpdateReflections}
            onUpdateDecision={handleUpdateDecision}
            onOpenAiExport={() => setIsAiModalOpen(true)}
            onSaveReview={handleSaveCurrentReview}
          />
        )}

        {activeTab === 'history' && (
          <HistoricalReviewsView
            reviews={savedReviews}
            onSelectReview={handleSelectHistoricalReview}
            onDeleteReview={handleDeleteSavedReview}
          />
        )}
      </div>

      {/* AI Export Modal */}
      <AiExportModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        report={currentReport}
      />
    </div>
  );
};
