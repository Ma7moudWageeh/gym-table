import React, { useState } from 'react';
import { useStorage } from './hooks/useStorage.js';
import { ThemeProvider, useTheme } from './hooks/useTheme.jsx';
import { HomeScreen } from './screens/HomeScreen.jsx';
import { WorkoutScreen } from './screens/WorkoutScreen.jsx';
import { ProfileScreen } from './screens/ProfileScreen.jsx';
import { AnalyticsScreen } from './screens/AnalyticsScreen.jsx';

function MainApp() {
  const { profile } = useStorage();
  const { theme } = useTheme();
  const [currentScreen, setCurrentScreen] = useState('home'); // 'home' | 'workout' | 'profile' | 'analytics'
  const [selectedDay, setSelectedDay] = useState(null);

  // If user hasn't created a profile yet, force onboarding
  if (!profile) {
    return (
      <div className={`w-full max-w-[480px] mx-auto min-h-screen flex flex-col px-4 py-6 shadow-2xl border-x ${
        theme === 'light' ? 'bg-[#f8fafc] text-slate-900 border-slate-200' : 'bg-[#0f0f0f] text-gray-100 border-[#1a1a1a]'
      }`}>
        <ProfileScreen isOnboarding={true} onBack={() => {}} />
      </div>
    );
  }

  return (
    <div className={`w-full max-w-[480px] mx-auto min-h-screen flex flex-col px-4 py-4 shadow-2xl border-x transition-colors duration-200 ${
      theme === 'light' ? 'bg-[#f8fafc] text-slate-900 border-slate-200' : 'bg-[#0f0f0f] text-gray-100 border-[#1a1a1a]'
    }`}>
      {currentScreen === 'home' && (
        <HomeScreen
          onSelectDay={(day) => {
            setSelectedDay(day);
            setCurrentScreen('workout');
          }}
          onNavigateProfile={() => setCurrentScreen('profile')}
          onNavigateAnalytics={() => setCurrentScreen('analytics')}
        />
      )}

      {currentScreen === 'workout' && selectedDay && (
        <WorkoutScreen
          day={selectedDay}
          onFinishWorkout={() => {
            setSelectedDay(null);
            setCurrentScreen('home');
          }}
          onCancelWorkout={() => {
            setSelectedDay(null);
            setCurrentScreen('home');
          }}
        />
      )}

      {currentScreen === 'profile' && (
        <ProfileScreen
          onBack={() => setCurrentScreen('home')}
        />
      )}

      {currentScreen === 'analytics' && (
        <AnalyticsScreen
          onBack={() => setCurrentScreen('home')}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <MainApp />
    </ThemeProvider>
  );
}

export default App;
