import React, { useState, useMemo } from 'react';
import { useStorage } from '../hooks/useStorage.js';
import { useTheme } from '../hooks/useTheme.jsx';
import { ExerciseCard } from '../components/ExerciseCard.jsx';
import { RestTimer } from '../components/RestTimer.jsx';
import { Modal } from '../components/Modal.jsx';
import { generalWarmupProtocol } from '../data/defaultProgram.js';
import confetti from 'canvas-confetti';
import { ArrowLeft, CheckCircle, Video, Flame, ShieldAlert } from 'lucide-react';

export function WorkoutScreen({ day, onFinishWorkout, onCancelWorkout }) {
  const { activeProgram, saveSession, getLastTime } = useStorage();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  // Logged sets state keyed by exercise name: { [exerciseName]: [ { weight, reps }, ... ] }
  const [loggedSets, setLoggedSets] = useState({});

  // Active rest timer state
  const [activeTimerSeconds, setActiveTimerSeconds] = useState(null);

  // Warmup protocol collapsible drawer state
  const [showWarmupGuide, setShowWarmupGuide] = useState(false);

  // Finish confirmation modal
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);
  const [isWorkoutCompletedModal, setIsWorkoutCompletedModal] = useState(false);

  const exercises = day?.exercises || [];

  // Calculate total required working sets vs completed
  const totalRequiredSets = useMemo(() => {
    return exercises.reduce((acc, ex) => acc + (Number(ex.workingSets) || 2), 0);
  }, [exercises]);

  const totalCompletedSets = useMemo(() => {
    return Object.values(loggedSets).reduce((acc, sets) => acc + (sets?.length || 0), 0);
  }, [loggedSets]);

  const progressPercent = totalRequiredSets > 0 ? (totalCompletedSets / totalRequiredSets) * 100 : 0;

  // Handle logging a set
  const handleConfirmSet = (exercise, setIndex, setData) => {
    setLoggedSets((prev) => {
      const current = prev[exercise.name] || [];
      const updated = [...current];
      updated[setIndex] = setData;
      return {
        ...prev,
        [exercise.name]: updated,
      };
    });

    const rest = Number(exercise.restSeconds) || 240;
    setActiveTimerSeconds(rest);
  };

  // Trigger celebratory confetti
  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: isLight ? ['#0d9488', '#ea580c', '#3b82f6'] : ['#00C9A7', '#FF6B35', '#ffffff'],
      });
    } catch (_) {}
  };

  // Handle saving the completed workout
  const handleSaveWorkout = () => {
    const sessionExercises = [];

    exercises.forEach((ex) => {
      const sets = (loggedSets[ex.name] || []).filter(Boolean);
      if (sets.length > 0) {
        sessionExercises.push({
          name: ex.name,
          sets: sets.map((s) => ({
            weight: Number(s.weight),
            reps: Number(s.reps),
          })),
        });
      }
    });

    const sessionPayload = {
      id: Date.now(),
      date: new Date().toISOString(),
      programId: activeProgram?.id || 'default_belghamdi_split',
      dayId: day.id,
      dayName: day.name,
      exercises: sessionExercises,
    };

    saveSession(sessionPayload);
    setIsFinishModalOpen(false);
    setIsWorkoutCompletedModal(true);
    triggerConfetti();
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Sticky Top Bar */}
      <header className={`sticky top-0 z-30 backdrop-blur-md border-b -mx-4 px-4 py-3 shadow-xs ${
        isLight
          ? 'bg-white/90 border-slate-200'
          : 'bg-[#0f0f0f]/95 border-[#242424]'
      }`}>
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={onCancelWorkout}
            className={`flex items-center gap-1.5 text-xs font-bold min-h-[44px] px-1 transition-colors ${
              isLight ? 'text-slate-600 hover:text-slate-900' : 'text-gray-400 hover:text-white'
            }`}
          >
            <ArrowLeft size={17} />
            <span>Exit</span>
          </button>

          <div className="text-center">
            <h1 className={`text-base font-extrabold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {day.name}
            </h1>
            <span className={`text-[11px] font-bold ${isLight ? 'text-teal-700' : 'text-[#00C9A7]'}`}>
              {totalCompletedSets} of {totalRequiredSets} sets completed
            </span>
          </div>

          <button
            onClick={() => setIsFinishModalOpen(true)}
            className={`min-h-[44px] px-3.5 py-1.5 active:scale-95 font-black text-xs rounded-xl shadow-xs transition-all flex items-center gap-1 ${
              isLight
                ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-teal-500/20'
                : 'bg-[#00C9A7] hover:bg-[#00b395] text-[#0f0f0f] shadow-[#00C9A7]/20'
            }`}
          >
            <CheckCircle size={15} />
            <span>Finish</span>
          </button>
        </div>

        {/* Progress Bar */}
        <div className={`w-full h-1.5 rounded-full mt-2.5 overflow-hidden ${
          isLight ? 'bg-slate-200' : 'bg-[#242424]'
        }`}>
          <div
            className={`h-full transition-all duration-300 rounded-full ${
              isLight ? 'bg-teal-600' : 'bg-[#00C9A7]'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
          />
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 py-5 space-y-4">
        {/* Pre-Workout Warmup Protocol Banner */}
        <div className={`border rounded-2xl p-4 overflow-hidden shadow-xs ${
          isLight ? 'bg-white border-slate-200' : 'bg-[#1a1a1a] border-[#2c2c2c]'
        }`}>
          <div
            onClick={() => setShowWarmupGuide(!showWarmupGuide)}
            className="flex items-center justify-between cursor-pointer select-none"
          >
            <div className="flex items-center gap-2.5">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                isLight ? 'bg-orange-100 text-orange-600' : 'bg-[#FF6B35]/15 text-[#FF6B35]'
              }`}>
                <Flame size={16} />
              </div>
              <div>
                <h3 className={`text-xs font-bold uppercase tracking-wider ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}>
                  Pre-Workout Warmup Protocol
                </h3>
                <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                  Core & Rotator Cuff Activation
                </p>
              </div>
            </div>
            <span className={`text-xs font-bold ${isLight ? 'text-teal-700' : 'text-[#00C9A7]'}`}>
              {showWarmupGuide ? 'Hide' : 'View (3 exercises)'}
            </span>
          </div>

          {showWarmupGuide && (
            <div className={`mt-3 pt-3 border-t space-y-2.5 ${
              isLight ? 'border-slate-100' : 'border-[#282828]'
            }`}>
              {generalWarmupProtocol.map((item, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between p-2.5 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#141414] border-[#242424]'
                  }`}
                >
                  <div>
                    <span className={`text-xs font-bold block ${isLight ? 'text-slate-800' : 'text-gray-200'}`}>
                      {item.name}
                    </span>
                    <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                      {item.reps}
                    </span>
                  </div>
                  <a
                    href={item.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-600 p-1"
                  >
                    <Video size={14} />
                    <span>Video</span>
                  </a>
                </div>
              ))}
              <p className={`text-[11px] italic pt-1 ${isLight ? 'text-slate-500' : 'text-gray-500'}`}>
                + Warm up specifically on first exercise at 50-60% working weight.
              </p>
            </div>
          )}
        </div>

        {/* Exercises List */}
        <div className="space-y-3">
          {exercises.map((exercise, index) => {
            const lastTime = getLastTime(exercise.name);
            const currentLoggedSets = loggedSets[exercise.name] || [];

            return (
              <ExerciseCard
                key={index}
                exercise={exercise}
                lastTimeData={lastTime}
                completedSets={currentLoggedSets}
                onConfirmSet={handleConfirmSet}
                defaultExpanded={index === 0}
              />
            );
          })}
        </div>
      </div>

      {/* Rest Timer Overlay */}
      {activeTimerSeconds !== null && (
        <RestTimer
          initialSeconds={activeTimerSeconds}
          onClose={() => setActiveTimerSeconds(null)}
          onFinish={() => {}}
        />
      )}

      {/* Finish Confirmation Modal */}
      <Modal
        isOpen={isFinishModalOpen}
        onClose={() => setIsFinishModalOpen(false)}
        title="Finish Today's Workout?"
      >
        <div className="space-y-4">
          <p className={`text-sm ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>
            You completed <strong className={isLight ? 'text-teal-700' : 'text-[#00C9A7]'}>{totalCompletedSets}</strong> of{' '}
            <strong>{totalRequiredSets}</strong> working sets.
          </p>

          {totalCompletedSets === 0 && (
            <div className={`p-3 rounded-xl text-xs flex items-start gap-2 border ${
              isLight
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            }`}>
              <ShieldAlert size={16} className={`shrink-0 mt-0.5 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
              <span>No sets have been logged yet. Finishing now will save an empty session.</span>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => setIsFinishModalOpen(false)}
              className={`flex-1 min-h-[46px] font-bold rounded-xl text-sm transition-colors ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  : 'bg-[#242424] hover:bg-[#2c2c2c] text-gray-300'
              }`}
            >
              Continue Workout
            </button>
            <button
              onClick={handleSaveWorkout}
              className={`flex-1 min-h-[46px] font-black rounded-xl text-sm transition-all shadow-xs ${
                isLight
                  ? 'bg-teal-600 hover:bg-teal-700 text-white'
                  : 'bg-[#00C9A7] hover:bg-[#00b395] text-[#0f0f0f]'
              }`}
            >
              Save & Finish
            </button>
          </div>
        </div>
      </Modal>

      {/* Workout Completed Celebratory Modal */}
      <Modal
        isOpen={isWorkoutCompletedModal}
        onClose={onFinishWorkout}
        title="Workout Complete! 🎉"
      >
        <div className="text-center space-y-4 py-2">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mx-auto animate-bounce ${
            isLight ? 'bg-teal-50 text-teal-600' : 'bg-[#00C9A7]/15 text-[#00C9A7]'
          }`}>
            🏆
          </div>
          <h4 className={`text-lg font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>
            Awesome Job!
          </h4>
          <p className={`text-xs max-w-[260px] mx-auto ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
            Your workout session has been logged and your stats have been updated.
          </p>

          <button
            onClick={onFinishWorkout}
            className={`w-full min-h-[48px] font-black rounded-xl py-3 text-sm transition-all shadow-md ${
              isLight
                ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-teal-600/20'
                : 'bg-[#00C9A7] hover:bg-[#00b395] text-[#0f0f0f] shadow-[#00C9A7]/20'
            }`}
          >
            Back to Home
          </button>
        </div>
      </Modal>
    </div>
  );
}
