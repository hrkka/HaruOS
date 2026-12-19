export type ReviewPeriodType = 'weekly' | '7days' | '14days' | '30days' | 'custom';

export interface ReviewPeriod {
  type: ReviewPeriodType;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  label: string;
}

export interface SystemSnapshotData {
  periodLabel: string;
  totalDays: number;
  journalEntriesCount: number;
  stateCheckinsCount: number;
  avgEnergy: number | null;
  energyRange?: { min: number; max: number };
  avgNoise: number | null;
  noiseRange?: { min: number; max: number };
  sleepDurationAvgFormatted: string | null;
  exerciseSessionsCount: number;
}

export interface PillarReviewData {
  sleep: {
    avgDurationMinutes: number;
    avgBedtime?: string;
    avgWaketime?: string;
    prevBedtime?: string;
    bedtimeShiftMinutes?: number;
    prevAvgDurationMinutes?: number;
  };
  health: {
    exerciseSessions: number;
    prevExerciseSessions?: number;
    nutritionDaysRecorded: number;
  };
  relationship?: {
    enabled: boolean;
    avgConnection?: number;
    avgAutonomy?: number;
    avgRespect?: number;
    events?: string[];
  };
  otherPillars: {
    id: string;
    name: string;
    icon?: string;
    metricValues: Record<string, any>;
  }[];
}

export interface ProjectReviewData {
  id: string;
  name: string;
  icon?: string;
  sessionsCount: number;
  studyTimeFormatted?: string;
  progressNotes: string[];
}

export interface ExperimentReviewData {
  id: string;
  name: string;
  icon?: string;
  status: string;
  reviewDate?: string;
  activityCount: number;
  evidenceCollected: string[];
  unanswered: string[];
}

export interface StateDistributionData {
  totalCheckins: number;
  stateCounts: {
    stateId: string;
    name: string;
    emoji: string;
    count: number;
    percentage: number;
  }[];
  mostCommonState?: {
    name: string;
    emoji: string;
    count: number;
  };
}

export interface ObservedAssociationData {
  id: string;
  title: string;
  observation: string;
  sampleSize: number;
  comparison?: {
    groupA: { label: string; value: string | number; n: number };
    groupB: { label: string; value: string | number; n: number };
  };
}

export interface PeriodChangesData {
  sleepDurationDiffMinutes?: number;
  bedtimeShiftMinutes?: number;
  exerciseSessions: { prev: number; curr: number };
  energy: { prev: number | null; curr: number | null };
  noise: { prev: number | null; curr: number | null };
  projectSessions: { prev: number; curr: number };
}

export interface JournalSignalsData {
  frequentlyMentioned: string[];
  newTopics: string[];
  repeatedFriction: string[];
}

export interface MaintenanceData {
  items: string[];
  notes: string[];
}

export interface SystemReflectionAnswers {
  gaveEnergy?: string;
  consumedEnergy?: string;
  repeated?: string;
  feltUnnecessarilyDifficult?: string;
  workedNaturally?: string;
  demandedMoreAttention?: string;
  overloadStatus?: 'overloaded' | 'stable' | 'underloaded';
}

export type NextDecisionOption =
  | 'keep_unchanged'
  | 'observe_more'
  | 'modify_one_variable'
  | 'archive_something'
  | 'activate_something'
  | 'dont_know_yet';

export interface SystemDecision {
  nextAction: NextDecisionOption;
  oneVariable?: string;
  decisionNote?: string;
}

export interface FullReviewReport {
  id: string;
  createdAt: number;
  period: ReviewPeriod;
  snapshot: SystemSnapshotData;
  pillars: PillarReviewData;
  projects: ProjectReviewData[];
  experiments: ExperimentReviewData[];
  stateDistribution: StateDistributionData;
  observedAssociations: ObservedAssociationData[];
  changes: PeriodChangesData;
  journalSignals: JournalSignalsData;
  maintenance: MaintenanceData;
  reflections: SystemReflectionAnswers;
  decision: SystemDecision;
  aiReportText?: string;
}
