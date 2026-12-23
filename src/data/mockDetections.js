export const BANDAR_LAMPUNG_CENTER = [-5.3971, 105.2668];

export const DISTRICT_ZONES = {
  'Tanjung Karang Pusat': {
    center: [-5.3996, 105.259],
    radius: 1050,
    corridor: 'Koridor Radin Intan – Kartini',
  },
  Kedaton: {
    center: [-5.3778, 105.2543],
    radius: 1150,
    corridor: 'Koridor Z.A. Pagar Alam – Teuku Umar',
  },
  'Way Halim': {
    center: [-5.3933, 105.2788],
    radius: 1300,
    corridor: 'Koridor Bypass – Urip Sumoharjo – Sultan Agung',
  },
  Enggal: {
    center: [-5.4092, 105.2614],
    radius: 900,
    corridor: 'Koridor Jenderal Sudirman – Rawa Laut',
  },
  'Teluk Betung Utara': {
    center: [-5.4241, 105.2581],
    radius: 950,
    corridor: 'Koridor Wolter Monginsidi',
  },
  Sukabumi: {
    center: [-5.4178, 105.2735],
    radius: 1050,
    corridor: 'Koridor Pangeran Antasari – Tirtayasa',
  },
  Rajabasa: {
    center: [-5.3672, 105.2421],
    radius: 1100,
    corridor: 'Koridor Unila – Sumantri Brojonegoro',
  },
  'Tanjung Karang Barat': {
    center: [-5.4119, 105.2417],
    radius: 1050,
    corridor: 'Koridor Imam Bonjol – Kemiling',
  },
  'Teluk Betung Selatan': {
    center: [-5.4315, 105.2692],
    radius: 1050,
    corridor: 'Koridor Laksamana Malahayati – Pelabuhan',
  },
  Sukarame: {
    center: [-5.3916, 105.2945],
    radius: 1150,
    corridor: 'Koridor Ryacudu – Korpri',
  },
};

export const MAP_TILE_LAYERS = {
  auto: {
    id: 'auto',
    label: 'Otomatis (Tema)',
  },
  light: {
    id: 'light',
    label: 'Peta Cerah',
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
  },
  dark: {
    id: 'dark',
    label: 'Peta Gelap',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
  },
  street: {
    id: 'street',
    label: 'OSM Jalan',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
  satellite: {
    id: 'satellite',
    label: 'Satelit',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution:
      'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
  },
};

export const REPAIR_STATUSES = [
  'Belum Ditangani',
  'Dalam Perbaikan',
  'Selesai',
];

export const CLASS_META = {
  pothole: {
    label: 'Pothole',
    displayName: 'Jalan Berlubang',
    color: '#F43F5E',
    accent: '#FB7185',
    badgeBg: 'bg-rose-50 dark:bg-rose-500/15',
    badgeText: 'text-rose-600 dark:text-rose-400',
    badgeBorder: 'border-rose-200 dark:border-rose-500/30',
  },
  water_puddle: {
    label: 'Water Puddle',
    displayName: 'Genangan Air',
    color: '#0EA5E9',
    accent: '#38BDF8',
    badgeBg: 'bg-sky-50 dark:bg-sky-500/15',
    badgeText: 'text-sky-600 dark:text-sky-400',
    badgeBorder: 'border-sky-200 dark:border-sky-500/30',
  },
};

/**
 * Generates an inline SVG data URI simulating a dashcam frame capture
 * with YOLOv8s bounding box overlay so evidence thumbnails always render cleanly.
 */
export function generateFrameCaptureUrl({
  type = 'pothole',
  confidence = 0.89,
  roadName = 'Bandar Lampung',
  timestamp = '',
  seed = 1,
}) {
  const isPothole = type === 'pothole';
  const boxColor = isPothole ? '#F43F5E' : '#0EA5E9';
  const fillGlow = isPothole ? 'rgba(244,63,94,0.10)' : 'rgba(14,165,233,0.10)';
  const labelText = `${isPothole ? 'Pothole' : 'Water Puddle'} ${confidence.toFixed(2)}`;
  const offsetX = ((seed * 37) % 120) - 60;
  const boxX = 160 + offsetX;
  const boxY = 122 + ((seed * 19) % 24);
  const boxW = isPothole ? 118 : 156;
  const boxH = isPothole ? 64 : 52;
  const shortTime = timestamp ? timestamp.replace('T', ' ').slice(0, 16) : '2026-12-10 10:15';

  const anomalySvg = isPothole
    ? `
      <ellipse cx="${boxX + boxW / 2}" cy="${boxY + boxH / 2 + 4}" rx="${boxW * 0.42}" ry="${boxH * 0.34}" fill="#09090B" stroke="#27272A" stroke-width="1.5" />
      <ellipse cx="${boxX + boxW / 2 - 6}" cy="${boxY + boxH / 2 + 6}" rx="${boxW * 0.28}" ry="${boxH * 0.22}" fill="#050507" />
      <path d="M${boxX + 18} ${boxY + 26} L${boxX + 34} ${boxY + 34} L${boxX + 24} ${boxY + 46}" stroke="#3F3F46" stroke-width="1.2" fill="none" />
      <path d="M${boxX + boxW - 20} ${boxY + 22} L${boxX + boxW - 35} ${boxY + 38}" stroke="#3F3F46" stroke-width="1.2" fill="none" />
    `
    : `
      <ellipse cx="${boxX + boxW / 2}" cy="${boxY + boxH / 2 + 3}" rx="${boxW * 0.45}" ry="${boxH * 0.36}" fill="#0369A1" fill-opacity="0.4" stroke="#38BDF8" stroke-opacity="0.4" stroke-width="1.2" />
      <ellipse cx="${boxX + boxW / 2 - 10}" cy="${boxY + boxH / 2 + 1}" rx="${boxW * 0.29}" ry="${boxH * 0.19}" fill="#38BDF8" fill-opacity="0.2" />
      <line x1="${boxX + 26}" y1="${boxY + boxH / 2}" x2="${boxX + boxW - 30}" y2="${boxY + boxH / 2}" stroke="#BAE6FD" stroke-opacity="0.35" stroke-width="1" />
    `;

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#09090B"/>
        <stop offset="100%" stop-color="#18181B"/>
      </linearGradient>
      <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#18181B"/>
        <stop offset="100%" stop-color="#0C0C0E"/>
      </linearGradient>
    </defs>
    <rect width="480" height="270" fill="url(#sky)"/>
    <rect x="0" y="72" width="480" height="20" fill="#111113" opacity="0.8"/>
    <rect x="30" y="56" width="28" height="36" fill="#18181B"/>
    <rect x="70" y="64" width="42" height="28" fill="#18181B"/>
    <rect x="360" y="52" width="35" height="40" fill="#18181B"/>
    <rect x="405" y="60" width="50" height="32" fill="#18181B"/>
    <polygon points="155,92 325,92 480,270 0,270" fill="url(#road)"/>
    <line x1="155" y1="92" x2="0" y2="270" stroke="#52525B" stroke-width="1.5" opacity="0.4"/>
    <line x1="325" y1="92" x2="480" y2="270" stroke="#52525B" stroke-width="1.5" opacity="0.4"/>
    <line x1="240" y1="100" x2="240" y2="132" stroke="#D4D4D8" stroke-width="2" stroke-dasharray="14 14" opacity="0.35"/>
    <line x1="240" y1="152" x2="240" y2="255" stroke="#D4D4D8" stroke-width="2.5" stroke-dasharray="22 18" opacity="0.35"/>
    ${anomalySvg}
    <polygon points="150,155 330,155 395,260 85,260" fill="none" stroke="#A1A1AA" stroke-width="1" stroke-dasharray="5 5" opacity="0.35"/>
    <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" fill="${fillGlow}" stroke="${boxColor}" stroke-width="1.5" rx="2"/>
    <rect x="${boxX}" y="${boxY - 18}" width="${labelText.length * 6.5 + 12}" height="18" fill="${boxColor}" rx="2"/>
    <text x="${boxX + 6}" y="${boxY - 5}" fill="#09090B" font-family="monospace" font-size="10" font-weight="600">${labelText}</text>
    <rect x="10" y="10" width="212" height="22" rx="4" fill="#09090B" fill-opacity="0.8" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
    <circle cx="22" cy="21" r="3.5" fill="#10B981"/>
    <text x="32" y="24.5" fill="#E4E4E7" font-family="monospace" font-size="10">CAM-01 · YOLOv8s · ${shortTime}</text>
    <rect x="10" y="240" width="270" height="20" rx="4" fill="#09090B" fill-opacity="0.82"/>
    <text x="18" y="253.5" fill="#A1A1AA" font-family="monospace" font-size="10">${roadName}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const rawDetections = [
  {
    id: 'DET-2026-001',
    type: 'pothole',
    confidence: 0.94,
    lat: -5.3971,
    lng: 105.2668,
    roadName: 'Jl. Radin Intan (Simpang Tugu Adipura)',
    district: 'Tanjung Karang Pusat',
    timestamp: '2026-12-10T08:42:15',
    status: 'Belum Ditangani',
    severity: 'Tinggi',
    dimensions: '72 × 54 cm',
  },
  {
    id: 'DET-2026-002',
    type: 'water_puddle',
    confidence: 0.88,
    lat: -5.3812,
    lng: 105.2589,
    roadName: 'Jl. Zainal Abidin Pagar Alam (Depan UBL)',
    district: 'Kedaton',
    timestamp: '2026-12-10T07:55:30',
    status: 'Belum Ditangani',
    severity: 'Sedang',
    dimensions: '240 × 130 cm',
  },
  {
    id: 'DET-2026-003',
    type: 'pothole',
    confidence: 0.91,
    lat: -5.3745,
    lng: 105.2498,
    roadName: 'Jl. Teuku Umar (Dekat RSUD Abdul Moeloek)',
    district: 'Kedaton',
    timestamp: '2026-12-09T17:18:42',
    status: 'Dalam Perbaikan',
    severity: 'Tinggi',
    dimensions: '68 × 49 cm',
  },
  {
    id: 'DET-2026-004',
    type: 'water_puddle',
    confidence: 0.84,
    lat: -5.3894,
    lng: 105.2842,
    roadName: 'Jl. Soekarno-Hatta (Bypass Way Halim)',
    district: 'Way Halim',
    timestamp: '2026-12-09T15:09:11',
    status: 'Belum Ditangani',
    severity: 'Tinggi',
    dimensions: '310 × 175 cm',
  },
  {
    id: 'DET-2026-005',
    type: 'pothole',
    confidence: 0.86,
    lat: -5.4092,
    lng: 105.2614,
    roadName: 'Jl. Jenderal Sudirman (Rawa Laut)',
    district: 'Enggal',
    timestamp: '2026-12-09T11:34:05',
    status: 'Selesai',
    severity: 'Sedang',
    dimensions: '45 × 38 cm',
  },
  {
    id: 'DET-2026-006',
    type: 'pothole',
    confidence: 0.96,
    lat: -5.4241,
    lng: 105.2581,
    roadName: 'Jl. Wolter Monginsidi (Teluk Betung)',
    district: 'Teluk Betung Utara',
    timestamp: '2026-12-08T16:45:29',
    status: 'Belum Ditangani',
    severity: 'Tinggi',
    dimensions: '84 × 62 cm',
  },
  {
    id: 'DET-2026-007',
    type: 'water_puddle',
    confidence: 0.79,
    lat: -5.4178,
    lng: 105.2735,
    roadName: 'Jl. Pangeran Antasari (Simpang Tirtayasa)',
    district: 'Sukabumi',
    timestamp: '2026-12-08T14:22:08',
    status: 'Dalam Perbaikan',
    severity: 'Sedang',
    dimensions: '195 × 110 cm',
  },
  {
    id: 'DET-2026-008',
    type: 'pothole',
    confidence: 0.74,
    lat: -5.4021,
    lng: 105.2512,
    roadName: 'Jl. Kartini (Pasar Bambu Kuning)',
    district: 'Tanjung Karang Pusat',
    timestamp: '2026-12-07T09:12:44',
    status: 'Selesai',
    severity: 'Rendah',
    dimensions: '32 × 28 cm',
  },
  {
    id: 'DET-2026-009',
    type: 'water_puddle',
    confidence: 0.92,
    lat: -5.3672,
    lng: 105.2421,
    roadName: 'Jl. Prof. Dr. Sumantri Brojonegoro (Unila)',
    district: 'Rajabasa',
    timestamp: '2026-12-07T06:50:19',
    status: 'Belum Ditangani',
    severity: 'Tinggi',
    dimensions: '280 × 150 cm',
  },
  {
    id: 'DET-2026-010',
    type: 'pothole',
    confidence: 0.89,
    lat: -5.4046,
    lng: 105.2798,
    roadName: 'Jl. Urip Sumoharjo (Halte Way Halim)',
    district: 'Way Halim',
    timestamp: '2026-12-06T18:05:37',
    status: 'Dalam Perbaikan',
    severity: 'Tinggi',
    dimensions: '61 × 47 cm',
  },
  {
    id: 'DET-2026-011',
    type: 'water_puddle',
    confidence: 0.68,
    lat: -5.4119,
    lng: 105.2417,
    roadName: 'Jl. Imam Bonjol (Kemiling Bawah)',
    district: 'Tanjung Karang Barat',
    timestamp: '2026-12-05T13:27:51',
    status: 'Selesai',
    severity: 'Rendah',
    dimensions: '140 × 85 cm',
  },
  {
    id: 'DET-2026-012',
    type: 'pothole',
    confidence: 0.82,
    lat: -5.3858,
    lng: 105.2724,
    roadName: 'Jl. Sultan Agung (Jalur Dua Way Halim)',
    district: 'Way Halim',
    timestamp: '2026-12-04T10:14:23',
    status: 'Belum Ditangani',
    severity: 'Sedang',
    dimensions: '52 × 41 cm',
  },
  {
    id: 'DET-2026-013',
    type: 'water_puddle',
    confidence: 0.76,
    lat: -5.4315,
    lng: 105.2692,
    roadName: 'Jl. Laksamana Malahayati (Pelabuhan Panjang)',
    district: 'Teluk Betung Selatan',
    timestamp: '2026-12-03T15:48:02',
    status: 'Belum Ditangani',
    severity: 'Sedang',
    dimensions: '215 × 125 cm',
  },
  {
    id: 'DET-2026-014',
    type: 'pothole',
    confidence: 0.65,
    lat: -5.3916,
    lng: 105.2945,
    roadName: 'Jl. Ryacudu (Arah Korpri)',
    district: 'Sukarame',
    timestamp: '2026-12-02T08:03:55',
    status: 'Selesai',
    severity: 'Rendah',
    dimensions: '38 × 30 cm',
  },
];

export const INITIAL_MOCK_DETECTIONS = rawDetections.map((item, idx) => ({
  ...item,
  frameCapture: generateFrameCaptureUrl({
    type: item.type,
    confidence: item.confidence,
    roadName: item.roadName,
    timestamp: item.timestamp,
    seed: idx + 1,
  }),
}));
