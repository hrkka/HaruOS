export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export interface StateOption {
  id: string;
  name: string;
  emoji: string;
  description?: string;
  isArchived: boolean;
  order: number;
}

export interface NeedOption {
  id: string;
  name: string;
  emoji?: string;
  isArchived: boolean;
  order: number;
}

export interface StateContext {
  whatAreYouDoing?: string;
  whereAreYou?: string;
  whoAreYouWith?: string;
  whatHappened?: string;
  note?: string;
  tags?: string[];
}

export interface StateCheckin {
  id: string;
  timestamp: number; // epoch ms
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  timeOfDay: TimeOfDay;
  stateIds: string[]; // Multiple states selected to register the moment
  stateId?: string; // Fallback / primary state for backwards compatibility
  energy?: number; // 1-10 scale
  mentalNoise?: number; // 1-10 scale
  needs: string[]; // IDs or names of needs selected
  context?: StateContext;
}

export interface StateConfig {
  states: StateOption[];
  needs: NeedOption[];
}

export interface PatternObservation {
  id: string;
  title: string;
  observation: string; // Neutral language: "was associated with", "occurred more frequently", "the data shows"
  metricComparison?: {
    groupA: { label: string; value: number | string; n: number };
    groupB: { label: string; value: number | string; n: number };
  };
  sampleSize: number;
  category: 'time_of_day' | 'sleep' | 'exercise' | 'needs' | 'state_frequency';
}
