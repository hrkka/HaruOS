import React, { useState } from 'react';
import type { WeeklyReview, JournalEntry, SystemConfig } from '../../types/diary';
import { RefreshCw, Sparkles, Calendar } from 'lucide-react';
import { formatDetailedDate } from '../../utils/date';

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
    <div className="flex-1 h-full overflow-y-auto bg-neutral-50 dark:bg-[#141416] p-4 sm:p-8 lg:p-12 transition-colors duration-200">
      <div className="max-w-5xl xl:max-w-6xl mx-auto space-y-8 sm:space-y-10 pb-24">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/60 dark:border-neutral-800/80 pb-6">
          <div>
            <span className="text-xs sm:text-sm font-bold tracking-wider text-amber-600 dark:text-amber-400 uppercase">
              System Iteration
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-neutral-900 dark:text-neutral-100 tracking-tight mt-1">
              Reviews & Retrospectives
            </h2>
            <p className="text-sm sm:text-base text-neutral-500 dark:text-neutral-400 mt-1">
              Live &rarr; Observe &rarr; Record &rarr; Review &rarr; Adjust ONE variable.
            </p>
          </div>

          {!isConductingReview && (
            <button
              onClick={() => setIsConductingReview(true)}
              className="py-2.5 px-5 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-sm transition-all shadow-sm flex items-center space-x-2 shrink-0"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Start Weekly Review</span>
            </button>
          )}
        </div>

        {/* ACTIVE REVIEW FORM */}
        {isConductingReview && (
          <div className="p-6 sm:p-9 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-8 shadow-sm animate-in fade-in">
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-4">
              <div>
                <h3 className="font-extrabold text-xl text-neutral-900 dark:text-neutral-100">
                  Weekly System Review
                </h3>
                <span className="text-xs sm:text-sm text-neutral-400">
                  Reflecting on the past 7 days ({recentEntries.length} entries recorded)
                </span>
              </div>
              <button
                onClick={() => setIsConductingReview(false)}
                className="text-xs sm:text-sm font-semibold text-neutral-400 hover:text-neutral-600"
              >
                Cancel
              </button>
            </div>

            {/* Aggregated Telemetry Snapshot */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-700/60 text-xs sm:text-sm">
              <div>
                <span className="text-neutral-400 font-medium block">Avg Energy</span>
                <span className="text-lg sm:text-2xl font-black text-neutral-900 dark:text-neutral-100 mt-1 block">
                  ⚡ {avgEnergy !== undefined ? `${avgEnergy} / 10` : '—'}
                </span>
              </div>
              <div>
                <span className="text-neutral-400 font-medium block">Avg Mental Noise</span>
                <span className="text-lg sm:text-2xl font-black text-neutral-900 dark:text-neutral-100 mt-1 block">
                  🧠 {avgNoise !== undefined ? `${avgNoise} / 10` : '—'}
                </span>
              </div>
              <div>
                <span className="text-neutral-400 font-medium block">Avg Sleep</span>
                <span className="text-lg sm:text-2xl font-black text-neutral-900 dark:text-neutral-100 mt-1 block">
                  😴 {avgSleep !== undefined ? `${avgSleep} hrs` : '—'}
                </span>
              </div>
              <div>
                <span className="text-neutral-400 font-medium block">Movement Days</span>
                <span className="text-lg sm:text-2xl font-black text-neutral-900 dark:text-neutral-100 mt-1 block">
                  🏃 {exerciseCount} / {recentEntries.length}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-6">
              <div className="space-y-2">
                <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                  What gave you energy this week?
                </label>
                <textarea
                  rows={2}
                  placeholder="Activities, environments, interactions, habits..."
                  value={gaveEnergy}
                  onChange={(e) => setGaveEnergy(e.target.value)}
                  className="w-full p-4 text-base rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100 resize-none leading-relaxed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                  What consumed energy?
                </label>
                <textarea
                  rows={2}
                  placeholder="Friction, overthinking, unresolved loops..."
                  value={consumedEnergy}
                  onChange={(e) => setConsumedEnergy(e.target.value)}
                  className="w-full p-4 text-base rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100 resize-none leading-relaxed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                  What repeated?
                </label>
                <input
                  type="text"
                  placeholder="Patterns or behaviors noticed repeatedly..."
                  value={repeated}
                  onChange={(e) => setRepeated(e.target.value)}
                  className="w-full py-3 px-4 text-base rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100"
                />
              </div>

              <div className="space-y-2">
                <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                  What worked without forcing it?
                </label>
                <input
                  type="text"
                  placeholder="Natural momentum and low-resistance actions..."
                  value={workedWithoutForcing}
                  onChange={(e) => setWorkedWithoutForcing(e.target.value)}
                  className="w-full py-3 px-4 text-base rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100"
                />
              </div>

              <div className="space-y-2">
                <label className="text-base font-bold text-neutral-800 dark:text-neutral-200 block">
                  What should change next week?
                </label>
                <input
                  type="text"
                  placeholder="Areas to adjust or let go of..."
                  value={shouldChange}
                  onChange={(e) => setShouldChange(e.target.value)}
                  className="w-full py-3 px-4 text-base rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100"
                />
              </div>

              {/* THE CORE QUESTION */}
              <div className="p-6 sm:p-7 rounded-3xl bg-amber-50/70 dark:bg-amber-950/20 border-2 border-amber-400 space-y-3">
                <label className="text-base sm:text-lg font-black text-amber-950 dark:text-amber-200 flex items-center space-x-2.5">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <span>What is the ONE important change for the next iteration?</span>
                </label>
                <p className="text-xs sm:text-sm text-neutral-500">
                  Avoid changing multiple things at once. Select one variable to tune.
                </p>
                <input
                  type="text"
                  required
                  placeholder="e.g. Stop looking at phone before breakfast..."
                  value={oneChange}
                  onChange={(e) => setOneChange(e.target.value)}
                  className="w-full py-3.5 px-4 text-base sm:text-lg font-bold rounded-2xl bg-white dark:bg-neutral-800 border border-amber-300 dark:border-amber-600 outline-none text-neutral-900 dark:text-neutral-100 shadow-xs"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setIsConductingReview(false)}
                  className="py-3 px-5 rounded-2xl text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-bold text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaved}
                  className="py-3 px-8 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm shadow-md transition-all active:scale-95"
                >
                  {isSaved ? 'Review Saved!' : 'Complete Review'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* PAST REVIEWS LIST */}
        <div className="space-y-6">
          <h3 className="font-extrabold text-xl text-neutral-900 dark:text-neutral-100">
            Past Iterations & Reviews
          </h3>

          {reviews.length === 0 ? (
            <div className="p-10 text-center bg-white dark:bg-[#1c1c1f] rounded-3xl border border-neutral-200/80 dark:border-neutral-800 text-neutral-400 text-sm">
              No reviews completed yet. Conduct your first weekly review anytime!
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1c1c1f] border border-neutral-200/80 dark:border-neutral-800 space-y-5 shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
                  <div className="flex items-center space-x-2.5 text-sm font-bold text-neutral-600 dark:text-neutral-400">
                    <Calendar className="w-4 h-4 text-amber-500" />
                    <span>Week of {rev.weekStartDate}</span>
                  </div>
                  <span className="text-xs text-neutral-400">
                    {formatDetailedDate(rev.createdAt)}
                  </span>
                </div>

                {/* The ONE Change Highlight */}
                <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200">
                  <span className="font-extrabold block uppercase tracking-wider text-xs text-amber-600 dark:text-amber-400">
                    The One Chosen Change:
                  </span>
                  <p className="text-base sm:text-lg font-bold mt-1">"{rev.oneChange}"</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-neutral-700 dark:text-neutral-300">
                  {rev.gaveEnergy && (
                    <div className="space-y-0.5">
                      <span className="font-bold text-neutral-400 text-xs uppercase tracking-wider block">
                        Gave Energy:
                      </span>
                      <p>{rev.gaveEnergy}</p>
                    </div>
                  )}
                  {rev.consumedEnergy && (
                    <div className="space-y-0.5">
                      <span className="font-bold text-neutral-400 text-xs uppercase tracking-wider block">
                        Consumed Energy:
                      </span>
                      <p>{rev.consumedEnergy}</p>
                    </div>
                  )}
                  {rev.workedWithoutForcing && (
                    <div className="space-y-0.5">
                      <span className="font-bold text-neutral-400 text-xs uppercase tracking-wider block">
                        Worked Naturally:
                      </span>
                      <p>{rev.workedWithoutForcing}</p>
                    </div>
                  )}
                  {rev.repeated && (
                    <div className="space-y-0.5">
                      <span className="font-bold text-neutral-400 text-xs uppercase tracking-wider block">
                        Repeated:
                      </span>
                      <p>{rev.repeated}</p>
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
