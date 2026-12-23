import React from 'react';
import { formatShortTime } from '../utils/formatters';

export function LiveKpiRow({ fps, latencyMs, potholeCount, puddleCount }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700/70 dark:bg-slate-800/90">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          FPS Saat Ini
        </p>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
            {fps}
          </span>
          <span className="font-mono text-xs text-slate-400">fps</span>
        </div>
        <p className="mt-1.5 text-[11px] text-emerald-600 dark:text-emerald-400">
          Stream inferensi aktif
        </p>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700/70 dark:bg-slate-800/90">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Latensi Inferensi
        </p>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
            {latencyMs}
          </span>
          <span className="font-mono text-xs text-slate-400">ms</span>
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          YOLOv8s · FP16
        </p>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700/70 dark:bg-slate-800/90">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Pothole
          </p>
          <span className="h-2 w-2 rounded-full bg-rose-500" />
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
            {potholeCount}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            objek
          </span>
        </div>
        <p className="mt-1.5 text-[11px] text-rose-600 dark:text-rose-400">
          Jalan berlubang
        </p>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700/70 dark:bg-slate-800/90">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Water Puddle
          </p>
          <span className="h-2 w-2 rounded-full bg-sky-500" />
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
            {puddleCount}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            objek
          </span>
        </div>
        <p className="mt-1.5 text-[11px] text-sky-600 dark:text-sky-400">
          Genangan air
        </p>
      </div>
    </div>
  );
}

export default function LiveMetricsPanel({
  threshold,
  onThresholdChange,
  showRoi,
  onToggleRoi,
  feedItems,
}) {
  return (
    <div className="flex h-full flex-col gap-5">
      {/* Confidence Threshold & ROI Settings Card */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700/70 dark:bg-slate-800/90">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            Confidence Threshold
          </span>
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            {threshold.toFixed(2)}
          </span>
        </div>

        <input
          type="range"
          min={0.3}
          max={0.95}
          step={0.01}
          value={threshold}
          onChange={(e) => onThresholdChange(Number(e.target.value))}
          className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-slate-900 dark:bg-slate-700 dark:accent-sky-400"
        />

        <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-400">
          <span>0.30</span>
          <span>0.60</span>
          <span>0.95</span>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-700/60">
          <span className="text-xs text-slate-600 dark:text-slate-300">
            Garis Panduan Danger Zone ROI
          </span>
          <button
            type="button"
            onClick={onToggleRoi}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              showRoi
                ? 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100'
                : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400'
            }`}
          >
            {showRoi ? 'Aktif' : 'Nonaktif'}
          </button>
        </div>
      </div>

      {/* Live Detection Feed Card */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700/70 dark:bg-slate-800/90">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3 dark:border-slate-700/70">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <h3 className="text-xs font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Live Detection Feed
            </h3>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
            {feedItems.length} log
          </span>
        </div>

        <div className="max-h-[340px] flex-1 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-700/60">
          {feedItems.length === 0 ? (
            <div className="flex h-36 flex-col items-center justify-center px-4 text-center text-xs text-slate-500 dark:text-slate-400">
              <p>Belum ada deteksi baru pada sesi ini.</p>
            </div>
          ) : (
            feedItems.map((item) => {
              const isPothole = item.type === 'pothole';
              return (
                <div
                  key={item.feedKey}
                  className="px-4 py-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        isPothole
                          ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400'
                          : 'border-sky-200 bg-sky-50 text-sky-600 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-400'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isPothole ? 'bg-rose-500' : 'bg-sky-500'
                        }`}
                      />
                      {isPothole ? 'Pothole' : 'Water Puddle'}
                    </span>

                    <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                      {formatShortTime(item.timestamp)}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      Confidence{' '}
                      <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                        {item.confidence.toFixed(2)}
                      </span>
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                      {item.lat.toFixed(4)}, {item.lng.toFixed(4)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
