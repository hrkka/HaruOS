export type AreaCategory = 'pillar' | 'project' | 'experiment' | 'incubation' | 'maintenance';

export type ExperimentStatus =
  | 'testing'
  | 'validated'
  | 'rejected'
  | 'extended'
  | 'moved_to_project'
  | 'moved_to_incubation';

export interface LifeArea {
  id: string;
  name: string;
  category: AreaCategory;
  icon?: string;
  description?: string;
  status: 'active' | 'completed' | 'archived' | ExperimentStatus;
  startDate: string;
  endDate?: string;
  // Specific to experiments
  hypothesis?: string;
  reviewDate?: string;
  // Specific to projects
  customPrompt?: string;
  isArchived: boolean;
}

export type TrackingMethod =
  | 'boolean'
  | 'scale_1_10'
  | 'number'
  | 'duration'
  | 'text'
  | 'multiple_choice'
  | 'counter';

export type MetricFrequency = 'daily' | 'specific_days' | 'weekly' | 'optional';

export type CheckinTime = 'morning' | 'evening' | 'both' | 'manual';

export interface MetricConfig {
  id: string;
  name: string;
  icon: string;
  category: AreaCategory;
  areaId?: string; // Optional link to specific LifeArea (e.g. project or pillar)
  trackingMethod: TrackingMethod;
  options?: string[]; // For multiple_choice
  unit?: string; // e.g., 'hrs', 'mins', 'times'
  min?: number;
  max?: number;
  frequency: MetricFrequency;
  askDuring: CheckinTime;
  active: boolean;
  startDate: string;
  endDate?: string;
  description?: string;
}

export type JournalMode = 'quick' | 'normal' | 'deep';
export type EntryType = 'morning' | 'evening';

export interface RelationshipReflection {
  reflected: boolean;
  connection?: number; // 1-10
  autonomy?: number; // 1-10
  respect?: number; // 1-10
  broughtCloser?: string;
  createdDistance?: string;
  followUpNeeded?: boolean;
  selfContribution?: string;
}

export interface ProjectUpdate {
  projectId: string;
  metricValues?: Record<string, any>;
  notes?: string;
}

export interface ExperimentUpdate {
  experimentId: string;
  investigated?: string;
  learned?: string;
  nextQuestion?: string;
}

export interface ShutdownState {
  hasUnsolvedItems: boolean;
  unsolvedThought?: string;
  canWaitUntilTomorrow?: boolean;
  resumePoint?: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  entryType: EntryType;
  mode: JournalMode;
  metricValues: Record<string, any>; // metricId -> value
  responses: {
    // Quick & Common
    anythingImportant?: string;
    tomorrowPlan?: string;
    // Normal Mode
    howAreYou?: string;
    whatMattered?: string;
    movedForward?: string;
    needsAttentionTomorrow?: string;
    // Deep Mode Prompts
    mentalDump?: string;
    friction?: string;
    pattern?: string;
    invisibleMaintenance?: string;
    incubation?: string;
    // State reflection integration
    stateReflection?: string;
    reflectedStateIds?: string[];
  };
  relationship?: RelationshipReflection;
  projectUpdates?: ProjectUpdate[];
  experimentUpdates?: ExperimentUpdate[];
  shutdown?: ShutdownState;
  customSections?: { id: string; title: string; content: string }[];
}

export interface CaptureItem {
  id: string;
  text: string;
  category: AreaCategory | 'unclassified';
  areaId?: string;
  createdAt: number;
  processed: boolean;
  notes?: string;
}

export interface WeeklyReview {
  id: string;
  weekStartDate: string;
  createdAt: number;
  metricsSummary: {
    avgEnergy?: number;
    avgNoise?: number;
    avgSleep?: number;
    exerciseRate?: number;
  };
  gaveEnergy: string;
  consumedEnergy: string;
  repeated: string;
  workedWithoutForcing: string;
  shouldChange: string;
  oneChange: string; // "What is the ONE important change for the next iteration?"
}

export interface SystemConfig {
  areas: LifeArea[];
  metrics: MetricConfig[];
}
