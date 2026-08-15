import React from 'react';
import { useStorage } from '../hooks/useStorage.js';
import { useTheme } from '../hooks/useTheme.jsx';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { User, Flame, BarChart3, ChevronRight, Trophy } from 'lucide-react';

export function HomeScreen({ onSelectDay, onNavigateProfile, onNavigateAnalytics }) {
  const { profile, activeProgram, sessions, streak } = useStorage();
  const { theme } = useTheme();

  // Find last trained date for each dayId
  const getLastTrainedDate = (dayId) => {
    if (!Array.isArray(sessions)) return 'Not trained yet';
    const matchingSession = sessions
      .filter((s) => s.dayId === dayId)
      .sort((a, b) => new Date(b.date) - new Date(a.date))[0];

    if (!matchingSession || !matchingSession.date) return 'Not trained yet';

    const sessionDate = new Date(matchingSession.date);
    const today = new Date();
    const isToday = sessionDate.toDateString() === today.toDateString();

    if (isToday) return 'Trained Today';

    return `Last: ${sessionDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })}`;
  };

  const days = activeProgram?.days || [];
  const totalSessions = sessions.length;
  const isLight = theme === 'light';

  return (
    <div className="flex-1 flex flex-col justify-between gap-6 pb-6">
      {/* Top Header */}
      <div>
        <header className={`flex items-center justify-between py-2 border-b ${
          isLight ? 'border-slate-200' : 'border-[#242424]'
        }`}>
          <div>
            <h1 className={`text-xl font-extrabold tracking-tight ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}>
              {profile?.name ? `Hey, ${profile.name} 👋` : 'Gym Tracker'}
            </h1>
            <p className={`text-xs font-semibold mt-0.5 ${
              isLight ? 'text-teal-700' : 'text-[#00C9A7]'
            }`}>
              {activeProgram?.programName || 'Belghamdi 3-Day Split'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={onNavigateProfile}
              className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all shadow-xs border ${
                isLight
                  ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                  : 'bg-[#1a1a1a] hover:bg-[#242424] border-[#2c2c2c] text-gray-300 hover:text-white'
              }`}
              aria-label="Profile and settings"
            >
              <User size={19} className={isLight ? 'text-teal-600' : 'text-[#00C9A7]'} />
            </button>
          </div>
        </header>

        {/* Quick Stats Row */}
        <div className="grid grid-cols-2 gap-3 mt-5">
          <div className={`border rounded-2xl p-4 flex items-center gap-3.5 shadow-xs transition-colors ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#1a1a1a] border-[#2c2c2c]'
          }`}>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
              isLight
                ? 'bg-teal-50 border border-teal-100 text-teal-600'
                : 'bg-[#00C9A7]/10 border border-[#00C9A7]/20 text-[#00C9A7]'
            }`}>
              <Trophy size={22} />
            </div>
            <div>
              <span className={`text-[11px] font-bold uppercase tracking-wider block ${
                isLight ? 'text-slate-500' : 'text-gray-400'
              }`}>
                Total Workouts
              </span>
              <span className={`text-2xl font-black ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}>{totalSessions}</span>
            </div>
          </div>

          <div className={`border rounded-2xl p-4 flex items-center gap-3.5 shadow-xs transition-colors ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#1a1a1a] border-[#2c2c2c]'
          }`}>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
              isLight
                ? 'bg-orange-50 border border-orange-100 text-orange-600'
                : 'bg-[#FF6B35]/10 border border-[#FF6B35]/20 text-[#FF6B35]'
            }`}>
              <Flame size={22} />
            </div>
            <div>
              <span className={`text-[11px] font-bold uppercase tracking-wider block ${
                isLight ? 'text-slate-500' : 'text-gray-400'
              }`}>
                Day Streak
              </span>
              <span className={`text-2xl font-black ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}>{streak}</span>
            </div>
          </div>
        </div>

        {/* Days Section Header */}
        <div className="mt-7 mb-3 flex items-center justify-between">
          <h2 className={`text-xs font-bold uppercase tracking-wider ${
            isLight ? 'text-slate-600' : 'text-gray-400'
          }`}>
            Select Today's Workout
          </h2>
          <span className={`text-xs font-semibold ${
            isLight ? 'text-slate-500' : 'text-gray-500'
          }`}>{days.length} Days Split</span>
        </div>

        {/* 3 Large Stacked Day Buttons */}
        <div className="space-y-3.5">
          {days.map((day) => {
            const lastTrained = getLastTrainedDate(day.id);
            const exerciseCount = Array.isArray(day.exercises) ? day.exercises.length : 0;

            return (
              <button
                key={day.id}
                onClick={() => onSelectDay(day)}
                className={`w-full text-left rounded-2xl p-5 transition-all shadow-xs group flex items-center justify-between min-h-[96px] border ${
                  isLight
                    ? 'bg-white hover:bg-slate-50 border-slate-200 hover:border-teal-400'
                    : 'bg-gradient-to-r from-[#1a1a1a] to-[#1e1e1e] hover:to-[#252525] border-[#2c2c2c] hover:border-[#00C9A7]/60'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-13 h-13 rounded-2xl flex items-center justify-center text-2xl transition-colors border ${
                    isLight
                      ? 'bg-slate-100 group-hover:bg-teal-50 border-slate-200 group-hover:border-teal-200'
                      : 'bg-[#242424] group-hover:bg-[#00C9A7]/15 border-[#333] group-hover:border-[#00C9A7]/40'
                  }`}>
                    {day.name.includes('Upper') || day.id === 'upper'
                      ? '💪'
                      : day.name.includes('Lower') || day.id === 'lower'
                      ? '🦵'
                      : '🔥'}
                  </div>
                  <div>
                    <h3 className={`text-lg font-bold transition-colors ${
                      isLight
                        ? 'text-slate-900 group-hover:text-teal-700'
                        : 'text-white group-hover:text-[#00C9A7]'
                    }`}>
                      {day.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs font-medium ${
                        isLight ? 'text-slate-500' : 'text-gray-400'
                      }`}>
                        {exerciseCount} Exercises
                      </span>
                      <span className="text-gray-400 text-xs">•</span>
                      <span
                        className={`text-xs font-bold ${
                          lastTrained === 'Trained Today'
                            ? isLight ? 'text-teal-600 font-extrabold' : 'text-[#00C9A7]'
                            : lastTrained === 'Not trained yet'
                            ? isLight ? 'text-slate-400' : 'text-gray-500'
                            : isLight ? 'text-amber-600' : 'text-amber-400'
                        }`}
                      >
                        {lastTrained}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                  isLight
                    ? 'bg-slate-100 group-hover:bg-teal-600 group-hover:text-white text-slate-500'
                    : 'bg-[#242424] group-hover:bg-[#00C9A7] group-hover:text-[#0f0f0f] text-gray-400'
                }`}>
                  <ChevronRight size={18} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom CTA to Analytics */}
      <div className="pt-2">
        <button
          onClick={onNavigateAnalytics}
          className={`w-full min-h-[52px] font-bold rounded-2xl py-3.5 px-5 transition-all flex items-center justify-center gap-2.5 shadow-xs border ${
            isLight
              ? 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200 hover:border-teal-300'
              : 'bg-[#1a1a1a] hover:bg-[#242424] text-gray-200 hover:text-white border-[#2c2c2c] hover:border-[#00C9A7]/40'
          }`}
        >
          <BarChart3 size={18} className={isLight ? 'text-teal-600' : 'text-[#00C9A7]'} />
          <span>View Progress & Analytics</span>
        </button>
      </div>
    </div>
  );
}
