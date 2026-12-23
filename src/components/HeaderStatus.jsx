import React from 'react';
import {
  Camera,
  Map,
  FileSpreadsheet,
  Volume2,
  VolumeX,
  Sun,
  Moon,
} from 'lucide-react';
import { unlockAudioContext } from '../utils/audioAlert';

const NAV_ITEMS = [
  {
    id: 'live',
    title: 'Live Detection',
    icon: Camera,
  },
  {
    id: 'gis',
    title: 'GIS Monitoring',
    icon: Map,
  },
  {
    id: 'reports',
    title: 'Laporan & Riwayat',
    icon: FileSpreadsheet,
  },
];

export default function HeaderStatus({
  activeTab,
  onSelectTab,
  fps,
  gpsCoords,
  audioEnabled,
  onToggleAudio,
  theme,
  onToggleTheme,
}) {
  const handleAudioToggle = () => {
    unlockAudioContext();
    onToggleAudio();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md transition-colors dark:border-slate-700/70 dark:bg-slate-800/90">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Main Header Row */}
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Left: Brand + Horizontal Tabs */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </div>
              <div className="leading-tight">
                <span className="block text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  SmartRoad
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  Road Vision AI
                </span>
              </div>
            </div>

            {/* Desktop Top Navigation */}
            <nav className="hidden items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-100/70 p-1 md:flex dark:border-slate-700/70 dark:bg-slate-900/60">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700/90 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.title}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Telemetry Pills, Audio Toggle & Theme Toggle */}
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-xs xl:flex dark:border-slate-700/70 dark:bg-slate-900/60">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="text-slate-500 dark:text-slate-400">Model:</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">
                YOLOv8s (Active)
              </span>
            </div>

            <div className="hidden items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-xs sm:flex dark:border-slate-700/70 dark:bg-slate-900/60">
              <span className="text-slate-500 dark:text-slate-400">
                Inference:
              </span>
              <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                {fps} FPS
              </span>
            </div>

            <div className="hidden items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-xs lg:flex dark:border-slate-700/70 dark:bg-slate-900/60">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
              <span className="text-slate-500 dark:text-slate-400">GPS:</span>
              <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                Connected ({gpsCoords.lat.toFixed(4)}, {gpsCoords.lng.toFixed(4)})
              </span>
            </div>

            {/* Audio Alert Toggle */}
            <button
              type="button"
              onClick={handleAudioToggle}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                audioEnabled
                  ? 'border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200/70 dark:border-slate-600 dark:bg-slate-700/80 dark:text-slate-100 dark:hover:bg-slate-700'
                  : 'border-slate-200/80 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:border-slate-700/70 dark:bg-slate-900/50 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
              title="Toggle Peringatan Suara (Web Audio API)"
            >
              {audioEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span className="hidden sm:inline">
                Audio: {audioEnabled ? 'On' : 'Off'}
              </span>
            </button>

            {/* Light / Dark Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700/70 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100"
              aria-label={
                theme === 'dark'
                  ? 'Aktifkan Mode Terang'
                  : 'Aktifkan Mode Gelap'
              }
              title={
                theme === 'dark'
                  ? 'Switch to Light Mode'
                  : 'Switch to Dark Mode'
              }
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-700" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Strip */}
        <nav className="flex items-center gap-1 overflow-x-auto pb-2.5 md:hidden">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100'
                    : 'border-slate-200/80 bg-white text-slate-600 dark:border-slate-700/70 dark:bg-slate-900/50 dark:text-slate-400'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.title}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
