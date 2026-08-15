import React, { useState } from 'react';
import { useTheme } from '../hooks/useTheme.jsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function AttendanceCalendar({ sessions = [] }) {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Find all workout session dates in this month
  const workoutDatesSet = new Set();
  let thisMonthCount = 0;

  sessions.forEach((s) => {
    if (!s.date) return;
    const d = new Date(s.date);
    if (d.getFullYear() === year && d.getMonth() === month) {
      workoutDatesSet.add(d.getDate());
      thisMonthCount++;
    }
  });

  // Calendar math
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sunday

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  return (
    <div className="space-y-3">
      {/* Month Navigation */}
      <div className="flex items-center justify-between px-1">
        <h4 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
          {monthName}
        </h4>
        <div className="flex items-center gap-1.5">
          <button
            onClick={prevMonth}
            className={`w-8 h-8 rounded-lg active:scale-95 flex items-center justify-center transition-colors border ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                : 'bg-[#242424] hover:bg-[#2c2c2c] border-[#383838] text-gray-300 hover:text-white'
            }`}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={nextMonth}
            className={`w-8 h-8 rounded-lg active:scale-95 flex items-center justify-center transition-colors border ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                : 'bg-[#242424] hover:bg-[#2c2c2c] border-[#383838] text-gray-300 hover:text-white'
            }`}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className={`grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase ${
        isLight ? 'text-slate-400' : 'text-gray-500'
      }`}>
        {weekDays.map((wd) => (
          <span key={wd} className="py-1">
            {wd}
          </span>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {/* Leading empty cells */}
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} className="h-8 w-8 mx-auto" />
        ))}

        {/* Days of month */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const dayNum = i + 1;
          const hasWorkout = workoutDatesSet.has(dayNum);
          const isToday =
            new Date().getDate() === dayNum &&
            new Date().getMonth() === month &&
            new Date().getFullYear() === year;

          return (
            <div
              key={dayNum}
              className={`h-8 w-8 mx-auto rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                hasWorkout
                  ? isLight
                    ? 'bg-teal-600 text-white font-black shadow-xs scale-105'
                    : 'bg-[#00C9A7] text-[#0f0f0f] font-black shadow-xs shadow-[#00C9A7]/30 scale-105'
                  : isToday
                  ? isLight
                    ? 'border-2 border-teal-600 text-teal-800 font-bold'
                    : 'border border-[#00C9A7] text-white font-bold'
                  : isLight
                  ? 'text-slate-600 hover:bg-slate-100'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {dayNum}
            </div>
          );
        })}
      </div>

      {/* Month Summary Text */}
      <div className={`pt-2 border-t flex items-center justify-between text-xs ${
        isLight ? 'border-slate-100' : 'border-[#242424]'
      }`}>
        <span className={isLight ? 'text-slate-500' : 'text-gray-400'}>Total this month:</span>
        <span className={`font-bold ${isLight ? 'text-teal-700' : 'text-[#00C9A7]'}`}>
          {thisMonthCount} Workouts
        </span>
      </div>
    </div>
  );
}
