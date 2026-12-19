import React, { useState } from 'react';
import type { WeeklyReview, JournalEntry, SystemConfig } from '../../types/diary';
import { RefreshCw, Sparkles, Calendar } from 'lucide-react';
import { formatDetailedDate } from '../../utils/date';
import { useI18n } from '../../i18n/I18nContext';

interface ReviewsViewProps {
  entries: JournalEntry[];
  systemConfig: SystemConfig;
  reviews: WeeklyReview[];
  onSaveReview: (review: WeeklyReview) => void;
}

export const ReviewsView: React.FC<ReviewsViewProps> = ({
  entries,
  reviews,
  onSaveReview,
}) => {
  const { tr, languageMeta } = useI18n();
  const [isConductingReview, setIsConductingReview] = useState(false);

  // Form state
  const [gaveEnergy, setGaveEnergy] = useState('');
  const [consumedEnergy, setConsumedEnergy] = useState('');
  const [repeated, setRepeated] = useState('');
  const [workedWithoutForcing, setWorkedWithoutForcing] = useState('');
  const [shouldChange, setShouldChange] = useState('');
  const [oneChange, setOneChange] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  // Calculate 7-day stats for the review
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recentEntries = entries.filter((e) => e.timestamp >= sevenDaysAgo);

  const getAvgMetric = (metricId: string): number | undefined => {
    const vals = recentEntries
      .map((e) => e.metricValues[metricId])
      .filter((v): v is number => typeof v === 'number');
    if (vals.length === 0) return undefined;
    return parseFloat((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
  };

  const exerciseCount = recentEntries.filter(
    (e) => e.metricValues['metric-exercise'] === true
  ).length;

  const avgEnergy = getAvgMetric('metric-energy');
  const avgNoise = getAvgMetric('metric-noise');
  const avgSleep = getAvgMetric('metric-sleep-duration');

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oneChange.trim()) return;

    const newReview: WeeklyReview = {
      id: `review-${Date.now()}`,
      weekStartDate: new Date(sevenDaysAgo).toISOString().slice(0, 10),
      createdAt: Date.now(),
      metricsSummary: {
        avgEnergy,
        avgNoise,
        avgSleep,
        exerciseRate: recentEntries.length ? exerciseCount / recentEntries.length : 0,
      },
      gaveEnergy: gaveEnergy.trim(),
      consumedEnergy: consumedEnergy.trim(),
      repeated: repeated.trim(),
      workedWithoutForcing: workedWithoutForcing.trim(),
      shouldChange: shouldChange.trim(),
      oneChange: oneChange.trim(),
    };

    onSaveReview(newReview);
    setIsSaved(true);
    setTimeout(() => {
      setIsConductingReview(false);
      setIsSaved(false);
      setGaveEnergy('');
      setConsumedEnergy('');
      setRepeated('');
      setWorkedWithoutForcing('');
      setShouldChange('');
      setOneChange('');
    }, 1200);
  };

  return (
    <div className="flex-1 h-full overflow-y-auto bg-white dark:bg-[#000000] text-black dark:text-white p-4 sm:p-8 lg:p-12 transition-colors duration-200">
      <div className="max-w-5xl xl:max-w-6xl mx-auto space-y-8 sm:space-y-10 pb-24">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-300 pb-6">
          <div>
            <span className="text-xs sm:text-sm font-bold font-mono tracking-wider text-[#b85d2b] uppercase">
              {tr('System Iteration')}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-black tracking-tight mt-1">
              {tr('Reviews & Retrospectives')}
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 font-mono mt-1">
              {tr('Live → Observe → Record → Review → Adjust ONE variable.')}
            </p>
          </div>

          {!isConductingReview && (
            <button
              onClick={() => setIsConductingReview(true)}
              className="py-2.5 px-5 rounded-full bg-[#b85d2b] hover:bg-[#a24f22] active:scale-95 text-white font-black text-sm transition-all shadow-md flex items-center space-x-2 shrink-0"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{tr('Start Weekly Review')}</span>
            </button>
          )}
        </div>

        {/* ACTIVE REVIEW FORM */}
        {isConductingReview && (
          <div className="p-6 sm:p-9 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 space-y-8 shadow-xs animate-in fade-in">
            <div className="flex items-center justify-between border-b border-neutral-300/80 pb-4">
              <div>
                <h3 className="font-black text-xl text-black">
                  {tr('Weekly System Review')}
                </h3>
                <span className="text-xs sm:text-sm text-neutral-600 font-mono">
                  {tr('Reflecting on the past 7 days ({n} entries recorded)', { n: recentEntries.length })}
                </span>
              </div>
              <button
                onClick={() => setIsConductingReview(false)}
                className="text-xs sm:text-sm font-mono font-bold text-neutral-500 hover:text-black"
              >
                {tr('Cancel')}
              </button>
            </div>

            {/* Aggregated Telemetry Snapshot */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-[#f4f4f6] border border-neutral-300 text-xs sm:text-sm font-mono">
              <div>
                <span className="text-neutral-500 font-semibold block">{tr('Avg Energy')}</span>
                <span className="text-lg sm:text-2xl font-black text-black mt-1 block">
                  ⚡ {avgEnergy !== undefined ? `${avgEnergy} / 10` : '—'}
                </span>
              </div>
              <div>
                <span className="text-neutral-500 font-semibold block">{tr('Avg Mental Noise')}</span>
                <span className="text-lg sm:text-2xl font-black text-black mt-1 block">
                  🧠 {avgNoise !== undefined ? `${avgNoise} / 10` : '—'}
                </span>
              </div>
              <div>
                <span className="text-neutral-500 font-semibold block">{tr('Avg Sleep')}</span>
                <span className="text-lg sm:text-2xl font-black text-black mt-1 block">
                  😴 {avgSleep !== undefined ? `${avgSleep} ${tr('hrs')}` : '—'}
                </span>
              </div>
              <div>
                <span className="text-neutral-500 font-semibold block">{tr('Movement Days')}</span>
                <span className="text-lg sm:text-2xl font-black text-black mt-1 block">
                  🏃 {exerciseCount} / {recentEntries.length}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-black text-black uppercase tracking-wider font-mono block">
                  {tr('What gave you energy this week?')}
                </label>
                <textarea
                  rows={2}
                  placeholder={tr('Activities, environments, interactions, habits...')}
                  value={gaveEnergy}
                  onChange={(e) => setGaveEnergy(e.target.value)}
                  className="w-full p-4 text-sm sm:text-base rounded-2xl bg-white border border-neutral-300 outline-none focus:border-[#b85d2b] text-black placeholder:text-neutral-400 resize-none leading-relaxed font-medium"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-black text-black uppercase tracking-wider font-mono block">
                  {tr('What consumed energy?')}
                </label>
                <textarea
                  rows={2}
                  placeholder={tr('Friction, overthinking, unresolved loops...')}
                  value={consumedEnergy}
                  onChange={(e) => setConsumedEnergy(e.target.value)}
                  className="w-full p-4 text-sm sm:text-base rounded-2xl bg-white border border-neutral-300 outline-none focus:border-[#b85d2b] text-black placeholder:text-neutral-400 resize-none leading-relaxed font-medium"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-black text-black uppercase tracking-wider font-mono block">
                  {tr('What repeated?')}
                </label>
                <input
                  type="text"
                  placeholder={tr('Patterns or behaviors noticed repeatedly...')}
                  value={repeated}
                  onChange={(e) => setRepeated(e.target.value)}
                  className="w-full py-3 px-4 text-sm sm:text-base rounded-2xl bg-white border border-neutral-300 outline-none focus:border-[#b85d2b] text-black placeholder:text-neutral-400 font-medium"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-black text-black uppercase tracking-wider font-mono block">
                  {tr('What worked without forcing it?')}
                </label>
                <input
                  type="text"
                  placeholder={tr('Natural momentum and low-resistance actions...')}
                  value={workedWithoutForcing}
                  onChange={(e) => setWorkedWithoutForcing(e.target.value)}
                  className="w-full py-3 px-4 text-sm sm:text-base rounded-2xl bg-white border border-neutral-300 outline-none focus:border-[#b85d2b] text-black placeholder:text-neutral-400 font-medium"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-black text-black uppercase tracking-wider font-mono block">
                  {tr('What should change next week?')}
                </label>
                <input
                  type="text"
                  placeholder={tr('Areas to adjust or let go of...')}
                  value={shouldChange}
                  onChange={(e) => setShouldChange(e.target.value)}
                  className="w-full py-3 px-4 text-sm sm:text-base rounded-2xl bg-white border border-neutral-300 outline-none focus:border-[#b85d2b] text-black placeholder:text-neutral-400 font-medium"
                />
              </div>

              {/* THE CORE QUESTION */}
              <div className="p-6 sm:p-7 rounded-2xl bg-white border-2 border-[#b85d2b] space-y-3">
                <label className="text-base sm:text-lg font-black text-black flex items-center space-x-2.5">
                  <Sparkles className="w-5 h-5 text-[#b85d2b]" />
                  <span>{tr('What is the ONE important change for the next iteration?')}</span>
                </label>
                <p className="text-xs sm:text-sm text-neutral-600 font-mono">
                  {tr('Avoid changing multiple things at once. Select one variable to tune.')}
                </p>
                <input
                  type="text"
                  required
                  placeholder={tr('e.g. Stop looking at phone before breakfast...')}
                  value={oneChange}
                  onChange={(e) => setOneChange(e.target.value)}
                  className="w-full py-3.5 px-4 text-base sm:text-lg font-bold rounded-xl bg-neutral-100 border border-neutral-300 outline-none focus:border-[#b85d2b] text-black placeholder:text-neutral-400 shadow-2xs font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setIsConductingReview(false)}
                  className="py-3 px-5 rounded-xl text-neutral-600 hover:bg-neutral-200 font-bold text-sm font-mono"
                >
                  {tr('Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSaved}
                  className="py-3 px-8 rounded-full bg-[#b85d2b] hover:bg-[#a24f22] text-white font-black text-sm shadow-md transition-all active:scale-95"
                >
                  {isSaved ? tr('Review Saved!') : tr('Complete Review')}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* PAST REVIEWS LIST */}
        <div className="space-y-6">
          <h3 className="font-black text-xl text-black">
            {tr('Past Iterations & Reviews')}
          </h3>

          {reviews.length === 0 ? (
            <div className="p-10 text-center bg-white text-neutral-600 rounded-[28px] sm:rounded-[32px] border border-neutral-300 font-mono text-sm shadow-xs">
              {tr('No reviews completed yet. Conduct your first weekly review anytime!')}
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] bg-white text-black border border-neutral-300 space-y-5 shadow-xs"
              >
                <div className="flex items-center justify-between border-b border-neutral-300/80 pb-3">
                  <div className="flex items-center space-x-2.5 text-sm font-bold text-black font-mono">
                    <Calendar className="w-4 h-4 text-[#b85d2b]" />
                    <span>{tr('Week of {date}', { date: rev.weekStartDate })}</span>
                  </div>
                  <span className="text-xs text-neutral-500 font-mono">
                    {formatDetailedDate(rev.createdAt, languageMeta.locale)}
                  </span>
                </div>

                {/* The ONE Change Highlight */}
                <div className="p-4 sm:p-5 rounded-2xl bg-[#f4f4f6] border border-[#b85d2b]/40 text-black">
                  <span className="font-black block uppercase tracking-wider text-xs text-[#b85d2b] font-mono">
                    {tr('The One Chosen Change:')}
                  </span>
                  <p className="text-base sm:text-lg font-bold mt-1 text-black font-mono">"{rev.oneChange}"</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-neutral-800">
                  {rev.gaveEnergy && (
                    <div className="space-y-0.5">
                      <span className="font-bold text-neutral-500 font-mono text-xs uppercase tracking-wider block">
                        {tr('Gave Energy:')}
                      </span>
                      <p className="font-medium">{rev.gaveEnergy}</p>
                    </div>
                  )}
                  {rev.consumedEnergy && (
                    <div className="space-y-0.5">
                      <span className="font-bold text-neutral-500 font-mono text-xs uppercase tracking-wider block">
                        {tr('Consumed Energy:')}
                      </span>
                      <p className="font-medium">{rev.consumedEnergy}</p>
                    </div>
                  )}
                  {rev.workedWithoutForcing && (
                    <div className="space-y-0.5">
                      <span className="font-bold text-neutral-500 font-mono text-xs uppercase tracking-wider block">
                        {tr('Worked Naturally:')}
                      </span>
                      <p className="font-medium">{rev.workedWithoutForcing}</p>
                    </div>
                  )}
                  {rev.repeated && (
                    <div className="space-y-0.5">
                      <span className="font-bold text-neutral-500 font-mono text-xs uppercase tracking-wider block">
                        {tr('Repeated:')}
                      </span>
                      <p className="font-medium">{rev.repeated}</p>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
