import React, { useState, useEffect, useMemo } from 'react';
import type { StateConfig, StateCheckin } from '../../types/state';
import type { SystemConfig } from '../../types/diary';
import {
  loadStateConfig,
  loadStateCheckins,
  getLastCheckin,
} from '../../services/stateStorage';
import { QuickCheckinView } from './QuickCheckinView';
import { StateTimelineView } from './StateTimelineView';
import { StatePatternsView } from './StatePatternsView';
import { StateConfigView } from './StateConfigView';
import {
  Zap,
  Clock,
  BarChart3,
  Settings,
  Sparkles,
  History,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

interface StateModuleProps {
  systemConfig: SystemConfig;
  onOpenGlobalCapture?: () => void;
}

export type StateSubView = 'checkin' | 'timeline' | 'patterns' | 'config';

export const StateModule: React.FC<StateModuleProps> = ({
  systemConfig,
  onOpenGlobalCapture,
}) => {
  const { t } = useI18n();
  const [activeSubView, setActiveSubView] = useState<StateSubView>('checkin');
  const [config, setConfig] = useState<StateConfig>(loadStateConfig);
  const [checkins, setCheckins] = useState<StateCheckin[]>(loadStateCheckins);
  const [lastCheckin, setLastCheckin] = useState<StateCheckin | null>(getLastCheckin);

  const refreshData = () => {
    setCheckins(loadStateCheckins());
    setLastCheckin(getLastCheckin());
  };

  // Find existing metric configs from the shared HaruOs suite (do not duplicate!)
  const energyMetric = useMemo(
    () => systemConfig.metrics.find((m) => m.id === 'metric-energy'),
    [systemConfig.metrics]
  );

  const noiseMetric = useMemo(
    () => systemConfig.metrics.find((m) => m.id === 'metric-noise'),
    [systemConfig.metrics]
  );

  const handleCheckinSaved = (newCheckin: StateCheckin) => {
    refreshData();
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-[#000000] text-black dark:text-white">
      {/* Sub-Header Navigation - Industrial Hardware Style */}
      <div className="h-14 sm:h-16 px-4 sm:px-8 border-b border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#121214] flex items-center justify-between shrink-0 z-20">
        <div className="flex items-center p-1 rounded-full bg-[#f4f4f6] dark:bg-[#1c1c1e] border border-neutral-300 dark:border-neutral-800 shadow-inner overflow-x-auto py-1 scrollbar-none">
          <button
            onClick={() => setActiveSubView('checkin')}
            className={`flex items-center space-x-2 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-black transition-all shrink-0 ${
              activeSubView === 'checkin'
                ? 'bg-[#b85d2b] text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>{t.modules.state.checkinTab}</span>
          </button>

          <button
            onClick={() => setActiveSubView('timeline')}
            className={`flex items-center space-x-2 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-black transition-all shrink-0 ${
              activeSubView === 'timeline'
                ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-200/60 dark:hover:bg-neutral-800'
            }`}
          >
            <History className="w-4 h-4" />
            <span>{t.modules.state.timelineTab}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-white dark:bg-[#18181b] text-[#b85d2b] font-mono border border-neutral-300 dark:border-neutral-700">
              {checkins.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSubView('patterns')}
            className={`flex items-center space-x-2 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-black transition-all shrink-0 ${
              activeSubView === 'patterns'
                ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-200/60 dark:hover:bg-neutral-800'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>{t.modules.state.patternsTab}</span>
          </button>

          <button
            onClick={() => setActiveSubView('config')}
            className={`flex items-center space-x-2 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-black transition-all shrink-0 ${
              activeSubView === 'config'
                ? 'bg-white dark:bg-[#27272a] text-black dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-200/60 dark:hover:bg-neutral-800'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>{t.modules.state.configureTab}</span>
          </button>
        </div>

        <div className="hidden md:flex items-center space-x-3 text-xs text-neutral-600 dark:text-neutral-400">
          <span className="font-medium">{t.modules.state.fastCaptureNote}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 dark:bg-neutral-600" />
          <span>{t.modules.state.philosophyNote}</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-8">
        {activeSubView === 'checkin' && (
          <QuickCheckinView
            config={config}
            energyMetric={energyMetric}
            noiseMetric={noiseMetric}
            lastCheckin={lastCheckin}
            onCheckinSaved={handleCheckinSaved}
            onViewTimeline={() => setActiveSubView('timeline')}
          />
        )}

        {activeSubView === 'timeline' && (
          <StateTimelineView
            config={config}
            checkins={checkins}
            onCheckinsUpdated={refreshData}
          />
        )}

        {activeSubView === 'patterns' && (
          <StatePatternsView config={config} checkins={checkins} />
        )}

        {activeSubView === 'config' && (
          <StateConfigView
            config={config}
            onConfigUpdated={(newCfg) => setConfig(newCfg)}
          />
        )}
      </div>
    </div>
  );
};
