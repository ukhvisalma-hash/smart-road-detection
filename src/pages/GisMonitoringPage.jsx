import React, { useEffect, useMemo, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  Tooltip,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import { RotateCcw, MapPin, Clock } from 'lucide-react';
import KpiCards from '../components/KpiCards';
import {
  BANDAR_LAMPUNG_CENTER,
  DISTRICT_ZONES,
  MAP_TILE_LAYERS,
  REPAIR_STATUSES,
} from '../data/mockDetections';
import { formatTimestamp, getStatusBadgeStyle } from '../utils/formatters';

function createCustomPin(type, status, isDark) {
  const isPothole = type === 'pothole';
  const color = isPothole ? '#F43F5E' : '#0EA5E9';
  const ring = isPothole
    ? 'rgba(244, 63, 94, 0.24)'
    : 'rgba(14, 165, 233, 0.24)';
  const borderCol = isDark ? '#0F172A' : '#FFFFFF';
  const isDone = status === 'Selesai';

  return L.divIcon({
    className: 'custom-smartroad-pin',
    html: `
      <div style="
        position: relative;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <span style="
          position: absolute;
          width: 24px;
          height: 24px;
          border-radius: 9999px;
          background: ${ring};
          opacity: ${isDone ? '0.25' : '0.95'};
        "></span>
        <span style="
          position: relative;
          width: 12px;
          height: 12px;
          border-radius: 9999px;
          background: ${color};
          border: 2.5px solid ${borderCol};
          box-shadow: 0 2px 6px rgba(15,23,42,0.28);
        "></span>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
}

function MapFocusController({ focusTarget }) {
  const map = useMap();

  useEffect(() => {
    if (!focusTarget) return;

    if (focusTarget.bounds && focusTarget.bounds.length > 1) {
      map.fitBounds(focusTarget.bounds, {
        padding: [48, 48],
        maxZoom: 15,
        animate: true,
        duration: 0.75,
      });
    } else if (focusTarget.center) {
      map.flyTo(focusTarget.center, focusTarget.zoom || 14, {
        animate: true,
        duration: 0.75,
      });
    }
  }, [map, focusTarget]);

  return null;
}

export default function GisMonitoringPage({
  detections,
  onUpdateStatus,
  theme,
}) {
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [mapStyle, setMapStyle] = useState('auto'); // 'auto' | 'street' | 'satellite'
  const [showZones, setShowZones] = useState(true);
  const [focusKey, setFocusKey] = useState(0);

  const baseFiltered = useMemo(() => {
    return detections.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      const itemDate = item.timestamp.slice(0, 10);
      if (startDate && itemDate < startDate) return false;
      if (endDate && itemDate > endDate) return false;
      return true;
    });
  }, [detections, typeFilter, statusFilter, startDate, endDate]);

  const filteredDetections = useMemo(() => {
    if (districtFilter === 'all') return baseFiltered;
    return baseFiltered.filter((item) => item.district === districtFilter);
  }, [baseFiltered, districtFilter]);

  const districtStats = useMemo(() => {
    const mapByDistrict = new Map();

    detections.forEach((item) => {
      const name = item.district || 'Lainnya';
      if (!mapByDistrict.has(name)) {
        mapByDistrict.set(name, {
          name,
          points: [],
        });
      }
      mapByDistrict.get(name).points.push([item.lat, item.lng]);
    });

    return Array.from(mapByDistrict.values())
      .map((entry) => {
        const activeItems = baseFiltered.filter(
          (d) => (d.district || 'Lainnya') === entry.name
        );
        const potholes = activeItems.filter((d) => d.type === 'pothole').length;
        const puddles = activeItems.filter(
          (d) => d.type === 'water_puddle'
        ).length;
        const unresolved = activeItems.filter(
          (d) => d.status === 'Belum Ditangani'
        ).length;

        const zoneMeta = DISTRICT_ZONES[entry.name];
        const avgLat =
          entry.points.reduce((sum, p) => sum + p[0], 0) / entry.points.length;
        const avgLng =
          entry.points.reduce((sum, p) => sum + p[1], 0) / entry.points.length;

        return {
          name: entry.name,
          total: activeItems.length,
          potholes,
          puddles,
          unresolved,
          center: zoneMeta?.center || [avgLat, avgLng],
          radius: zoneMeta?.radius || 950,
          corridor: zoneMeta?.corridor || `Area ${entry.name}`,
          points: activeItems.map((d) => [d.lat, d.lng]),
        };
      })
      .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  }, [detections, baseFiltered]);

  const focusTarget = useMemo(() => {
    if (districtFilter === 'all') {
      const allPts = filteredDetections.map((d) => [d.lat, d.lng]);
      if (allPts.length > 1) {
        return { key: focusKey, bounds: allPts };
      }
      return {
        key: focusKey,
        center: BANDAR_LAMPUNG_CENTER,
        zoom: 13,
      };
    }

    const selected = districtStats.find((d) => d.name === districtFilter);
    if (!selected) {
      return { key: focusKey, center: BANDAR_LAMPUNG_CENTER, zoom: 13 };
    }
    if (selected.points.length > 1) {
      return { key: focusKey, bounds: selected.points };
    }
    return {
      key: focusKey,
      center: selected.points[0] || selected.center,
      zoom: 15,
    };
  }, [districtFilter, districtStats, filteredDetections, focusKey]);

  const handleSelectDistrict = (districtName) => {
    setDistrictFilter(districtName);
    setFocusKey((k) => k + 1);
  };

  const handleResetFilters = () => {
    setTypeFilter('all');
    setStatusFilter('all');
    setDistrictFilter('all');
    setStartDate('');
    setEndDate('');
    setFocusKey((k) => k + 1);
  };

  const resolvedTile =
    mapStyle === 'auto'
      ? theme === 'dark'
        ? MAP_TILE_LAYERS.dark
        : MAP_TILE_LAYERS.light
      : MAP_TILE_LAYERS[mapStyle] || MAP_TILE_LAYERS.light;

  const isDark = theme === 'dark';

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Summary Cards */}
      <KpiCards detections={filteredDetections} />

      {/* Full-Width Map Card with Integrated Horizontal Filter Bar */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700/70 dark:bg-slate-800/90">
        {/* Top Integrated Filter & Map Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3 dark:border-slate-700/70">
          {/* Left: Type + Status + District Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-lg border border-slate-200/80 bg-slate-100/80 p-0.5 dark:border-slate-700 dark:bg-slate-900/60">
              {[
                { id: 'all', label: 'Semua' },
                { id: 'pothole', label: 'Pothole' },
                { id: 'water_puddle', label: 'Water Puddle' },
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setTypeFilter(btn.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    typeFilter === btn.id
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200"
              aria-label="Filter status perbaikan"
            >
              <option value="all">Semua Status</option>
              {REPAIR_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={districtFilter}
              onChange={(e) => handleSelectDistrict(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200"
              aria-label="Filter daerah kecamatan"
            >
              <option value="all">
                Semua Daerah ({districtStats.length} Kec.)
              </option>
              {districtStats.map((dist) => (
                <option key={dist.name} value={dist.name}>
                  {dist.name} ({dist.total})
                </option>
              ))}
            </select>
          </div>

          {/* Right: Date Range, Tile Switcher & Zone Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200"
                aria-label="Tanggal mulai"
              />
              <span className="text-xs text-slate-400">—</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200"
                aria-label="Tanggal akhir"
              />
            </div>

            <div className="flex items-center rounded-lg border border-slate-200/80 bg-slate-100/80 p-0.5 text-[11px] dark:border-slate-700 dark:bg-slate-900/60">
              {[
                { id: 'auto', label: 'Otomatis' },
                { id: 'street', label: 'OSM' },
                { id: 'satellite', label: 'Satelit' },
              ].map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setMapStyle(layer.id)}
                  className={`rounded-md px-2 py-1 font-medium transition-colors ${
                    mapStyle === layer.id
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {layer.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowZones((z) => !z)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                showZones
                  ? 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100'
                  : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400'
              }`}
            >
              Zona: {showZones ? 'ON' : 'OFF'}
            </button>

            {(typeFilter !== 'all' ||
              statusFilter !== 'all' ||
              districtFilter !== 'all' ||
              startDate ||
              endDate) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Full-Height Map Container */}
        <div className="relative h-[520px] w-full">
          <MapContainer
            center={BANDAR_LAMPUNG_CENTER}
            zoom={13}
            className="z-10 h-full w-full"
            scrollWheelZoom={true}
          >
            <TileLayer
              key={resolvedTile.id}
              attribution={resolvedTile.attribution}
              url={resolvedTile.url}
            />

            <MapFocusController focusTarget={focusTarget} />

            {showZones &&
              districtStats.map((dist) => {
                const isSelected = districtFilter === dist.name;
                if (districtFilter !== 'all' && !isSelected) return null;

                const zoneColor = isSelected
                  ? '#0EA5E9'
                  : dist.unresolved > 0
                    ? '#F59E0B'
                    : '#64748B';

                return (
                  <Circle
                    key={`zone-${dist.name}`}
                    center={dist.center}
                    radius={dist.radius}
                    pathOptions={{
                      color: zoneColor,
                      weight: isSelected ? 2 : 1.2,
                      dashArray: isSelected ? undefined : '5 5',
                      fillColor: zoneColor,
                      fillOpacity: isSelected ? 0.12 : 0.05,
                    }}
                    eventHandlers={{
                      click: () =>
                        handleSelectDistrict(isSelected ? 'all' : dist.name),
                    }}
                  >
                    <Tooltip direction="top" offset={[0, -8]} opacity={0.96}>
                      <div className="font-sans text-xs">
                        <div className="font-semibold">{dist.name}</div>
                        <div className="text-slate-500">
                          {dist.potholes} Lubang · {dist.puddles} Genangan
                        </div>
                      </div>
                    </Tooltip>
                  </Circle>
                );
              })}

            {filteredDetections.map((item) => {
              const isPothole = item.type === 'pothole';
              return (
                <Marker
                  key={item.id}
                  position={[item.lat, item.lng]}
                  icon={createCustomPin(item.type, item.status, isDark)}
                >
                  <Popup className="smartroad-popup" maxWidth={310}>
                    <div className="overflow-hidden rounded-xl bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                      <div className="relative h-36 w-full bg-slate-900">
                        <img
                          src={item.frameCapture}
                          alt={`Bukti ${item.id}`}
                          className="h-full w-full object-cover"
                        />
                        <span
                          className={`absolute left-2.5 top-2.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium backdrop-blur-md ${
                            isPothole
                              ? 'border-rose-200 bg-rose-50/95 text-rose-600 dark:border-rose-500/30 dark:bg-slate-900/85 dark:text-rose-400'
                              : 'border-sky-200 bg-sky-50/95 text-sky-600 dark:border-sky-500/30 dark:bg-slate-900/85 dark:text-sky-400'
                          }`}
                        >
                          {isPothole ? 'Pothole' : 'Water Puddle'}
                        </span>
                        <span className="absolute bottom-2 right-2 rounded-md border border-slate-700/60 bg-slate-900/85 px-2 py-0.5 font-mono text-[11px] tabular-nums text-slate-100">
                          {item.confidence.toFixed(2)}
                        </span>
                      </div>

                      <div className="space-y-3 p-3.5 text-xs">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] text-slate-400">
                              {item.id}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${getStatusBadgeStyle(
                                item.status
                              )}`}
                            >
                              {item.status}
                            </span>
                          </div>
                          <p className="mt-1.5 font-semibold text-slate-900 dark:text-slate-100">
                            {item.roadName}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            Kec. {item.district || 'Bandar Lampung'}
                          </p>
                        </div>

                        <div className="space-y-1 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 dark:border-slate-700/70 dark:text-slate-400">
                          <div className="flex items-center gap-1.5 font-mono tabular-nums">
                            <MapPin className="h-3 w-3" />
                            <span>
                              {item.lat.toFixed(4)}, {item.lng.toFixed(4)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 font-mono tabular-nums">
                            <Clock className="h-3 w-3" />
                            <span>{formatTimestamp(item.timestamp)}</span>
                          </div>
                        </div>

                        <div className="border-t border-slate-100 pt-2.5 dark:border-slate-700/70">
                          <p className="mb-1.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                            Ubah Status Perbaikan
                          </p>
                          <div className="grid grid-cols-3 gap-1">
                            {REPAIR_STATUSES.map((st) => {
                              const active = item.status === st;
                              return (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => onUpdateStatus(item.id, st)}
                                  className={`rounded-md border px-1.5 py-1.5 text-[10px] font-medium transition-colors ${
                                    active
                                      ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:bg-slate-700'
                                  }`}
                                >
                                  {st === 'Belum Ditangani'
                                    ? 'Belum'
                                    : st === 'Dalam Perbaikan'
                                      ? 'Proses'
                                      : 'Selesai'}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>

          {/* Bottom-Left Map Legend Pill */}
          <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-3 rounded-full border border-slate-200/80 bg-white/90 px-3.5 py-1.5 text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-200">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Pothole (
              <span className="font-mono tabular-nums">
                {filteredDetections.filter((d) => d.type === 'pothole').length}
              </span>
              )
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-500" />
              Water Puddle (
              <span className="font-mono tabular-nums">
                {
                  filteredDetections.filter((d) => d.type === 'water_puddle')
                    .length
                }
              </span>
              )
            </span>
          </div>
        </div>
      </div>

      {/* Clean Regional Breakdown Strip Below Full-Width Map */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/70 dark:bg-slate-800/90">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Sebaran per Daerah (Kecamatan Bandar Lampung)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Klik kartu kecamatan untuk memfokuskan peta langsung ke area tersebut.
            </p>
          </div>
          {districtFilter !== 'all' && (
            <button
              type="button"
              onClick={() => handleSelectDistrict('all')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Tampilkan Semua Daerah
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {districtStats.map((dist) => {
            const isSelected = districtFilter === dist.name;
            return (
              <button
                key={dist.name}
                type="button"
                onClick={() =>
                  handleSelectDistrict(isSelected ? 'all' : dist.name)
                }
                className={`rounded-xl border p-3.5 text-left transition-all ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900 dark:border-sky-400/60 dark:bg-slate-700/60 dark:ring-sky-400/40'
                    : 'border-slate-200/80 bg-slate-50/40 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700/70 dark:bg-slate-900/40 dark:hover:bg-slate-700/40'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {dist.name}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                    {dist.total}
                  </span>
                </div>
                <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {dist.corridor}
                </p>
                <div className="mt-2.5 flex items-center gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 font-mono tabular-nums text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400">
                    P {dist.potholes}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono tabular-nums text-sky-600 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-400">
                    W {dist.puddles}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
