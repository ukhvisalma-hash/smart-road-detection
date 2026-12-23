export function formatTimestamp(isoString) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatShortTime(isoString) {
  if (!isoString) return '--:--:--';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

export function getStatusBadgeStyle(status) {
  switch (status) {
    case 'Selesai':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30';
    case 'Dalam Perbaikan':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30';
    case 'Belum Ditangani':
    default:
      return 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30';
  }
}

export function exportDetectionsToCsv(rows, filename = 'smart-road-detections.csv') {
  const headers = [
    'ID Deteksi',
    'Waktu Deteksi',
    'Kelas Kerusakan',
    'Confidence Score',
    'Tingkat Keparahan',
    'Estimasi Dimensi',
    'Lokasi Jalan',
    'Kecamatan',
    'Latitude',
    'Longitude',
    'Status Perbaikan',
  ];

  const escapeCsv = (value) => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    headers.map(escapeCsv).join(','),
    ...rows.map((row) =>
      [
        row.id,
        formatTimestamp(row.timestamp),
        row.type === 'pothole' ? 'Pothole (Jalan Berlubang)' : 'Water Puddle (Genangan Air)',
        row.confidence.toFixed(2),
        row.severity || 'Sedang',
        row.dimensions || '-',
        row.roadName,
        row.district || 'Bandar Lampung',
        row.lat.toFixed(6),
        row.lng.toFixed(6),
        row.status,
      ]
        .map(escapeCsv)
        .join(',')
    ),
  ];

  const csvContent = `\uFEFF${csvLines.join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
