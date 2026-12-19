export const formatNoteDate = (
  timestamp: number,
  locale?: string,
  yesterdayLabel: string = 'Yesterday'
): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const loc = locale || undefined;

  // If today: format time (e.g., "3:45 PM")
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) {
    return date.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' });
  }

  // If yesterday
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isYesterday) {
    return yesterdayLabel;
  }

  // If within last 7 days
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 7) {
    return date.toLocaleDateString(loc, { weekday: 'short' });
  }

  // Same year
  if (date.getFullYear() === now.getFullYear()) {
    return date.toLocaleDateString(loc, { month: 'short', day: 'numeric' });
  }

  // Different year
  return date.toLocaleDateString(loc, { month: 'short', day: 'numeric', year: 'numeric' });
};

export const formatDetailedDate = (timestamp: number, locale?: string): string => {
  const date = new Date(timestamp);
  return date.toLocaleDateString(locale || undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};
