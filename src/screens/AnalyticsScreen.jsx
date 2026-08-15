import React, { useState, useMemo } from 'react';
import { useStorage } from '../hooks/useStorage.js';
import { useTheme } from '../hooks/useTheme.jsx';
import { WeightChart } from '../components/WeightChart.jsx';
import { ExerciseProgressChart } from '../components/ExerciseProgressChart.jsx';
import { AttendanceCalendar } from '../components/AttendanceCalendar.jsx';
import { Modal } from '../components/Modal.jsx';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { ArrowLeft, Scale, TrendingUp, Calendar, Zap, Plus, Trophy } from 'lucide-react';

export function AnalyticsScreen({ onBack }) {
  const { profile, weightLog, logWeight, sessions, getPR, activeProgram } = useStorage();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  // Log weight modal state
  const [isWeightModalOpen, setIsWeightModalOpen] = useState(false);
  const [newWeightInput, setNewWeightInput] = useState('');

  // Collect all unique exercise names from all sessions + active program
  const allExerciseNames = useMemo(() => {
    const namesSet = new Set();

    if (activeProgram && Array.isArray(activeProgram.days)) {
      activeProgram.days.forEach((d) => {
        if (Array.isArray(d.exercises)) {
          d.exercises.forEach((ex) => {
            if (ex.name) namesSet.add(ex.name);
          });
        }
      });
    }

    sessions.forEach((s) => {
      if (Array.isArray(s.exercises)) {
        s.exercises.forEach((ex) => {
          if (ex.name) namesSet.add(ex.name);
        });
      }
    });

    return Array.from(namesSet).sort();
  }, [sessions, activeProgram]);

  // Selected exercise for progress chart
  const [selectedExercise, setSelectedExercise] = useState(() => {
    return allExerciseNames[0] || 'Incline Chest Press Machine';
  });

  // Extract progression data for selected exercise
  const exerciseProgressData = useMemo(() => {
    if (!selectedExercise) return [];

    const history = [];
    const sorted = [...sessions].sort((a, b) => new Date(a.date) - new Date(b.date));

    sorted.forEach((session) => {
      if (!Array.isArray(session.exercises)) return;
      const ex = session.exercises.find(
        (e) => e.name?.trim().toLowerCase() === selectedExercise.trim().toLowerCase()
      );
      if (ex && Array.isArray(ex.sets) && ex.sets.length > 0) {
        let maxWeight = 0;
        let repsAtMax = 0;

        ex.sets.forEach((s) => {
          const w = Number(s.weight) || 0;
          const r = Number(s.reps) || 0;
          if (w > maxWeight) {
            maxWeight = w;
            repsAtMax = r;
          }
        });

        if (maxWeight > 0) {
          history.push({
            date: session.date,
            maxWeight,
            reps: repsAtMax,
          });
        }
      }
    });

    return history;
  }, [selectedExercise, sessions]);

  // Quick summary stats
  const totalSessions = sessions.length;

  const sessionsLast30Days = useMemo(() => {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    return sessions.filter((s) => s.date && new Date(s.date) >= thirtyDaysAgo).length;
  }, [sessions]);

  const mostTrainedDayType = useMemo(() => {
    if (sessions.length === 0) return 'None yet';

    const countMap = {};
    sessions.forEach((s) => {
      const name = s.dayName || s.dayId || 'Workout';
      countMap[name] = (countMap[name] || 0) + 1;
    });

    let topDay = 'None';
    let maxCount = 0;
    Object.entries(countMap).forEach(([name, cnt]) => {
      if (cnt > maxCount) {
        maxCount = cnt;
        topDay = name;
      }
    });

    return topDay;
  }, [sessions]);

  const selectedExercisePR = getPR(selectedExercise);

  const handleLogWeightSubmit = (e) => {
    e.preventDefault();
    const val = parseFloat(newWeightInput);
    if (val && val > 0) {
      logWeight(val);
      setNewWeightInput('');
      setIsWeightModalOpen(false);
    }
  };

  const latestWeightEntry = weightLog[weightLog.length - 1];
  const lastWeightDate = latestWeightEntry?.date
    ? new Date(latestWeightEntry.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <div className="flex-1 flex flex-col gap-6 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className={`flex items-center gap-2 text-sm font-semibold transition-colors min-h-[44px] px-2 py-1 -ml-2 ${
            isLight ? 'text-slate-600 hover:text-slate-900' : 'text-gray-400 hover:text-white'
          }`}
        >
          <ArrowLeft size={18} />
          <span>Back</span>
        </button>
        <h2 className={`text-lg font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
          Analytics & Progress
        </h2>
        <ThemeToggle />
      </div>

      {/* Section 1 — Body Weight */}
      <div className={`border rounded-2xl p-5 space-y-3 shadow-xs ${
        isLight ? 'bg-white border-slate-200' : 'bg-[#1a1a1a] border-[#2c2c2c]'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale size={16} className={isLight ? 'text-teal-600' : 'text-[#00C9A7]'} />
            <h3 className={`text-xs font-bold uppercase tracking-wider ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}>
              Body Weight Trend
            </h3>
          </div>
          <button
            onClick={() => setIsWeightModalOpen(true)}
            className={`min-h-[38px] px-3 py-1.5 active:scale-95 rounded-xl text-xs font-bold transition-all flex items-center gap-1 border ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                : 'bg-[#242424] hover:bg-[#2c2c2c] border-[#383838] text-white'
            }`}
          >
            <Plus size={13} className={isLight ? 'text-teal-600' : 'text-[#00C9A7]'} />
            <span>Log Weight</span>
          </button>
        </div>

        <div className="flex items-baseline gap-2 pt-1">
          <span className={`text-2xl font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {profile?.currentWeight ? `${profile.currentWeight} kg` : '—'}
          </span>
          {lastWeightDate && (
            <span className={`text-xs ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
              recorded on {lastWeightDate}
            </span>
          )}
        </div>

        <WeightChart data={weightLog} />
      </div>

      {/* Section 2 — Exercise Progress */}
      <div className={`border rounded-2xl p-5 space-y-3 shadow-xs ${
        isLight ? 'bg-white border-slate-200' : 'bg-[#1a1a1a] border-[#2c2c2c]'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp size={16} className={isLight ? 'text-teal-600' : 'text-[#00C9A7]'} />
            <h3 className={`text-xs font-bold uppercase tracking-wider ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}>
              Exercise Progression
            </h3>
          </div>
          {selectedExercisePR > 0 && (
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border ${
              isLight
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            }`}>
              <Trophy size={13} className={isLight ? 'text-amber-600' : 'text-amber-400'} />
              <span>PR: {selectedExercisePR} kg</span>
            </div>
          )}
        </div>

        {/* Exercise Dropdown */}
        <div>
          <select
            value={selectedExercise}
            onChange={(e) => setSelectedExercise(e.target.value)}
            className={`w-full rounded-xl px-3.5 py-2.5 text-sm font-semibold outline-none cursor-pointer border ${
              isLight
                ? 'bg-slate-50 border-slate-300 focus:border-teal-500 text-slate-900'
                : 'bg-[#141414] border-[#2c2c2c] focus:border-[#00C9A7] text-white'
            }`}
          >
            {allExerciseNames.map((name) => (
              <option key={name} value={name} className={isLight ? 'bg-white text-slate-900' : 'bg-[#1a1a1a] text-white'}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <ExerciseProgressChart data={exerciseProgressData} />
      </div>

      {/* Section 3 — Attendance */}
      <div className={`border rounded-2xl p-5 space-y-3 shadow-xs ${
        isLight ? 'bg-white border-slate-200' : 'bg-[#1a1a1a] border-[#2c2c2c]'
      }`}>
        <div className="flex items-center gap-2">
          <Calendar size={16} className={isLight ? 'text-teal-600' : 'text-[#00C9A7]'} />
          <h3 className={`text-xs font-bold uppercase tracking-wider ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}>
            Workout Attendance
          </h3>
        </div>

        <AttendanceCalendar sessions={sessions} />
      </div>

      {/* Section 4 — Quick Summary */}
      <div className={`border rounded-2xl p-5 space-y-3 shadow-xs ${
        isLight ? 'bg-white border-slate-200' : 'bg-[#1a1a1a] border-[#2c2c2c]'
      }`}>
        <div className="flex items-center gap-2">
          <Zap size={16} className={isLight ? 'text-teal-600' : 'text-[#00C9A7]'} />
          <h3 className={`text-xs font-bold uppercase tracking-wider ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}>
            Quick Summary
          </h3>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className={`rounded-xl p-3 text-center border ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#141414] border-[#242424]'
          }`}>
            <span className={`text-[10px] font-bold block uppercase ${
              isLight ? 'text-slate-500' : 'text-gray-400'
            }`}>
              All Time
            </span>
            <span className={`text-xl font-black mt-0.5 block ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}>{totalSessions}</span>
          </div>

          <div className={`rounded-xl p-3 text-center border ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#141414] border-[#242424]'
          }`}>
            <span className={`text-[10px] font-bold block uppercase ${
              isLight ? 'text-slate-500' : 'text-gray-400'
            }`}>
              Last 30 Days
            </span>
            <span className={`text-xl font-black mt-0.5 block ${
              isLight ? 'text-teal-700' : 'text-[#00C9A7]'
            }`}>
              {sessionsLast30Days}
            </span>
          </div>

          <div className={`rounded-xl p-3 text-center border ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#141414] border-[#242424]'
          }`}>
            <span className={`text-[10px] font-bold block uppercase ${
              isLight ? 'text-slate-500' : 'text-gray-400'
            }`}>
              Favorite Day
            </span>
            <span className={`text-xs font-bold mt-1 block truncate ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}>
              {mostTrainedDayType}
            </span>
          </div>
        </div>
      </div>

      {/* Log Weight Modal */}
      <Modal
        isOpen={isWeightModalOpen}
        onClose={() => setIsWeightModalOpen(false)}
        title="Log Today's Body Weight"
      >
        <form onSubmit={handleLogWeightSubmit} className="space-y-4">
          <div>
            <label className={`block text-xs font-semibold mb-2 ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
              Body Weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              required
              placeholder="e.g. 78.5"
              value={newWeightInput}
              onChange={(e) => setNewWeightInput(e.target.value)}
              className={`w-full rounded-xl px-4 py-3 text-xl font-bold outline-none border ${
                isLight
                  ? 'bg-slate-50 border-slate-300 focus:border-teal-500 text-slate-900'
                  : 'bg-[#0f0f0f] border-[#2c2c2c] focus:border-[#00C9A7] text-white'
              }`}
              autoFocus
            />
          </div>
          <button
            type="submit"
            className={`w-full min-h-[48px] font-bold rounded-xl py-3 text-sm transition-all shadow-xs ${
              isLight
                ? 'bg-teal-600 hover:bg-teal-700 text-white'
                : 'bg-[#00C9A7] hover:bg-[#00b395] text-[#0f0f0f]'
            }`}
          >
            Save Weight
          </button>
        </form>
      </Modal>
    </div>
  );
}
