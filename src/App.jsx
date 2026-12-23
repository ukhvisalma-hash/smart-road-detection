import React, { useState, useCallback, useEffect } from 'react';
import HeaderStatus from './components/HeaderStatus';
import LiveDetectionPage from './pages/LiveDetectionPage';
import GisMonitoringPage from './pages/GisMonitoringPage';
import ReportsPage from './pages/ReportsPage';
import { INITIAL_MOCK_DETECTIONS } from './data/mockDetections';

const THEME_STORAGE_KEY = 'smartroad-theme';

export default function App() {
  const [activeTab, setActiveTab] = useState('live');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [fps, setFps] = useState(32);
  const [gpsCoords, setGpsCoords] = useState({
    lat: -5.3971,
    lng: 105.2668,
  });
  const [detections, setDetections] = useState(INITIAL_MOCK_DETECTIONS);

  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write failure
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleUpdateStatus = useCallback((id, nextStatus) => {
    setDetections((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item
      )
    );
  }, []);

  const handleSaveToGis = useCallback((newDetection) => {
    setDetections((prev) => [newDetection, ...prev]);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-900 dark:text-slate-100">
      <HeaderStatus
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        fps={fps}
        gpsCoords={gpsCoords}
        audioEnabled={audioEnabled}
        onToggleAudio={() => setAudioEnabled((a) => !a)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {activeTab === 'live' && (
          <LiveDetectionPage
            audioEnabled={audioEnabled}
            onFpsUpdate={setFps}
            onGpsUpdate={setGpsCoords}
            onSaveToGis={handleSaveToGis}
          />
        )}

        {activeTab === 'gis' && (
          <GisMonitoringPage
            detections={detections}
            onUpdateStatus={handleUpdateStatus}
            theme={theme}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsPage
            detections={detections}
            onUpdateStatus={handleUpdateStatus}
          />
        )}
      </main>
    </div>
  );
}
