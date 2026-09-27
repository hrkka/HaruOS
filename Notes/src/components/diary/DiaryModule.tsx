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

interface DiaryModuleProps {
  onOpenQuickCapture: () => void;
}

export const DiaryModule: React.FC<DiaryModuleProps> = ({ onOpenQuickCapture }) => {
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
    <div className="flex-1 h-full flex flex-col overflow-hidden bg-neutral-50 dark:bg-[#141416]">
      {/* Diary Sub-Navigation Bar - Scaled for MacBook Pro */}
      <div className="h-15 sm:h-16 px-4 sm:px-8 border-b border-[#e3e3e8]/70 dark:border-[#2e2e32]/70 bg-white/70 dark:bg-[#1c1c1e]/70 backdrop-blur-md flex items-center justify-between shrink-0 select-none overflow-x-auto">
        <div className="flex items-center space-x-1.5 sm:space-x-2 py-1">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`py-2 px-3.5 sm:px-4.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all ${
              activeTab === 'dashboard'
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('entry')}
            className={`py-2 px-3.5 sm:px-4.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all ${
              activeTab === 'entry'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <PenLine className="w-4 h-4" />
            <span>Check-in / Write</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`py-2 px-3.5 sm:px-4.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all ${
              activeTab === 'history'
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Timeline</span>
          </button>

          <button
            onClick={() => setActiveTab('captures')}
            className={`py-2 px-3.5 sm:px-4.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all ${
              activeTab === 'captures'
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Feather className="w-4 h-4" />
            <span>Captures</span>
            {unprocessedCapturesCount > 0 && (
              <span className="w-4.5 h-4.5 rounded-full bg-amber-500 text-white text-[10px] flex items-center justify-center font-bold">
                {unprocessedCapturesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`py-2 px-3.5 sm:px-4.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all ${
              activeTab === 'reviews'
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reviews</span>
          </button>

          <button
            onClick={() => setActiveTab('system')}
            className={`py-2 px-3.5 sm:px-4.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all ${
              activeTab === 'system'
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>My System</span>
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
