import React from 'react';
import { Camera, Map, FileSpreadsheet, X } from 'lucide-react';

const NAV_ITEMS = [
  {
    id: 'live',
    title: 'Live Detection',
    subtitle: 'Mode Berkendara',
    icon: Camera,
  },
  {
    id: 'gis',
    title: 'GIS Monitoring',
    subtitle: 'Pemantauan Peta',
    icon: Map,
  },
  {
    id: 'reports',
    title: 'Laporan & Riwayat',
    subtitle: 'Log & Ekspor CSV',
    icon: FileSpreadsheet,
  },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  detections,
  isOpen,
  onClose,
}) {
  const unresolvedCount = detections.filter(
    (d) => d.status === 'Belum Ditangani'
  ).length;
  const potholeCount = detections.filter((d) => d.type === 'pothole').length;
  const puddleCount = detections.filter((d) => d.type === 'water_puddle').length;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 shrink-0 flex-col border-r border-white/[0.08] bg-[#111113] transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-14 items-center justify-between border-b border-white/[0.08] px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-6 w-6 items-center justify-center rounded-md border border-white/[0.12] bg-zinc-900">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
            </div>
            <div className="leading-none">
              <span className="block text-sm font-semibold tracking-tight text-zinc-100">
                SmartRoad
              </span>
              <span className="mt-0.5 block text-[11px] text-zinc-500">
                Vision Telemetry
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100 lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Menu */}
        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-2.5 text-[11px] font-medium text-zinc-500">
            Workspace
          </p>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    onClose();
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors ${
                    isActive
                      ? 'bg-white/[0.06] text-zinc-100'
                      : 'text-zinc-400 hover:bg-white/[0.03] hover:text-zinc-200'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-zinc-100' : 'text-zinc-500'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium leading-tight">
                      {item.title}
                    </div>
                    <div className="truncate text-[11px] text-zinc-500">
                      {item.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Quiet Summary Panel */}
          <div className="mt-8 border-t border-white/[0.06] pt-5 px-2.5">
            <p className="mb-3 text-[11px] font-medium text-zinc-500">
              Ringkasan Titik
            </p>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-zinc-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                  Pothole
                </span>
                <span className="font-mono tabular-nums font-medium text-zinc-200">
                  {potholeCount}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-zinc-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                  Water Puddle
                </span>
                <span className="font-mono tabular-nums font-medium text-zinc-200">
                  {puddleCount}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5">
                <span className="text-zinc-400">Belum Ditangani</span>
                <span className="rounded-full border border-rose-500/20 bg-rose-500/10 px-2 py-0.5 font-mono text-[11px] tabular-nums text-rose-400">
                  {unresolvedCount}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Meta */}
        <div className="border-t border-white/[0.08] px-4 py-3 text-[11px] text-zinc-500">
          <div className="flex items-center justify-between">
            <span>Wilayah</span>
            <span className="text-zinc-300">Bandar Lampung</span>
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span>Engine</span>
            <span className="font-mono text-zinc-400">YOLOv8s · FP16</span>
          </div>
        </div>
      </aside>
    </>
  );
}
