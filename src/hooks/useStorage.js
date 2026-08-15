import { useState, useEffect, useCallback } from 'react';
import { defaultProgram } from '../data/defaultProgram.js';

// localStorage Keys
export const STORAGE_KEYS = {
  PROGRAMS: 'gym_programs',
  SESSIONS: 'gym_sessions',
  PROFILE: 'gym_profile',
  WEIGHT_LOG: 'gym_weight_log',
};

// Safe JSON parser
function safeGet(key, defaultValue) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch (err) {
    console.error(`Error reading ${key} from localStorage:`, err);
    return defaultValue;
  }
}

// Safe JSON setter with asynchronous custom event broadcast for reactive UI
function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    // Asynchronously dispatch to avoid triggering state updates during render
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('gym_storage_update', { detail: { key, value } }));
    }, 0);
  } catch (err) {
    console.error(`Error saving ${key} to localStorage:`, err);
  }
}

/**
 * Initialize default program if none exist.
 * Guaranteed to never touch or overwrite gym_sessions.
 */
export function initializeStorage() {
  const existingPrograms = safeGet(STORAGE_KEYS.PROGRAMS, []);
  if (!Array.isArray(existingPrograms) || existingPrograms.length === 0) {
    const initialProgram = {
      id: "default_belghamdi_split",
      uploadedAt: new Date().toISOString(),
      programName: defaultProgram.programName,
      active: true,
      days: defaultProgram.days,
    };
    try {
      localStorage.setItem(STORAGE_KEYS.PROGRAMS, JSON.stringify([initialProgram]));
    } catch (_) {}
  }
}

/**
 * Find the most recent performance for an exercise across ALL sessions.
 * @param {string} exerciseName
 * @param {Array} sessions - all workout sessions
 * @returns {{ weight: number, reps: number, date: string } | null}
 */
export function getLastTime(exerciseName, sessions = []) {
  if (!exerciseName || !Array.isArray(sessions)) return null;

  // Sort sessions newest to oldest
  const sortedSessions = [...sessions].sort((a, b) => new Date(b.date) - new Date(a.date));

  for (const session of sortedSessions) {
    if (!Array.isArray(session.exercises)) continue;
    const ex = session.exercises.find((e) => e.name?.trim().toLowerCase() === exerciseName.trim().toLowerCase());
    if (ex && Array.isArray(ex.sets) && ex.sets.length > 0) {
      // Find highest weight logged in that session
      let maxWeight = -1;
      let repsAtMax = 0;

      for (const s of ex.sets) {
        const w = Number(s.weight) || 0;
        const r = Number(s.reps) || 0;
        if (w > maxWeight) {
          maxWeight = w;
          repsAtMax = r;
        }
      }

      if (maxWeight >= 0) {
        return {
          weight: maxWeight,
          reps: repsAtMax,
          date: session.date,
        };
      }
    }
  }
  return null;
}

/**
 * Calculate Personal Record (PR) = highest weight ever logged across all sessions.
 * @param {string} exerciseName
 * @param {Array} sessions
 * @returns {number}
 */
export function getPR(exerciseName, sessions = []) {
  if (!exerciseName || !Array.isArray(sessions)) return 0;

  let pr = 0;
  for (const session of sessions) {
    if (!Array.isArray(session.exercises)) continue;
    const ex = session.exercises.find((e) => e.name?.trim().toLowerCase() === exerciseName.trim().toLowerCase());
    if (ex && Array.isArray(ex.sets)) {
      for (const s of ex.sets) {
        const w = Number(s.weight) || 0;
        if (w > pr) pr = w;
      }
    }
  }
  return pr;
}

/**
 * Calculate streak (consecutive active workout days).
 */
export function getStreak(sessions = []) {
  if (!Array.isArray(sessions) || sessions.length === 0) return 0;

  const dates = Array.from(
    new Set(
      sessions
        .map((s) => s.date ? new Date(s.date).toISOString().split('T')[0] : null)
        .filter(Boolean)
    )
  ).sort().reverse();

  if (dates.length === 0) return 0;

  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  // If last workout wasn't today or yesterday, streak is reset
  if (dates[0] !== today && dates[0] !== yesterday) {
    return 0;
  }

  let streak = 1;
  let currentDate = new Date(dates[0]);

  for (let i = 1; i < dates.length; i++) {
    const prevDate = new Date(dates[i]);
    const diffDays = Math.round((currentDate - prevDate) / (1000 * 60 * 60 * 24));

    if (diffDays <= 2) {
      streak++;
      currentDate = prevDate;
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Main reactive hook for all gym tracker storage operations.
 */
export function useStorage() {
  const [programs, setPrograms] = useState(() => {
    initializeStorage();
    return safeGet(STORAGE_KEYS.PROGRAMS, []);
  });

  const [sessions, setSessions] = useState(() => safeGet(STORAGE_KEYS.SESSIONS, []));
  const [profile, setProfile] = useState(() => safeGet(STORAGE_KEYS.PROFILE, null));
  const [weightLog, setWeightLog] = useState(() => safeGet(STORAGE_KEYS.WEIGHT_LOG, []));

  // Sync state when custom event fires or across tabs
  useEffect(() => {
    const handleStorageUpdate = (e) => {
      const { key, value } = e.detail || {};
      if (key === STORAGE_KEYS.PROGRAMS) setPrograms(value);
      if (key === STORAGE_KEYS.SESSIONS) setSessions(value);
      if (key === STORAGE_KEYS.PROFILE) setProfile(value);
      if (key === STORAGE_KEYS.WEIGHT_LOG) setWeightLog(value);
    };

    const handleWindowStorage = (e) => {
      if (e.key === STORAGE_KEYS.PROGRAMS) setPrograms(safeGet(STORAGE_KEYS.PROGRAMS, []));
      if (e.key === STORAGE_KEYS.SESSIONS) setSessions(safeGet(STORAGE_KEYS.SESSIONS, []));
      if (e.key === STORAGE_KEYS.PROFILE) setProfile(safeGet(STORAGE_KEYS.PROFILE, null));
      if (e.key === STORAGE_KEYS.WEIGHT_LOG) setWeightLog(safeGet(STORAGE_KEYS.WEIGHT_LOG, []));
    };

    window.addEventListener('gym_storage_update', handleStorageUpdate);
    window.addEventListener('storage', handleWindowStorage);

    return () => {
      window.removeEventListener('gym_storage_update', handleStorageUpdate);
      window.removeEventListener('storage', handleWindowStorage);
    };
  }, []);

  // Active program getter
  const activeProgram = programs.find((p) => p.active) || programs[0] || null;

  // Program actions
  const activateProgram = useCallback((programId) => {
    const current = safeGet(STORAGE_KEYS.PROGRAMS, []);
    const updated = current.map((p) => ({
      ...p,
      active: p.id === programId,
    }));
    safeSet(STORAGE_KEYS.PROGRAMS, updated);
    setPrograms(updated);
  }, []);

  const addProgram = useCallback((newProgData) => {
    const current = safeGet(STORAGE_KEYS.PROGRAMS, []);
    const newProgram = {
      id: Date.now().toString(),
      uploadedAt: new Date().toISOString(),
      programName: newProgData.programName || 'Custom Program',
      active: true,
      days: newProgData.days || [],
    };

    const updated = current.map((p) => ({ ...p, active: false })).concat(newProgram);
    safeSet(STORAGE_KEYS.PROGRAMS, updated);
    setPrograms(updated);

    return newProgram;
  }, []);

  // Weight log actions
  const logWeight = useCallback((weight, dateStr = new Date().toISOString()) => {
    const numWeight = Number(weight);
    if (!numWeight || numWeight <= 0) return;

    const currentLogs = safeGet(STORAGE_KEYS.WEIGHT_LOG, []);
    const entry = { date: dateStr, weight: numWeight };
    const updatedLogs = [...currentLogs, entry].sort((a, b) => new Date(a.date) - new Date(b.date));

    safeSet(STORAGE_KEYS.WEIGHT_LOG, updatedLogs);
    setWeightLog(updatedLogs);

    // Also update currentWeight in profile
    const currentProfile = safeGet(STORAGE_KEYS.PROFILE, null);
    if (currentProfile) {
      const updatedProf = { ...currentProfile, currentWeight: numWeight };
      safeSet(STORAGE_KEYS.PROFILE, updatedProf);
      setProfile(updatedProf);
    }
  }, []);

  // Profile actions
  const saveProfile = useCallback((profileData) => {
    const current = safeGet(STORAGE_KEYS.PROFILE, null);
    const updated = {
      name: profileData.name || current?.name || 'Athlete',
      startDate: current?.startDate || profileData.startDate || new Date().toISOString(),
      currentWeight: Number(profileData.currentWeight) || current?.currentWeight || 0,
    };

    safeSet(STORAGE_KEYS.PROFILE, updated);
    setProfile(updated);

    if (profileData.currentWeight) {
      const numWeight = Number(profileData.currentWeight);
      const currentLogs = safeGet(STORAGE_KEYS.WEIGHT_LOG, []);
      const entry = { date: new Date().toISOString(), weight: numWeight };
      const updatedLogs = [...currentLogs, entry].sort((a, b) => new Date(a.date) - new Date(b.date));
      safeSet(STORAGE_KEYS.WEIGHT_LOG, updatedLogs);
      setWeightLog(updatedLogs);
    }
  }, []);

  // Session save action (STRICT APPEND-ONLY)
  const saveSession = useCallback((sessionPayload) => {
    const newSession = {
      id: sessionPayload.id || Date.now(),
      date: sessionPayload.date || new Date().toISOString(),
      programId: sessionPayload.programId || activeProgram?.id || 'default_belghamdi_split',
      dayId: sessionPayload.dayId || 'upper',
      dayName: sessionPayload.dayName || 'Workout',
      exercises: sessionPayload.exercises || [],
    };

    const current = safeGet(STORAGE_KEYS.SESSIONS, []);
    const updated = [newSession, ...current];
    safeSet(STORAGE_KEYS.SESSIONS, updated);
    setSessions(updated);

    return newSession;
  }, [activeProgram]);

  return {
    programs,
    activeProgram,
    activateProgram,
    addProgram,
    sessions,
    saveSession,
    profile,
    saveProfile,
    weightLog,
    logWeight,
    streak: getStreak(sessions),
    getLastTime: (exName) => getLastTime(exName, sessions),
    getPR: (exName) => getPR(exName, sessions),
  };
}
