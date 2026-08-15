import React, { useState } from 'react';
import { useTheme } from '../hooks/useTheme.jsx';
import { ChevronDown, ChevronUp, Video, RefreshCw, Check, Info, ExternalLink } from 'lucide-react';

export function ExerciseCard({
  exercise,
  lastTimeData,
  completedSets = [],
  onConfirmSet,
  defaultExpanded = false,
}) {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [showAlternatives, setShowAlternatives] = useState(false);

  // Input states for each working set row
  const [setInputs, setSetInputs] = useState(() => {
    const initial = {};
    const count = Number(exercise.workingSets) || 2;
    for (let i = 0; i < count; i++) {
      initial[i] = {
        weight: lastTimeData?.weight ? String(lastTimeData.weight) : '',
        reps: '',
      };
    }
    return initial;
  });

  const workingSetsCount = Number(exercise.workingSets) || 2;
  const isAllSetsCompleted = completedSets.length >= workingSetsCount;

  const handleInputChange = (setIndex, field, value) => {
    setSetInputs((prev) => ({
      ...prev,
      [setIndex]: {
        ...prev[setIndex],
        [field]: value,
      },
    }));
  };

  const handleConfirm = (setIndex) => {
    const data = setInputs[setIndex];
    const weightVal = parseFloat(data?.weight);
    const repsVal = parseInt(data?.reps, 10);

    if (weightVal >= 0 && repsVal > 0) {
      onConfirmSet(exercise, setIndex, {
        weight: weightVal,
        reps: repsVal,
      });
    }
  };

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
        isAllSetsCompleted
          ? isLight
            ? 'bg-teal-50/70 border-teal-300 shadow-xs'
            : 'bg-[#141d1a] border-[#00C9A7]/40 shadow-xs'
          : isExpanded
          ? isLight
            ? 'bg-white border-slate-300 shadow-md'
            : 'bg-[#1a1a1a] border-[#383838] shadow-md'
          : isLight
          ? 'bg-white border-slate-200 hover:border-slate-300'
          : 'bg-[#1a1a1a] border-[#2c2c2c] hover:border-[#383838]'
      }`}
    >
      {/* Header / Collapsed Summary (Click to Toggle) */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-4 cursor-pointer flex items-center justify-between gap-3 select-none"
      >
        <div className="flex-1">
          <div className="flex items-center gap-2">
            {isAllSetsCompleted && (
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-black ${
                isLight ? 'bg-teal-600 text-white' : 'bg-[#00C9A7] text-[#0f0f0f]'
              }`}>
                ✓
              </span>
            )}
            <h3
              className={`text-base font-bold transition-colors ${
                isAllSetsCompleted
                  ? isLight ? 'text-teal-800' : 'text-[#00C9A7]'
                  : isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {exercise.name}
            </h3>
          </div>

          <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs ${
            isLight ? 'text-slate-500' : 'text-gray-400'
          }`}>
            <span className={`font-semibold ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>
              {exercise.workingSets} sets × {exercise.reps} reps
            </span>
            <span className="text-gray-400">•</span>
            <span>
              Last:{' '}
              {lastTimeData ? (
                <span className={`font-medium ${isLight ? 'text-slate-900' : 'text-gray-200'}`}>
                  {lastTimeData.weight} kg × {lastTimeData.reps} reps
                </span>
              ) : (
                <span className="text-gray-400">—</span>
              )}
            </span>
            {completedSets.length > 0 && (
              <>
                <span className="text-gray-400">•</span>
                <span className={`font-bold ${isLight ? 'text-teal-700' : 'text-[#00C9A7]'}`}>
                  {completedSets.length}/{workingSetsCount} Done
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          aria-label="Toggle exercise details"
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
            isLight ? 'bg-slate-100 text-slate-600' : 'bg-[#242424] text-gray-400'
          }`}
        >
          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>

      {/* Expanded Content Area */}
      {isExpanded && (
        <div className={`px-4 pb-4 pt-2 border-t space-y-4 ${
          isLight ? 'border-slate-100' : 'border-[#242424]'
        }`}>
          {/* Action Links Row (Video + Alternatives) */}
          <div className="flex flex-wrap items-center gap-2">
            {exercise.videoUrl && (
              <a
                href={exercise.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  isLight
                    ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                    : 'bg-[#242424] hover:bg-[#2c2c2c] border-[#383838] text-gray-200 hover:text-white'
                }`}
              >
                <Video size={14} className="text-red-500" />
                <span>Form Video</span>
                <ExternalLink size={11} className={isLight ? 'text-slate-400' : 'text-gray-500'} />
              </a>
            )}

            {Array.isArray(exercise.alternatives) && exercise.alternatives.length > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowAlternatives(!showAlternatives);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  isLight
                    ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                    : 'bg-[#242424] hover:bg-[#2c2c2c] border-[#383838] text-gray-200 hover:text-white'
                }`}
              >
                <RefreshCw size={13} className={isLight ? 'text-teal-600' : 'text-[#00C9A7]'} />
                <span>Alternatives ({exercise.alternatives.length})</span>
              </button>
            )}
          </div>

          {/* Alternatives Dropdown Drawer */}
          {showAlternatives && Array.isArray(exercise.alternatives) && (
            <div className={`p-3 rounded-xl space-y-2 text-xs border ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#141414] border-[#2c2c2c]'
            }`}>
              <span className={`font-bold uppercase tracking-wider block text-[10px] ${
                isLight ? 'text-slate-500' : 'text-gray-400'
              }`}>
                Alternative Exercises
              </span>
              {exercise.alternatives.map((alt, idx) => (
                <div key={idx} className={`flex items-center justify-between py-1 border-b last:border-none ${
                  isLight ? 'border-slate-200' : 'border-[#242424]'
                }`}>
                  <span className={`font-medium ${isLight ? 'text-slate-800' : 'text-gray-200'}`}>
                    {alt.name}
                  </span>
                  {alt.videoUrl && (
                    <a
                      href={alt.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-red-500 hover:text-red-600 p-1 flex items-center gap-1 font-semibold"
                    >
                      <Video size={13} />
                      <span className="text-[11px]">Video</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Coaching Notes */}
          {exercise.notes && (
            <div className={`p-3 rounded-xl text-xs flex items-start gap-2 border ${
              isLight
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-[#1f1a14] border-amber-500/20 text-amber-300/90'
            }`}>
              <Info size={15} className={`shrink-0 mt-0.5 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
              <p className="leading-relaxed">{exercise.notes}</p>
            </div>
          )}

          {/* Warmup info */}
          {exercise.warmupSets && exercise.warmupSets !== "0" && (
            <div className={`text-[11px] font-semibold flex items-center gap-1.5 px-1 ${
              isLight ? 'text-slate-500' : 'text-gray-400'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isLight ? 'bg-teal-600' : 'bg-[#00C9A7]'}`}></span>
              <span>Warmup: {exercise.warmupSets} sets (ramp up weight, not logged)</span>
            </div>
          )}

          {/* Working Sets Section */}
          <div className="space-y-2.5 pt-1">
            <div className={`grid grid-cols-12 gap-2 text-[10px] font-bold uppercase tracking-wider px-1 ${
              isLight ? 'text-slate-500' : 'text-gray-500'
            }`}>
              <span className="col-span-2">Set</span>
              <span className="col-span-4">Weight (kg)</span>
              <span className="col-span-3">Reps</span>
              <span className="col-span-3 text-right">Log</span>
            </div>

            {Array.from({ length: workingSetsCount }).map((_, idx) => {
              const confirmedSet = completedSets[idx];
              const isConfirmed = Boolean(confirmedSet);
              const inputValues = setInputs[idx] || { weight: '', reps: '' };

              if (isConfirmed) {
                return (
                  <div
                    key={idx}
                    className={`grid grid-cols-12 gap-2 items-center p-2.5 rounded-xl border text-xs font-semibold ${
                      isLight
                        ? 'bg-teal-50 border-teal-200'
                        : 'bg-[#00C9A7]/10 border-[#00C9A7]/30'
                    }`}
                  >
                    <span className={`col-span-2 font-bold ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                      #{idx + 1}
                    </span>
                    <span className={`col-span-4 font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      {confirmedSet.weight} kg
                    </span>
                    <span className={`col-span-3 font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      {confirmedSet.reps} reps
                    </span>
                    <span className={`col-span-3 text-right font-bold flex items-center justify-end gap-1 ${
                      isLight ? 'text-teal-700' : 'text-[#00C9A7]'
                    }`}>
                      <Check size={16} />
                      <span>Logged</span>
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={idx}
                  className={`grid grid-cols-12 gap-2 items-center p-2 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#141414] border-[#2c2c2c]'
                  }`}
                >
                  <span className={`col-span-2 text-xs font-bold pl-1 ${
                    isLight ? 'text-slate-500' : 'text-gray-400'
                  }`}>
                    #{idx + 1}
                  </span>

                  {/* Weight Input */}
                  <div className="col-span-4">
                    <input
                      type="number"
                      step="0.5"
                      placeholder="kg"
                      value={inputValues.weight}
                      onChange={(e) => handleInputChange(idx, 'weight', e.target.value)}
                      className={`w-full rounded-lg px-2.5 py-2 text-base font-bold text-center outline-none border ${
                        isLight
                          ? 'bg-white border-slate-300 focus:border-teal-500 text-slate-900'
                          : 'bg-[#0f0f0f] border-[#333] focus:border-[#00C9A7] text-white'
                      }`}
                    />
                  </div>

                  {/* Reps Input */}
                  <div className="col-span-3">
                    <input
                      type="number"
                      step="1"
                      placeholder="reps"
                      value={inputValues.reps}
                      onChange={(e) => handleInputChange(idx, 'reps', e.target.value)}
                      className={`w-full rounded-lg px-2.5 py-2 text-base font-bold text-center outline-none border ${
                        isLight
                          ? 'bg-white border-slate-300 focus:border-teal-500 text-slate-900'
                          : 'bg-[#0f0f0f] border-[#333] focus:border-[#00C9A7] text-white'
                      }`}
                    />
                  </div>

                  {/* Confirm Button */}
                  <div className="col-span-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleConfirm(idx)}
                      disabled={!inputValues.weight || !inputValues.reps}
                      className={`w-full min-h-[44px] active:scale-95 disabled:opacity-40 disabled:pointer-events-none font-black rounded-lg flex items-center justify-center transition-all shadow-xs ${
                        isLight
                          ? 'bg-teal-600 hover:bg-teal-700 text-white'
                          : 'bg-[#00C9A7] hover:bg-[#00b395] text-[#0f0f0f]'
                      }`}
                    >
                      <Check size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
