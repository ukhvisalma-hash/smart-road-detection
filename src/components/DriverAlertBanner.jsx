import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export default function DriverAlertBanner({ activeHazard, audioEnabled }) {
  if (!activeHazard) {
    return (
      <div className="pointer-events-none inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-3.5 py-1.5 text-xs text-slate-600 shadow-sm backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-300">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        <span>Zona Bahaya Aman</span>
        <span className="text-slate-300 dark:text-slate-600">·</span>
        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          ROI CLEAR
        </span>
      </div>
    );
  }

  const isPothole = activeHazard.type === 'pothole';
  const distanceMeters = activeHazard.distanceMeters ?? 12;

  return (
    <div
      className={`pointer-events-none inline-flex max-w-full flex-wrap items-center gap-2.5 rounded-full border px-4 py-1.5 text-xs shadow-lg backdrop-blur-md transition-all ${
        isPothole
          ? 'border-rose-300 bg-white/95 text-slate-900 dark:border-rose-500/40 dark:bg-slate-900/90 dark:text-slate-100'
          : 'border-sky-300 bg-white/95 text-slate-900 dark:border-sky-500/40 dark:bg-slate-900/90 dark:text-slate-100'
      }`}
    >
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${
          isPothole ? 'bg-rose-500' : 'bg-sky-500'
        }`}
      />
      <span className="font-medium tracking-tight">
        {isPothole
          ? `PERINGATAN: Jalan Berlubang Terdeteksi ${distanceMeters}m di Depan!`
          : `PERINGATAN: Genangan Air Terdeteksi ${distanceMeters}m di Depan!`}
      </span>
      <span className="hidden text-slate-300 sm:inline dark:text-slate-600">
        ·
      </span>
      <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
        {activeHazard.confidence.toFixed(2)}
      </span>
      <span className="hidden items-center gap-1 border-l border-slate-200 pl-2.5 text-[11px] sm:inline-flex dark:border-slate-700">
        {audioEnabled ? (
          <Volume2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <VolumeX className="h-3 w-3 text-slate-400" />
        )}
      </span>
    </div>
  );
}
