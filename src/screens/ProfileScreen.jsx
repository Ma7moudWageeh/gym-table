import React, { useState } from 'react';
import { useStorage } from '../hooks/useStorage.js';
import { useTheme } from '../hooks/useTheme.jsx';
import { Modal } from '../components/Modal.jsx';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { User, Calendar, Scale, Upload, CheckCircle2, AlertCircle, ArrowLeft, Plus, Check, Moon, Sun } from 'lucide-react';

export function ProfileScreen({ onBack, isOnboarding = false }) {
  const {
    profile,
    saveProfile,
    weightLog,
    logWeight,
    programs,
    activeProgram,
    activateProgram,
    addProgram,
  } = useStorage();

  const { theme, toggleTheme } = useTheme();
  const isLight = theme === 'light';

  // Onboarding / Profile info state
  const [name, setName] = useState(profile?.name || '');
  const [weight, setWeight] = useState(profile?.currentWeight || '');
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(profile?.name || '');

  // Log weight modal state
  const [isWeightModalOpen, setIsWeightModalOpen] = useState(false);
  const [newWeightInput, setNewWeightInput] = useState('');

  // Program upload state
  const [uploadMessage, setUploadMessage] = useState(null);

  // Handle Initial Profile Creation
  const handleCreateProfile = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    saveProfile({
      name: name.trim(),
      startDate: new Date().toISOString(),
      currentWeight: Number(weight) || 75,
    });
  };

  // Handle inline name save
  const handleSaveName = () => {
    if (tempName.trim()) {
      saveProfile({ name: tempName.trim() });
      setIsEditingName(false);
    }
  };

  // Handle weight log submission
  const handleLogWeightSubmit = (e) => {
    e.preventDefault();
    const val = parseFloat(newWeightInput);
    if (val && val > 0) {
      logWeight(val);
      setNewWeightInput('');
      setIsWeightModalOpen(false);
    }
  };

  // Handle JSON program file upload
  const handleFileUpload = (e) => {
    setUploadMessage(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result);

        if (!json || !Array.isArray(json.days) || json.days.length === 0) {
          throw new Error('Invalid program: missing "days" array with at least one workout day.');
        }

        const hasValidExercises = json.days.some(
          (d) => Array.isArray(d.exercises) && d.exercises.length > 0
        );

        if (!hasValidExercises) {
          throw new Error('Invalid program: workout days must contain at least one exercise.');
        }

        const newProg = addProgram(json);
        setUploadMessage({
          type: 'success',
          text: `"${newProg.programName}" loaded successfully. Your workout history is completely safe.`,
        });

        e.target.value = '';
      } catch (err) {
        setUploadMessage({
          type: 'error',
          text: err.message || 'Failed to parse program JSON file. Please ensure valid JSON format.',
        });
      }
    };
    reader.readAsText(file);
  };

  // If initial onboarding
  if (isOnboarding || !profile) {
    return (
      <div className="flex-1 flex flex-col justify-center px-4 py-8 max-w-[440px] mx-auto w-full">
        <div className="flex justify-end mb-2">
          <ThemeToggle />
        </div>
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-6 mx-auto ${
          isLight
            ? 'bg-teal-50 border border-teal-200 text-teal-600'
            : 'bg-[#00C9A7]/10 border border-[#00C9A7]/30 text-[#00C9A7]'
        }`}>
          💪
        </div>
        <h2 className={`text-2xl font-black text-center mb-2 ${
          isLight ? 'text-slate-900' : 'text-white'
        }`}>
          Welcome to Gym Tracker
        </h2>
        <p className={`text-sm text-center mb-8 ${
          isLight ? 'text-slate-600' : 'text-gray-400'
        }`}>
          Enter your name and starting body weight to personalize your tracking experience.
        </p>

        <form onSubmit={handleCreateProfile} className={`space-y-5 p-6 rounded-2xl border ${
          isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-[#1a1a1a] border-[#2c2c2c]'
        }`}>
          <div>
            <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${
              isLight ? 'text-slate-600' : 'text-gray-300'
            }`}>
              Your Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Alex"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full rounded-xl px-4 py-3 text-base outline-none transition-colors border ${
                isLight
                  ? 'bg-slate-50 border-slate-300 focus:border-teal-500 text-slate-900'
                  : 'bg-[#0f0f0f] border-[#2c2c2c] focus:border-[#00C9A7] text-white'
              }`}
            />
          </div>

          <div>
            <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${
              isLight ? 'text-slate-600' : 'text-gray-300'
            }`}>
              Current Weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              required
              placeholder="e.g. 78.5"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className={`w-full rounded-xl px-4 py-3 text-lg font-bold outline-none transition-colors border ${
                isLight
                  ? 'bg-slate-50 border-slate-300 focus:border-teal-500 text-slate-900'
                  : 'bg-[#0f0f0f] border-[#2c2c2c] focus:border-[#00C9A7] text-white'
              }`}
            />
          </div>

          <button
            type="submit"
            className={`w-full min-h-[48px] font-bold rounded-xl py-3.5 px-4 transition-all flex items-center justify-center text-base shadow-md ${
              isLight
                ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-teal-500/20'
                : 'bg-[#00C9A7] hover:bg-[#00b395] text-[#0f0f0f] shadow-[#00C9A7]/20'
            }`}
          >
            Get Started
          </button>
        </form>
      </div>
    );
  }

  const formattedStartDate = profile?.startDate
    ? new Date(profile.startDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Today';

  return (
    <div className="flex-1 flex flex-col gap-6 pb-8">
      {/* Top Header */}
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
          Profile & Settings
        </h2>
        <ThemeToggle />
      </div>

      {/* Section A — My Info */}
      <div className={`border rounded-2xl p-5 space-y-4 shadow-xs ${
        isLight ? 'bg-white border-slate-200' : 'bg-[#1a1a1a] border-[#2c2c2c]'
      }`}>
        <h3 className={`text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
          isLight ? 'text-teal-700' : 'text-[#00C9A7]'
        }`}>
          <User size={15} />
          <span>My Profile</span>
        </h3>

        <div className={`flex items-center justify-between py-2 border-b ${
          isLight ? 'border-slate-100' : 'border-[#242424]'
        }`}>
          <span className={`text-sm ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>Name</span>
          {isEditingName ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                className={`rounded-lg px-2.5 py-1 text-sm outline-none w-32 border ${
                  isLight ? 'bg-slate-50 border-teal-500 text-slate-900' : 'bg-[#0f0f0f] border-[#00C9A7] text-white'
                }`}
                autoFocus
              />
              <button
                onClick={handleSaveName}
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${
                  isLight ? 'bg-teal-600 text-white' : 'bg-[#00C9A7] text-[#0f0f0f]'
                }`}
              >
                <Check size={16} />
              </button>
            </div>
          ) : (
            <div
              onClick={() => {
                setTempName(profile?.name || '');
                setIsEditingName(true);
              }}
              className={`text-base font-semibold cursor-pointer transition-colors flex items-center gap-1.5 ${
                isLight ? 'text-slate-900 hover:text-teal-700' : 'text-white hover:text-[#00C9A7]'
              }`}
            >
              <span>{profile?.name}</span>
              <span className={`text-xs font-normal ${isLight ? 'text-slate-400' : 'text-gray-500'}`}>(edit)</span>
            </div>
          )}
        </div>

        <div className={`flex items-center justify-between py-2 border-b ${
          isLight ? 'border-slate-100' : 'border-[#242424]'
        }`}>
          <span className={`text-sm flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
            <Calendar size={14} className={isLight ? 'text-slate-400' : 'text-gray-500'} />
            <span>Member Since</span>
          </span>
          <span className={`text-sm font-medium ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>
            {formattedStartDate}
          </span>
        </div>

        <div className="flex items-center justify-between py-2">
          <div>
            <span className={`text-sm flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
              <Scale size={14} className={isLight ? 'text-slate-400' : 'text-gray-500'} />
              <span>Current Weight</span>
            </span>
            <p className={`text-xl font-bold mt-0.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {profile?.currentWeight ? `${profile.currentWeight} kg` : '—'}
            </p>
          </div>
          <button
            onClick={() => setIsWeightModalOpen(true)}
            className={`min-h-[44px] px-3.5 py-2 active:scale-95 border text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                : 'bg-[#242424] hover:bg-[#2c2c2c] border-[#383838] text-white'
            }`}
          >
            <Plus size={14} className={isLight ? 'text-teal-600' : 'text-[#00C9A7]'} />
            <span>Log Weight</span>
          </button>
        </div>
      </div>

      {/* Section B — My Programs */}
      <div className={`border rounded-2xl p-5 space-y-4 shadow-xs ${
        isLight ? 'bg-white border-slate-200' : 'bg-[#1a1a1a] border-[#2c2c2c]'
      }`}>
        <div className="flex items-center justify-between">
          <h3 className={`text-xs font-bold uppercase tracking-wider ${
            isLight ? 'text-teal-700' : 'text-[#00C9A7]'
          }`}>
            My Workout Programs
          </h3>
          <span className={`text-xs ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
            {programs.length} total
          </span>
        </div>

        {uploadMessage && (
          <div
            className={`p-3.5 rounded-xl text-xs flex items-start gap-2.5 ${
              uploadMessage.type === 'success'
                ? isLight
                  ? 'bg-teal-50 border border-teal-200 text-teal-800'
                  : 'bg-[#00C9A7]/10 border border-[#00C9A7]/30 text-[#00C9A7]'
                : isLight
                ? 'bg-red-50 border border-red-200 text-red-700'
                : 'bg-red-500/10 border border-red-500/30 text-red-400'
            }`}
          >
            {uploadMessage.type === 'success' ? (
              <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
            )}
            <p className="leading-relaxed">{uploadMessage.text}</p>
          </div>
        )}

        <div className="space-y-2.5">
          {programs.map((prog) => {
            const isCurrent = prog.id === activeProgram?.id || prog.active;
            const daysCount = Array.isArray(prog.days) ? prog.days.length : 0;
            const uploadDate = prog.uploadedAt
              ? new Date(prog.uploadedAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })
              : 'Default';

            return (
              <div
                key={prog.id}
                className={`p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                  isCurrent
                    ? isLight
                      ? 'bg-teal-50/70 border-teal-300 shadow-xs'
                      : 'bg-[#00C9A7]/10 border-[#00C9A7]/40 shadow-xs'
                    : isLight
                    ? 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    : 'bg-[#141414] border-[#2c2c2c] hover:border-[#383838]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      {prog.programName}
                    </h4>
                    {isCurrent && (
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        isLight ? 'bg-teal-600 text-white' : 'bg-[#00C9A7] text-[#0f0f0f]'
                      }`}>
                        Active
                      </span>
                    )}
                  </div>
                  <p className={`text-xs mt-1 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                    {daysCount} Days Split • Added {uploadDate}
                  </p>
                </div>

                {!isCurrent && (
                  <button
                    onClick={() => activateProgram(prog.id)}
                    className={`min-h-[44px] px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                      isLight
                        ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                        : 'bg-[#242424] hover:bg-[#2e2e2e] text-gray-200 border-[#383838]'
                    }`}
                  >
                    Activate
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Upload Button */}
        <div className="pt-2">
          <label className={`w-full min-h-[48px] border border-dashed rounded-xl py-3 px-4 text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-2 ${
            isLight
              ? 'bg-slate-50 hover:bg-slate-100 border-slate-300 hover:border-teal-500 text-slate-700'
              : 'bg-[#242424] hover:bg-[#2c2c2c] border-[#444] hover:border-[#00C9A7] text-gray-200'
          }`}>
            <Upload size={16} className={isLight ? 'text-teal-600' : 'text-[#00C9A7]'} />
            <span>Upload New Program (.json)</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          <p className={`text-[11px] text-center mt-2 ${isLight ? 'text-slate-500' : 'text-gray-500'}`}>
            Uploading a new program keeps all your past workout sessions safe and sound.
          </p>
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
            className={`w-full min-h-[48px] font-bold rounded-xl py-3 text-sm transition-all ${
              isLight
                ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm'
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
