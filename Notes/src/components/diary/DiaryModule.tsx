import React, { useState, useEffect } from 'react';
import type {
  SystemConfig,
  JournalEntry,
  CaptureItem,
  WeeklyReview,
} from '../../types/diary';
import {
  loadSystemConfig,
  saveSystemConfig,
  loadJournalEntries,
  saveJournalEntries,
  loadCaptures,
  saveCaptures,
  loadReviews,
  saveReviews,
} from '../../services/diaryStorage';
import { DashboardView } from './DashboardView';
import { JournalEntryView } from './JournalEntryView';
import { HistoryView } from './HistoryView';
import { MySystemView } from './MySystemView';
import { CapturesView } from './CapturesView';
import { ReviewsView } from './ReviewsView';
import {
  LayoutDashboard,
  PenLine,
  History,
  Sliders,
  Feather,
  RefreshCw,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

interface DiaryModuleProps {
  onOpenQuickCapture: () => void;
}

export const DiaryModule: React.FC<DiaryModuleProps> = ({ onOpenQuickCapture }) => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'entry' | 'history' | 'system' | 'captures' | 'reviews'
  >('dashboard');

  const [systemConfig, setSystemConfig] = useState<SystemConfig>(loadSystemConfig);
  const [entries, setEntries] = useState<JournalEntry[]>(loadJournalEntries);
  const [captures, setCaptures] = useState<CaptureItem[]>(loadCaptures);
  const [reviews, setReviews] = useState<WeeklyReview[]>(loadReviews);

  // Sync to storage
  useEffect(() => {
    saveSystemConfig(systemConfig);
  }, [systemConfig]);

  useEffect(() => {
    saveJournalEntries(entries);
  }, [entries]);

  useEffect(() => {
    saveCaptures(captures);
  }, [captures]);

  useEffect(() => {
    saveReviews(reviews);
  }, [reviews]);

  // Handlers
  const handleSaveEntry = (newEntry: JournalEntry) => {
    setEntries([newEntry, ...entries]);
  };

  const handleToggleCaptureProcessed = (id: string) => {
    setCaptures((prev) =>
      prev.map((c) => (c.id === id ? { ...c, processed: !c.processed } : c))
    );
  };

  const handleDeleteCapture = (id: string) => {
    setCaptures((prev) => prev.filter((c) => c.id !== id));
  };

  const handleSaveReview = (review: WeeklyReview) => {
    setReviews([review, ...reviews]);
  };

  const unprocessedCapturesCount = captures.filter((c) => !c.processed).length;

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden bg-white dark:bg-[#000000] text-black dark:text-white">
      {/* Diary Sub-Navigation Bar - Industrial Hardware Style */}
      <div className="h-15 sm:h-16 px-4 sm:px-8 border-b border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#121214] flex items-center justify-between shrink-0 select-none overflow-x-auto">
        <div className="flex items-center p-1 rounded-full bg-[#f4f4f6] dark:bg-[#1c1c1e] border border-neutral-300 dark:border-neutral-800 shadow-inner overflow-x-auto py-1 scrollbar-none">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`py-1.5 px-3.5 sm:px-4.5 rounded-full text-xs sm:text-sm font-black flex items-center space-x-2 transition-all shrink-0 ${
              activeTab === 'dashboard'
                ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 text-[#b85d2b]" />
            <span>{t.modules.diary.dashboardTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('entry')}
            className={`py-1.5 px-3.5 sm:px-4.5 rounded-full text-xs sm:text-sm font-black flex items-center space-x-2 transition-all shrink-0 ${
              activeTab === 'entry'
                ? 'bg-[#b85d2b] text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
            }`}
          >
            <PenLine className="w-4 h-4" />
            <span>{t.modules.diary.writeTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`py-1.5 px-3.5 sm:px-4.5 rounded-full text-xs sm:text-sm font-black flex items-center space-x-2 transition-all shrink-0 ${
              activeTab === 'history'
                ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>{t.modules.diary.timelineTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('captures')}
            className={`py-1.5 px-3.5 sm:px-4.5 rounded-full text-xs sm:text-sm font-black flex items-center space-x-2 transition-all shrink-0 ${
              activeTab === 'captures'
                ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
            }`}
          >
            <Feather className="w-4 h-4" />
            <span>{t.modules.diary.capturesTab}</span>
            {unprocessedCapturesCount > 0 && (
              <span className="w-4.5 h-4.5 rounded-full bg-[#b85d2b] text-white text-[10px] flex items-center justify-center font-bold">
                {unprocessedCapturesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`py-1.5 px-3.5 sm:px-4.5 rounded-full text-xs sm:text-sm font-black flex items-center space-x-2 transition-all shrink-0 ${
              activeTab === 'reviews'
                ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
            }`}
          >
            <RefreshCw className="w-4 h-4" />
            <span>{t.modules.diary.reviewsTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('system')}
            className={`py-1.5 px-3.5 sm:px-4.5 rounded-full text-xs sm:text-sm font-black flex items-center space-x-2 transition-all shrink-0 ${
              activeTab === 'system'
                ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>{t.modules.diary.systemTab}</span>
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'dashboard' && (
          <DashboardView
            entries={entries}
            systemConfig={systemConfig}
            onNavigateToNewEntry={() => setActiveTab('entry')}
            onNavigateToReviews={() => setActiveTab('reviews')}
          />
        )}

        {activeTab === 'entry' && (
          <JournalEntryView
            systemConfig={systemConfig}
            onSaveEntry={handleSaveEntry}
            onEntrySavedSuccess={() => setActiveTab('dashboard')}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView entries={entries} systemConfig={systemConfig} />
        )}

        {activeTab === 'captures' && (
          <CapturesView
            captures={captures}
            onToggleProcessed={handleToggleCaptureProcessed}
            onDeleteCapture={handleDeleteCapture}
            onOpenQuickCapture={onOpenQuickCapture}
          />
        )}

        {activeTab === 'reviews' && (
          <ReviewsView
            entries={entries}
            systemConfig={systemConfig}
            reviews={reviews}
            onSaveReview={handleSaveReview}
          />
        )}

        {activeTab === 'system' && (
          <MySystemView
            systemConfig={systemConfig}
            onUpdateSystemConfig={setSystemConfig}
          />
        )}
      </div>
    </div>
  );
};
