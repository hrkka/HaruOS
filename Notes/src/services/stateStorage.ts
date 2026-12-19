import type {
  StateConfig,
  StateCheckin,
  StateOption,
  NeedOption,
  PatternObservation,
} from '../types/state';
import {
  DEFAULT_STATE_CONFIG,
  DEFAULT_STATE_CHECKINS,
  deriveTimeOfDay,
} from './stateDefaults';
import { loadJournalEntries } from './diaryStorage';
import type { LanguageCode } from '../types/account';
import { translatePhrase, translateDynamicText } from '../i18n/phraseBook';

const STATE_CONFIG_KEY = 'haruos_state_config_v1';
const STATE_ENTRIES_KEY = 'haruos_state_entries_v1';

export const loadStateConfig = (): StateConfig => {
  try {
    const raw = localStorage.getItem(STATE_CONFIG_KEY);
    if (!raw) {
      saveStateConfig(DEFAULT_STATE_CONFIG);
      return DEFAULT_STATE_CONFIG;
    }
    const parsed = JSON.parse(raw);
    // Ensure all arrays exist
    return {
      states: parsed.states || DEFAULT_STATE_CONFIG.states,
      needs: parsed.needs || DEFAULT_STATE_CONFIG.needs,
    };
  } catch (e) {
    console.error('Failed to load state config', e);
    return DEFAULT_STATE_CONFIG;
  }
};

export const saveStateConfig = (config: StateConfig): void => {
  try {
    localStorage.setItem(STATE_CONFIG_KEY, JSON.stringify(config));
  } catch (e) {
    console.error('Failed to save state config', e);
  }
};

export const loadStateCheckins = (): StateCheckin[] => {
  try {
    const raw = localStorage.getItem(STATE_ENTRIES_KEY);
    if (!raw) {
      saveStateCheckins(DEFAULT_STATE_CHECKINS);
      return DEFAULT_STATE_CHECKINS;
    }
    const parsed = JSON.parse(raw);
    const arr = Array.isArray(parsed) ? parsed : DEFAULT_STATE_CHECKINS;
    // Normalize stateIds array for every checkin
    return arr.map((entry: any) => {
      const stateIds =
        Array.isArray(entry.stateIds) && entry.stateIds.length > 0
          ? entry.stateIds
          : entry.stateId
          ? [entry.stateId]
          : [];
      return {
        ...entry,
        stateIds,
        stateId: entry.stateId || stateIds[0] || '',
      };
    });
  } catch (e) {
    console.error('Failed to load state checkins', e);
    return DEFAULT_STATE_CHECKINS;
  }
};

export const saveStateCheckins = (entries: StateCheckin[]): void => {
  try {
    localStorage.setItem(STATE_ENTRIES_KEY, JSON.stringify(entries));
  } catch (e) {
    console.error('Failed to save state checkins', e);
  }
};

export const addStateCheckin = (
  checkinData: Omit<StateCheckin, 'id' | 'timestamp' | 'date' | 'time' | 'timeOfDay' | 'stateIds' | 'stateId'> & {
    stateIds?: string[];
    stateId?: string;
    customDate?: string;
    customTime?: string;
  }
): StateCheckin => {
  const entries = loadStateCheckins();
  const now = new Date();
  
  const dateStr = checkinData.customDate || now.toISOString().slice(0, 10);
  const timeStr = checkinData.customTime || `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  // Calculate timeOfDay from the provided time or current time
  let hours = now.getHours();
  if (checkinData.customTime) {
    const parts = checkinData.customTime.split(':');
    if (parts.length >= 1) hours = parseInt(parts[0], 10);
  }
  
  const tempDate = new Date();
  tempDate.setHours(hours);
  const timeOfDay = deriveTimeOfDay(tempDate);

  const stateIds =
    checkinData.stateIds && checkinData.stateIds.length > 0
      ? checkinData.stateIds
      : checkinData.stateId
      ? [checkinData.stateId]
      : [];
  const primaryStateId = stateIds[0] || checkinData.stateId || '';

  const newCheckin: StateCheckin = {
    id: `checkin-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    date: dateStr,
    time: timeStr,
    timeOfDay,
    stateIds,
    stateId: primaryStateId,
    energy: checkinData.energy,
    mentalNoise: checkinData.mentalNoise,
    needs: checkinData.needs || [],
    context: checkinData.context,
  };

  const updated = [newCheckin, ...entries];
  saveStateCheckins(updated);
  return newCheckin;
};

export const updateStateCheckin = (checkin: StateCheckin): void => {
  const entries = loadStateCheckins();
  const updated = entries.map((e) => (e.id === checkin.id ? checkin : e));
  saveStateCheckins(updated);
};

export const deleteStateCheckin = (id: string): void => {
  const entries = loadStateCheckins();
  const updated = entries.filter((e) => e.id !== id);
  saveStateCheckins(updated);
};

export const getTodayCheckins = (dateStr?: string): StateCheckin[] => {
  const targetDate = dateStr || new Date().toISOString().slice(0, 10);
  const entries = loadStateCheckins();
  return entries
    .filter((e) => e.date === targetDate)
    .sort((a, b) => a.time.localeCompare(b.time));
};

export const getLastCheckin = (): StateCheckin | null => {
  const entries = loadStateCheckins();
  if (entries.length === 0) return null;
  // Sort descending by timestamp or date+time
  const sorted = [...entries].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  return sorted[0];
};

export const formatRelativeTime = (
  timestamp: number,
  language: LanguageCode = 'en'
): string => {
  const now = Date.now();
  const diffMs = Math.max(0, now - timestamp);
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) return translatePhrase(language, 'just now');
  if (diffMinutes === 1) return translatePhrase(language, '1 minute ago');
  if (diffMinutes < 60) return translatePhrase(language, '{n} minutes ago', { n: diffMinutes });
  if (diffHours === 1) return translatePhrase(language, '1 hour ago');
  if (diffHours < 24) return translatePhrase(language, '{n} hours ago', { n: diffHours });
  if (diffDays === 1) return translatePhrase(language, 'yesterday');
  return translatePhrase(language, '{n} days ago', { n: diffDays });
};

// =======================================================
// NEUTRAL STATISTICAL PATTERN ANALYSIS
// Strictly adhering to:
// "was associated with" / "occurred more frequently" / "the data shows"
// Reporting sample size n
// =======================================================

export const analyzePatterns = (
  language: LanguageCode = 'en'
): PatternObservation[] => {
  const checkins = loadStateCheckins();
  const journalEntries = loadJournalEntries();
  const config = loadStateConfig();
  const observations: PatternObservation[] = [];

  if (checkins.length < 3) {
    return [
      {
        id: 'obs-insufficient-data',
        title: translatePhrase(language, 'Initial Telemetry Collection'),
        observation: translatePhrase(
          language,
          'More check-in data is needed before pattern observations can be generated. The system accumulates longitudinal telemetry across days.'
        ),
        sampleSize: checkins.length,
        category: 'state_frequency',
      },
    ];
  }

  // 1. Time of Day vs Mental Noise
  const noiseByTimeOfDay: Record<string, { sum: number; count: number }> = {
    morning: { sum: 0, count: 0 },
    afternoon: { sum: 0, count: 0 },
    evening: { sum: 0, count: 0 },
    night: { sum: 0, count: 0 },
  };

  checkins.forEach((c) => {
    if (typeof c.mentalNoise === 'number' && c.timeOfDay) {
      if (noiseByTimeOfDay[c.timeOfDay]) {
        noiseByTimeOfDay[c.timeOfDay].sum += c.mentalNoise;
        noiseByTimeOfDay[c.timeOfDay].count += 1;
      }
    }
  });

  const eveningNoise = noiseByTimeOfDay.evening.count > 0 ? noiseByTimeOfDay.evening.sum / noiseByTimeOfDay.evening.count : null;
  const morningNoise = noiseByTimeOfDay.morning.count > 0 ? noiseByTimeOfDay.morning.sum / noiseByTimeOfDay.morning.count : null;

  if (eveningNoise !== null && morningNoise !== null && noiseByTimeOfDay.evening.count >= 2 && noiseByTimeOfDay.morning.count >= 2) {
    const diff = Math.abs(eveningNoise - morningNoise);
    if (diff >= 0.5) {
      const isEveningHigher = eveningNoise > morningNoise;
      observations.push({
        id: 'obs-time-noise',
        title: translatePhrase(language, 'Mental Noise by Time of Day'),
        observation: isEveningHigher
          ? translatePhrase(
              language,
              'Average mental noise was higher during evening check-ins ({evening}/10) compared to morning check-ins ({morning}/10).',
              { evening: eveningNoise.toFixed(1), morning: morningNoise.toFixed(1) }
            )
          : translatePhrase(
              language,
              'Average mental noise was higher during morning check-ins ({morning}/10) compared to evening check-ins ({evening}/10).',
              { morning: morningNoise.toFixed(1), evening: eveningNoise.toFixed(1) }
            ),
        metricComparison: {
          groupA: { label: translatePhrase(language, 'Evening check-ins'), value: `${eveningNoise.toFixed(1)}/10`, n: noiseByTimeOfDay.evening.count },
          groupB: { label: translatePhrase(language, 'Morning check-ins'), value: `${morningNoise.toFixed(1)}/10`, n: noiseByTimeOfDay.morning.count },
        },
        sampleSize: noiseByTimeOfDay.evening.count + noiseByTimeOfDay.morning.count,
        category: 'time_of_day',
      });
    }
  }

  // 2. Exercise Days vs State Energy (Cross-referencing with Journal data)
  // Find dates with exercise reported in journal (metric-exercise === true)
  const exerciseDates = new Set<string>();
  const nonExerciseDates = new Set<string>();

  journalEntries.forEach((entry) => {
    if (entry.metricValues && entry.metricValues['metric-exercise'] !== undefined) {
      if (entry.metricValues['metric-exercise'] === true) {
        exerciseDates.add(entry.date);
      } else {
        nonExerciseDates.add(entry.date);
      }
    }
  });

  // Calculate average check-in energy on exercise days vs non-exercise days
  let exerciseEnergySum = 0;
  let exerciseEnergyCount = 0;
  let nonExerciseEnergySum = 0;
  let nonExerciseEnergyCount = 0;

  checkins.forEach((c) => {
    if (typeof c.energy === 'number') {
      if (exerciseDates.has(c.date)) {
        exerciseEnergySum += c.energy;
        exerciseEnergyCount += 1;
      } else if (nonExerciseDates.has(c.date)) {
        nonExerciseEnergySum += c.energy;
        nonExerciseEnergyCount += 1;
      }
    }
  });

  if (exerciseEnergyCount >= 2 && nonExerciseEnergyCount >= 2) {
    const avgExerciseEnergy = exerciseEnergySum / exerciseEnergyCount;
    const avgNonExerciseEnergy = nonExerciseEnergySum / nonExerciseEnergyCount;
    observations.push({
      id: 'obs-exercise-energy',
      title: translatePhrase(language, 'Movement Telemetry Association'),
      observation: avgExerciseEnergy >= avgNonExerciseEnergy
        ? translatePhrase(
            language,
            'Days containing documented movement were associated with higher average check-in energy ({active} vs {inactive}).',
            { active: avgExerciseEnergy.toFixed(1), inactive: avgNonExerciseEnergy.toFixed(1) }
          )
        : translatePhrase(
            language,
            'Days without documented movement had an average check-in energy of {inactive} compared to {active} on movement days.',
            { inactive: avgNonExerciseEnergy.toFixed(1), active: avgExerciseEnergy.toFixed(1) }
          ),
      metricComparison: {
        groupA: { label: translatePhrase(language, 'Movement days'), value: avgExerciseEnergy.toFixed(1), n: exerciseDates.size },
        groupB: { label: translatePhrase(language, 'Non-movement days'), value: avgNonExerciseEnergy.toFixed(1), n: nonExerciseDates.size },
      },
      sampleSize: exerciseDates.size + nonExerciseDates.size,
      category: 'exercise',
    });
  }

  // 3. Sleep Hours vs Energy (Cross-referencing Journal Sleep)
  const sleepMap = new Map<string, number>();
  journalEntries.forEach((entry) => {
    if (entry.metricValues && typeof entry.metricValues['metric-sleep-duration'] === 'number') {
      sleepMap.set(entry.date, entry.metricValues['metric-sleep-duration']);
    }
  });

  let highSleepEnergySum = 0;
  let highSleepCount = 0;
  let lowSleepEnergySum = 0;
  let lowSleepCount = 0;

  checkins.forEach((c) => {
    const sleepHrs = sleepMap.get(c.date);
    if (sleepHrs !== undefined && typeof c.energy === 'number') {
      if (sleepHrs >= 7.5) {
        highSleepEnergySum += c.energy;
        highSleepCount += 1;
      } else {
        lowSleepEnergySum += c.energy;
        lowSleepCount += 1;
      }
    }
  });

  if (highSleepCount >= 2 && lowSleepCount >= 2) {
    const avgHighSleep = highSleepEnergySum / highSleepCount;
    const avgLowSleep = lowSleepEnergySum / lowSleepCount;
    observations.push({
      id: 'obs-sleep-energy',
      title: translatePhrase(language, 'Sleep Duration & Next-Day Energy'),
      observation: translatePhrase(
        language,
        'Average check-in energy following nights with 7.5+ hours of sleep was {high}/10, compared to {low}/10 after nights with under 7.5 hours.',
        { high: avgHighSleep.toFixed(1), low: avgLowSleep.toFixed(1) }
      ),
      metricComparison: {
        groupA: { label: translatePhrase(language, 'Nights ≥ 7.5 hrs'), value: `${avgHighSleep.toFixed(1)}/10`, n: highSleepCount },
        groupB: { label: translatePhrase(language, 'Nights < 7.5 hrs'), value: `${avgLowSleep.toFixed(1)}/10`, n: lowSleepCount },
      },
      sampleSize: highSleepCount + lowSleepCount,
      category: 'sleep',
    });
  }

  // 4. State Frequency by Time of Day
  // E.g., which state occurs most in afternoon vs morning
  const stateByHourBucket: Record<string, Record<string, number>> = {
    morning: {},
    afternoon: {},
    evening: {},
    night: {},
  };

  checkins.forEach((c) => {
    if (c.timeOfDay && stateByHourBucket[c.timeOfDay]) {
      const ids =
        Array.isArray(c.stateIds) && c.stateIds.length > 0
          ? c.stateIds
          : c.stateId
          ? [c.stateId]
          : [];
      ids.forEach((sid) => {
        stateByHourBucket[c.timeOfDay][sid] = (stateByHourBucket[c.timeOfDay][sid] || 0) + 1;
      });
    }
  });

  // Check Afternoon most frequent state
  const afternoonEntries = Object.entries(stateByHourBucket.afternoon);
  if (afternoonEntries.length > 0) {
    afternoonEntries.sort((a, b) => b[1] - a[1]);
    const [topStateId, count] = afternoonEntries[0];
    const stateOpt = config.states.find((s) => s.id === topStateId);
    if (stateOpt && count >= 2) {
      observations.push({
        id: 'obs-afternoon-state',
        title: translatePhrase(language, 'Afternoon State Frequency'),
        observation: translatePhrase(
          language,
          '{state} check-ins occurred most frequently between 12:00 PM and 6:00 PM ({count} recorded occurrences).',
          { state: translateDynamicText(language, stateOpt.name), count }
        ),
        sampleSize: checkins.filter((c) => c.timeOfDay === 'afternoon').length,
        category: 'state_frequency',
      });
    }
  }

  // 5. Needs associated with High Mental Noise (≥ 7)
  const highNoiseCheckins = checkins.filter((c) => typeof c.mentalNoise === 'number' && c.mentalNoise >= 7);
  if (highNoiseCheckins.length >= 2) {
    const needCounts: Record<string, number> = {};
    highNoiseCheckins.forEach((c) => {
      c.needs.forEach((needId) => {
        needCounts[needId] = (needCounts[needId] || 0) + 1;
      });
    });

    const topNeeds = Object.entries(needCounts).sort((a, b) => b[1] - a[1]);
    if (topNeeds.length > 0) {
      const [topNeedId, count] = topNeeds[0];
      const needOpt = config.needs.find((n) => n.id === topNeedId);
      const needName = translateDynamicText(language, needOpt ? needOpt.name : topNeedId);
      observations.push({
        id: 'obs-needs-noise',
        title: translatePhrase(language, 'Needs Frequency during Elevated Mental Noise'),
        observation: translatePhrase(
          language,
          'When mental noise was reported at 7/10 or higher (n = {n}), "{need}" was the most frequently indicated need ({count} times).',
          { n: highNoiseCheckins.length, need: needName, count }
        ),
        sampleSize: highNoiseCheckins.length,
        category: 'needs',
      });
    }
  }

  return observations;
};
