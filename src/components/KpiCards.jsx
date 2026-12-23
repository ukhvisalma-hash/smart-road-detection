import React from 'react';

export default function KpiCards({ detections }) {
  const total = detections.length;
  const potholes = detections.filter((d) => d.type === 'pothole').length;
  const puddles = detections.filter((d) => d.type === 'water_puddle').length;

  const belum = detections.filter((d) => d.status === 'Belum Ditangani').length;
  const proses = detections.filter((d) => d.status === 'Dalam Perbaikan').length;
  const selesai = detections.filter((d) => d.status === 'Selesai').length;

  const potholePct = total ? Math.round((potholes / total) * 100) : 0;
  const puddlePct = total ? Math.round((puddles / total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* 1. Total Titik Kerusakan */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/70 dark:bg-slate-800/90">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Total Titik Kerusakan
        </p>
        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
            {total}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            lokasi
          </span>
        </div>
        <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
          Cakupan Kota Bandar Lampung
        </p>
      </div>

      {/* 2. Jalan Berlubang */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/70 dark:bg-slate-800/90">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Jalan Berlubang (Pothole)
          </p>
          <span className="h-2 w-2 rounded-full bg-rose-500" />
        </div>
        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
            {potholes}
          </span>
          <span className="font-mono text-xs font-medium tabular-nums text-rose-600 dark:text-rose-400">
            {potholePct}%
          </span>
        </div>
        <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-rose-500 transition-all"
            style={{ width: `${potholePct}%` }}
          />
        </div>
      </div>

      {/* 3. Genangan Air */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/70 dark:bg-slate-800/90">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Genangan Air (Water Puddle)
          </p>
          <span className="h-2 w-2 rounded-full bg-sky-500" />
        </div>
        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
            {puddles}
          </span>
          <span className="font-mono text-xs font-medium tabular-nums text-sky-600 dark:text-sky-400">
            {puddlePct}%
          </span>
        </div>
        <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-sky-500 transition-all"
            style={{ width: `${puddlePct}%` }}
          />
        </div>
      </div>

      {/* 4. Status Perbaikan */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/70 dark:bg-slate-800/90">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Status Perbaikan
        </p>
        <div className="mt-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              Belum Ditangani
            </span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {belum}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Dalam Perbaikan
            </span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {proses}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Selesai
            </span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {selesai}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
