import type { FullReviewReport } from '../types/review';
import { generateReviewReport } from './reviewEngine';

const REVIEWS_STORAGE_KEY = 'haruos_saved_reviews_v2';

export const loadSavedReviews = (): FullReviewReport[] => {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) {
      // Seed default weekly review
      const defaultWeekly = generateReviewReport({
        type: 'weekly',
        startDate: '2026-09-20',
        endDate: '2026-09-26',
        label: 'Weekly Review (Sep 20 – Sep 26)',
      });
      const seeded = [defaultWeekly];
      saveAllReviews(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to load saved reviews', e);
    return [];
  }
};

export const saveAllReviews = (reviews: FullReviewReport[]): void => {
  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
  } catch (e) {
    console.error('Failed to save reviews', e);
  }
};

export const saveReviewReport = (report: FullReviewReport): void => {
  const existing = loadSavedReviews();
  // If report with same id exists, update it, otherwise prepend
  const updated = existing.some((r) => r.id === report.id)
    ? existing.map((r) => (r.id === report.id ? report : r))
    : [report, ...existing];
  saveAllReviews(updated);
};

export const deleteSavedReview = (id: string): void => {
  const existing = loadSavedReviews();
  const updated = existing.filter((r) => r.id !== id);
  saveAllReviews(updated);
};

export const getReviewById = (id: string): FullReviewReport | null => {
  const reviews = loadSavedReviews();
  return reviews.find((r) => r.id === id) || null;
};
