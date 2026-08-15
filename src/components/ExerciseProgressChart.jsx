import React from 'react';
import { useTheme } from '../hooks/useTheme.jsx';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

export function ExerciseProgressChart({ data = [] }) {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  if (!data || data.length === 0) {
    return (
      <div className={`h-44 flex flex-col items-center justify-center text-center p-4 rounded-xl border ${
        isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#141414] border-[#242424]'
      }`}>
        <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>No session history for this exercise yet.</p>
        <p className={`text-[11px] mt-1 ${isLight ? 'text-slate-400' : 'text-gray-500'}`}>
          Log sets in workouts to see weight progression.
        </p>
      </div>
    );
  }

  const formattedData = data.map((entry) => ({
    date: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    maxWeight: entry.maxWeight,
    reps: entry.reps,
  }));

  const weights = data.map((d) => d.maxWeight);
  const minWeight = Math.max(0, Math.floor(Math.min(...weights) - 2));
  const maxWeight = Math.ceil(Math.max(...weights) + 2);

  const strokeColor = isLight ? '#0d9488' : '#00C9A7';
  const gridColor = isLight ? '#e2e8f0' : '#262626';
  const axisColor = isLight ? '#94a3b8' : '#666666';

  return (
    <div className="h-52 w-full pt-2">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={formattedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="date"
            stroke={axisColor}
            fontSize={10}
            tickLine={false}
            axisLine={{ stroke: isLight ? '#cbd5e1' : '#333' }}
          />
          <YAxis
            domain={[minWeight, maxWeight]}
            stroke={axisColor}
            fontSize={10}
            tickLine={false}
            axisLine={{ stroke: isLight ? '#cbd5e1' : '#333' }}
            unit="kg"
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload;
                return (
                  <div className={`p-2 rounded-xl shadow-xl text-xs border ${
                    isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-[#1a1a1a] border-[#383838] text-white'
                  }`}>
                    <p className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>{item.date}</p>
                    <p className="font-bold mt-0.5">
                      Max: <span className={isLight ? 'text-teal-700' : 'text-[#00C9A7]'}>{item.maxWeight} kg</span> ({item.reps} reps)
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Line
            type="monotone"
            dataKey="maxWeight"
            stroke={strokeColor}
            strokeWidth={2.5}
            dot={{ r: 4, fill: strokeColor, stroke: isLight ? '#ffffff' : '#0f0f0f', strokeWidth: 1.5 }}
            activeDot={{ r: 6, fill: strokeColor, stroke: '#fff', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
