import React, { useMemo, useState } from 'react';
import { Search, Download, Eye, X } from 'lucide-react';
import { REPAIR_STATUSES } from '../data/mockDetections';
import {
  exportDetectionsToCsv,
  formatTimestamp,
  getStatusBadgeStyle,
} from '../utils/formatters';

export default function ReportsPage({ detections, onUpdateStatus }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [previewItem, setPreviewItem] = useState(null);

  const districts = useMemo(() => {
    const unique = new Set(detections.map((d) => d.district).filter(Boolean));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [detections]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return detections.filter((item) => {
      if (classFilter !== 'all' && item.type !== classFilter) return false;
      if (districtFilter !== 'all' && item.district !== districtFilter)
        return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;

      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.roadName.toLowerCase().includes(q) ||
        (item.district || '').toLowerCase().includes(q) ||
        `${item.lat.toFixed(4)}, ${item.lng.toFixed(4)}`.includes(q)
      );
    });
  }, [detections, searchQuery, classFilter, districtFilter, statusFilter]);

  const handleExportCsv = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    exportDetectionsToCsv(
      filteredRows,
      `smartroad-detection-report-${stamp}.csv`
    );
  };

  return (
    <div className="space-y-6">
      {/* Main Table Card with Top Filter Bar & Prominent Export CSV Button */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700/70 dark:bg-slate-800/90">
        {/* Card Header: Title + Prominent Export CSV */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 px-5 py-4 dark:border-slate-700/70">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Laporan & Riwayat Deteksi
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Menampilkan{' '}
              <span className="font-mono font-medium tabular-nums text-slate-700 dark:text-slate-200">
                {filteredRows.length}
              </span>{' '}
              dari{' '}
              <span className="font-mono font-medium tabular-nums text-slate-700 dark:text-slate-200">
                {detections.length}
              </span>{' '}
              catatan deteksi kerusakan jalan
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredRows.length === 0}
            className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV ({filteredRows.length})</span>
          </button>
        </div>

        {/* Search & Filter Strip */}
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200/80 bg-slate-50/70 px-5 py-3 dark:border-slate-700/70 dark:bg-slate-900/40">
          <div className="relative min-w-[240px] max-w-sm flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari ID, nama jalan, kecamatan, atau GPS..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-slate-500"
            />
          </div>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200"
            aria-label="Filter kelas kerusakan"
          >
            <option value="all">Semua Kelas</option>
            <option value="pothole">Pothole</option>
            <option value="water_puddle">Water Puddle</option>
          </select>

          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200"
            aria-label="Filter kecamatan"
          >
            <option value="all">Semua Daerah</option>
            {districts.map((dist) => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200"
            aria-label="Filter status perbaikan"
          >
            <option value="all">Semua Status</option>
            {REPAIR_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {/* Clean Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-700/70 dark:bg-slate-900/30 dark:text-slate-400">
                <th className="px-4 py-3">ID & Bukti</th>
                <th className="px-4 py-3">Waktu Deteksi</th>
                <th className="px-4 py-3">Kelas</th>
                <th className="px-4 py-3">Confidence</th>
                <th className="px-4 py-3">Lokasi & Koordinat GPS</th>
                <th className="px-4 py-3">Status Penanganan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-700/60">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-14 text-center text-xs text-slate-500 dark:text-slate-400"
                  >
                    Tidak ada data deteksi yang cocok dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                filteredRows.map((item) => {
                  const isPothole = item.type === 'pothole';
                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setPreviewItem(item)}
                            className="group relative h-10 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-900 dark:border-slate-700"
                            title="Lihat tangkapan layar"
                          >
                            <img
                              src={item.frameCapture}
                              alt={item.id}
                              className="h-full w-full object-cover"
                            />
                            <span className="absolute inset-0 flex items-center justify-center bg-slate-950/55 opacity-0 transition-opacity group-hover:opacity-100">
                              <Eye className="h-3.5 w-3.5 text-white" />
                            </span>
                          </button>
                          <div>
                            <div className="font-mono font-medium text-slate-900 dark:text-slate-100">
                              {item.id}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {item.dimensions || '60 × 45 cm'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {formatTimestamp(item.timestamp)}
                      </td>

                      <td className="px-4 py-3.5">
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
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                            <div
                              className={`h-full rounded-full ${
                                isPothole ? 'bg-rose-500' : 'bg-sky-500'
                              }`}
                              style={{ width: `${item.confidence * 100}%` }}
                            />
                          </div>
                          <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                            {item.confidence.toFixed(2)}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {item.roadName}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span>Kec. {item.district || 'Bandar Lampung'}</span>
                          <span>·</span>
                          <span className="font-mono tabular-nums">
                            {item.lat.toFixed(4)}, {item.lng.toFixed(4)}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <select
                          value={item.status}
                          onChange={(e) =>
                            onUpdateStatus(item.id, e.target.value)
                          }
                          className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium focus:outline-none ${getStatusBadgeStyle(
                            item.status
                          )}`}
                          aria-label={`Ubah status ${item.id}`}
                        >
                          {REPAIR_STATUSES.map((st) => (
                            <option
                              key={st}
                              value={st}
                              className="bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-100"
                            >
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Frame Capture Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
              <div>
                <h4 className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {previewItem.id} · Frame Capture
                </h4>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {previewItem.roadName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="bg-slate-900 p-3">
              <img
                src={previewItem.frameCapture}
                alt={previewItem.id}
                className="w-full rounded-lg"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300">
              <span>
                Confidence:{' '}
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {previewItem.confidence.toFixed(2)}
                </span>
              </span>
              <span className="font-mono tabular-nums">
                {previewItem.lat.toFixed(4)}, {previewItem.lng.toFixed(4)}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusBadgeStyle(
                  previewItem.status
                )}`}
              >
                {previewItem.status}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
