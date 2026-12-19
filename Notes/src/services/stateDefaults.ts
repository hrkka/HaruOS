import type { StateConfig, StateCheckin, TimeOfDay } from '../types/state';

export const deriveTimeOfDay = (date: Date = new Date()): TimeOfDay => {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 23) return 'evening';
  return 'night';
};

export const getTimeOfDayLabel = (timeOfDay: TimeOfDay): string => {
  switch (timeOfDay) {
    case 'morning':
      return 'Morning (05:00 - 11:59)';
    case 'afternoon':
      return 'Afternoon (12:00 - 17:59)';
    case 'evening':
      return 'Evening (18:00 - 22:59)';
    case 'night':
      return 'Night (23:00 - 04:59)';
  }
};

export const DEFAULT_STATE_CONFIG: StateConfig = {
  states: [
    { id: 'state-calm', name: 'Calm', emoji: '🌊', order: 1, isArchived: false, description: 'Grounded, peaceful, steady presence' },
    { id: 'state-good', name: 'Good', emoji: '☀️', order: 2, isArchived: false, description: 'Positive, lighthearted, capable' },
    { id: 'state-neutral', name: 'Neutral', emoji: '⚖️', order: 3, isArchived: false, description: 'Balanced baseline, neither high nor low' },
    { id: 'state-focused', name: 'Focused', emoji: '🎯', order: 4, isArchived: false, description: 'Engaged, absorbed in task, clear objective' },
    { id: 'state-tired', name: 'Tired', emoji: '🥱', order: 5, isArchived: false, description: 'Physical fatigue, heavy eyelids, low charge' },
    { id: 'state-low', name: 'Low', emoji: '🌧️', order: 6, isArchived: false, description: 'Subdued mood, reduced emotional reserve' },
    { id: 'state-irritated', name: 'Irritated', emoji: '🌩️', order: 7, isArchived: false, description: 'Sensory or relational friction, short fuse' },
    { id: 'state-anxious', name: 'Anxious', emoji: '🌀', order: 8, isArchived: false, description: 'Anticipatory dread, hypervigilance, tightness' },
    { id: 'state-overstimulated', name: 'Overstimulated', emoji: '⚡', order: 9, isArchived: false, description: 'Sensory overload, input saturation' },
    { id: 'state-restless', name: 'Restless', emoji: '〰️', order: 10, isArchived: false, description: 'Agitated, inability to settle, fidgety' },
    { id: 'state-unmotivated', name: 'Unmotivated', emoji: '🌫️', order: 11, isArchived: false, description: 'Lack of momentum, friction initiating tasks' },
  ],
  needs: [
    { id: 'need-continue', name: 'Continue what I am doing', emoji: '➡️', order: 1, isArchived: false },
    { id: 'need-rest', name: 'Rest', emoji: '🛋️', order: 2, isArchived: false },
    { id: 'need-be-alone', name: 'Be alone', emoji: '🧘', order: 3, isArchived: false },
    { id: 'need-move', name: 'Move / exercise', emoji: '🏃', order: 4, isArchived: false },
    { id: 'need-food-water', name: 'Food / water', emoji: '💧', order: 5, isArchived: false },
    { id: 'need-talk', name: 'Talk to someone', emoji: '💬', order: 6, isArchived: false },
    { id: 'need-mental-dump', name: 'Mental dump', emoji: '📝', order: 7, isArchived: false },
    { id: 'need-change-env', name: 'Change environment', emoji: '🌿', order: 8, isArchived: false },
    { id: 'need-entertainment', name: 'Entertainment', emoji: '🎧', order: 9, isArchived: false },
    { id: 'need-dont-know', name: "I don't know", emoji: '❓', order: 10, isArchived: false },
  ],
};

export const DEFAULT_STATE_CHECKINS: StateCheckin[] = [
  // Today's entries
  {
    id: 'checkin-today-1',
    timestamp: new Date('2026-09-26T09:20:00').getTime(),
    date: '2026-09-26',
    time: '09:20',
    timeOfDay: 'morning',
    stateIds: ['state-focused'],
    stateId: 'state-focused',
    energy: 8,
    mentalNoise: 3,
    needs: ['need-continue'],
    context: {
      whatAreYouDoing: 'Drafting system architecture for HaruOs suite',
      whereAreYou: 'Desk / Home office',
      whoAreYouWith: 'Solo',
      tags: ['deep-work', 'planning'],
    },
  },
  {
    id: 'checkin-today-2',
    timestamp: new Date('2026-09-26T14:45:00').getTime(),
    date: '2026-09-26',
    time: '14:45',
    timeOfDay: 'afternoon',
    stateIds: ['state-irritated', 'state-overstimulated'],
    stateId: 'state-irritated',
    energy: 5,
    mentalNoise: 8,
    needs: ['need-change-env', 'need-food-water'],
    context: {
      whatAreYouDoing: 'Debug session interrupted by notifications',
      whereAreYou: 'Office',
      whatHappened: 'Multiple unexpected pings broke flow',
      tags: ['interruptions'],
    },
  },
  {
    id: 'checkin-today-3',
    timestamp: new Date('2026-09-26T19:30:00').getTime(),
    date: '2026-09-26',
    time: '19:30',
    timeOfDay: 'evening',
    stateIds: ['state-calm', 'state-good'],
    stateId: 'state-calm',
    energy: 6,
    mentalNoise: 4,
    needs: ['need-rest', 'need-talk'],
    context: {
      whatAreYouDoing: 'Decompressing after finishing core module',
      whereAreYou: 'Living room',
      whoAreYouWith: 'Partner',
      tags: ['evening-reset'],
    },
  },
  // Yesterday's entries
  {
    id: 'checkin-prev-1',
    timestamp: new Date('2026-09-25T08:45:00').getTime(),
    date: '2026-09-25',
    time: '08:45',
    timeOfDay: 'morning',
    stateIds: ['state-good'],
    stateId: 'state-good',
    energy: 7,
    mentalNoise: 3,
    needs: ['need-continue'],
    context: {
      whatAreYouDoing: 'Morning coffee and review',
      whereAreYou: 'Kitchen',
      tags: ['morning-routine'],
    },
  },
  {
    id: 'checkin-prev-2',
    timestamp: new Date('2026-09-25T15:10:00').getTime(),
    date: '2026-09-25',
    time: '15:10',
    timeOfDay: 'afternoon',
    stateIds: ['state-tired', 'state-low'],
    stateId: 'state-tired',
    energy: 4,
    mentalNoise: 6,
    needs: ['need-rest', 'need-move'],
    context: {
      whatAreYouDoing: 'Mid-afternoon slump after prolonged sitting',
      whereAreYou: 'Desk',
      tags: ['slump'],
    },
  },
  {
    id: 'checkin-prev-3',
    timestamp: new Date('2026-09-25T21:15:00').getTime(),
    date: '2026-09-25',
    time: '21:15',
    timeOfDay: 'evening',
    stateIds: ['state-calm'],
    stateId: 'state-calm',
    energy: 5,
    mentalNoise: 3,
    needs: ['need-rest', 'need-be-alone'],
    context: {
      whatAreYouDoing: 'Reading book',
      whereAreYou: 'Bedroom',
      tags: ['reading'],
    },
  },
  // 2 days ago entries
  {
    id: 'checkin-prev2-1',
    timestamp: new Date('2026-09-24T10:00:00').getTime(),
    date: '2026-09-24',
    time: '10:00',
    timeOfDay: 'morning',
    stateIds: ['state-focused'],
    stateId: 'state-focused',
    energy: 8,
    mentalNoise: 2,
    needs: ['need-continue'],
    context: {
      whatAreYouDoing: 'Sprint on Notes feature',
      whereAreYou: 'Desk',
      tags: ['code'],
    },
  },
  {
    id: 'checkin-prev2-2',
    timestamp: new Date('2026-09-24T16:30:00').getTime(),
    date: '2026-09-24',
    time: '16:30',
    timeOfDay: 'afternoon',
    stateIds: ['state-overstimulated', 'state-restless'],
    stateId: 'state-overstimulated',
    energy: 6,
    mentalNoise: 7,
    needs: ['need-be-alone', 'need-change-env'],
    context: {
      whatAreYouDoing: 'Back to back meetings',
      whereAreYou: 'Office',
      tags: ['social-battery'],
    },
  },
  {
    id: 'checkin-prev2-3',
    timestamp: new Date('2026-09-24T22:00:00').getTime(),
    date: '2026-09-24',
    time: '22:00',
    timeOfDay: 'evening',
    stateIds: ['state-neutral'],
    stateId: 'state-neutral',
    energy: 5,
    mentalNoise: 4,
    needs: ['need-rest'],
    context: {
      whatAreYouDoing: 'Preparing for sleep',
      whereAreYou: 'Home',
      tags: ['winddown'],
    },
  },
];
