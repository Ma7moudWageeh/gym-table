import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../hooks/useTheme.jsx';
import { Play, Pause, RotateCcw, X, Volume2, Bell } from 'lucide-react';

export function RestTimer({ initialSeconds = 240, onClose, onFinish }) {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isActive, setIsActive] = useState(true);
  const [isDone, setIsDone] = useState(false);
  const audioCtxRef = useRef(null);

  // Initialize Web Audio Context and silent audio loop for screen lock survival
  useEffect(() => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;

        // Silent keep-alive loop
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(ctx.destination);
        source.start(0);
      }
    } catch (err) {
      console.warn('Web Audio API not initialized:', err);
    }

    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        try {
          audioCtxRef.current.close();
        } catch (_) {}
      }
    };
  }, []);

  // Beep sound function
  const playBeepSound = () => {
    try {
      const ctx = audioCtxRef.current || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);

      setTimeout(() => {
        try {
          const osc2 = ctx.createOscillator();
          const gain2 = ctx.createGain();
          osc2.connect(gain2);
          gain2.connect(ctx.destination);
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(1046.5, ctx.currentTime);
          gain2.gain.setValueAtTime(0.5, ctx.currentTime);
          gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
          osc2.start(ctx.currentTime);
          osc2.stop(ctx.currentTime + 0.45);
        } catch (_) {}
      }, 200);

      if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200]);
      }
    } catch (err) {
      console.warn('Could not play beep:', err);
    }
  };

  // Timer interval countdown
  useEffect(() => {
    let interval = null;
    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setIsDone(true);
            playBeepSound();
            if (onFinish) onFinish();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, secondsLeft, onFinish]);

  const addTime = (delta) => {
    setSecondsLeft((prev) => Math.max(0, prev + delta));
    setIsDone(false);
  };

  const minutes = Math.floor(secondsLeft / 60);
  const remainingSecs = secondsLeft % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(remainingSecs).padStart(2, '0')}`;

  const progress = initialSeconds > 0 ? (secondsLeft / initialSeconds) * 100 : 0;
  const radius = 96;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className={`fixed inset-0 z-50 backdrop-blur-md flex flex-col items-center justify-between p-6 animate-in fade-in duration-200 ${
      isLight ? 'bg-slate-900/90 text-white' : 'bg-[#0f0f0f]/95 text-white'
    }`}>
      {/* Top Bar */}
      <div className="w-full max-w-sm flex items-center justify-between">
        <span className="text-xs font-bold text-gray-300 uppercase tracking-widest flex items-center gap-1.5">
          <Volume2 size={15} className="text-[#00C9A7]" />
          <span>Rest Period</span>
        </span>
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white flex items-center justify-center border border-white/10 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Center Countdown Display */}
      <div className="flex flex-col items-center justify-center my-auto">
        <div className="relative w-64 h-64 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="128"
              cy="128"
              r={radius}
              stroke="rgba(255, 255, 255, 0.15)"
              strokeWidth="10"
              fill="transparent"
            />
            <circle
              cx="128"
              cy="128"
              r={radius}
              stroke={isDone ? '#FF6B35' : '#00C9A7'}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-linear"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {isDone ? (
              <div className="animate-bounce">
                <Bell size={36} className="text-[#FF6B35] mx-auto mb-2" />
                <span className="text-2xl font-black text-white block">Time's Up!</span>
                <span className="text-xs text-[#00C9A7] font-bold block mt-1">Start Next Set 💪</span>
              </div>
            ) : (
              <>
                <span className="text-5xl font-black text-white tracking-tight font-mono">
                  {timeFormatted}
                </span>
                <span className="text-xs text-gray-400 font-medium mt-1">Remaining</span>
              </>
            )}
          </div>
        </div>

        {/* Quick Add/Subtract Buttons */}
        <div className="flex items-center gap-3 mt-6">
          <button
            onClick={() => addTime(-30)}
            className="px-3.5 py-1.5 bg-white/10 hover:bg-white/20 active:scale-95 border border-white/10 rounded-xl text-xs font-semibold text-gray-200"
          >
            -30s
          </button>
          <button
            onClick={() => setIsActive(!isActive)}
            className="w-12 h-12 rounded-2xl bg-white/20 hover:bg-white/30 active:scale-95 border border-white/20 flex items-center justify-center text-white text-base shadow-xs"
          >
            {isActive ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
          </button>
          <button
            onClick={() => {
              setSecondsLeft(initialSeconds);
              setIsDone(false);
              setIsActive(true);
            }}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white text-xs"
            title="Reset timer"
          >
            <RotateCcw size={16} />
          </button>
          <button
            onClick={() => addTime(30)}
            className="px-3.5 py-1.5 bg-white/10 hover:bg-white/20 active:scale-95 border border-white/10 rounded-xl text-xs font-semibold text-gray-200"
          >
            +30s
          </button>
        </div>
      </div>

      {/* Bottom Dismiss Button */}
      <div className="w-full max-w-sm">
        <button
          onClick={onClose}
          className={`w-full min-h-[52px] font-extrabold rounded-2xl py-3.5 px-6 transition-all text-base shadow-lg ${
            isDone
              ? 'bg-[#00C9A7] hover:bg-[#00b395] text-[#0f0f0f] shadow-[#00C9A7]/30'
              : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
          }`}
        >
          {isDone ? 'Done — Next Set' : 'Skip Rest Timer'}
        </button>
      </div>
    </div>
  );
}
