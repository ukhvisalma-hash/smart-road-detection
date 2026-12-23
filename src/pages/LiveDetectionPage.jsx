import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Camera,
  Image as ImageIcon,
  Video,
  Play,
  Pause,
  RotateCcw,
  Upload,
  BookmarkPlus,
  Sparkles,
} from 'lucide-react';
import DriverAlertBanner from '../components/DriverAlertBanner';
import LiveMetricsPanel, { LiveKpiRow } from '../components/LiveMetricsPanel';
import { playDangerBeep, unlockAudioContext } from '../utils/audioAlert';
import { generateFrameCaptureUrl } from '../data/mockDetections';

const CANVAS_W = 960;
const CANVAS_H = 540;

const DASHCAM_ROADS = [
  {
    name: 'Jl. Radin Intan',
    district: 'Tanjung Karang Pusat',
    lat: -5.3971,
    lng: 105.2668,
  },
  {
    name: 'Jl. Zainal Abidin Pagar Alam',
    district: 'Kedaton',
    lat: -5.3812,
    lng: 105.2589,
  },
  {
    name: 'Jl. Teuku Umar',
    district: 'Kedaton',
    lat: -5.3745,
    lng: 105.2498,
  },
  {
    name: 'Jl. Soekarno-Hatta Bypass',
    district: 'Way Halim',
    lat: -5.3894,
    lng: 105.2842,
  },
];

function createInitialSimHazards() {
  return [
    {
      uid: 'sim-1',
      type: 'pothole',
      laneOffset: -0.14,
      z: 0.42,
      speed: 0.24,
      confidence: 0.89,
      baseW: 118,
      baseH: 62,
    },
    {
      uid: 'sim-2',
      type: 'water_puddle',
      laneOffset: 0.2,
      z: 0.14,
      speed: 0.24,
      confidence: 0.82,
      baseW: 175,
      baseH: 56,
    },
    {
      uid: 'sim-3',
      type: 'pothole',
      laneOffset: 0.04,
      z: 0.78,
      speed: 0.24,
      confidence: 0.64,
      baseW: 94,
      baseH: 50,
    },
  ];
}

function getDangerZoneBounds(w, h) {
  return {
    topY: h * 0.6,
    bottomY: h * 0.96,
    topLeftX: w * 0.31,
    topRightX: w * 0.69,
    bottomLeftX: w * 0.15,
    bottomRightX: w * 0.85,
  };
}

function isBoxInDangerZone(box, w, h) {
  const roi = getDangerZoneBounds(w, h);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h * 0.75;
  if (cy < roi.topY || cy > roi.bottomY) return false;

  const progress = (cy - roi.topY) / (roi.bottomY - roi.topY);
  const leftBound = roi.topLeftX + (roi.bottomLeftX - roi.topLeftX) * progress;
  const rightBound =
    roi.topRightX + (roi.bottomRightX - roi.topRightX) * progress;

  return cx >= leftBound && cx <= rightBound;
}

function drawDangerZoneOverlay(ctx, w, h, hasAlert, alertType) {
  const roi = getDangerZoneBounds(w, h);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(roi.topLeftX, roi.topY);
  ctx.lineTo(roi.topRightX, roi.topY);
  ctx.lineTo(roi.bottomRightX, roi.bottomY);
  ctx.lineTo(roi.bottomLeftX, roi.bottomY);
  ctx.closePath();

  const alertColor =
    alertType === 'water_puddle'
      ? 'rgba(14, 165, 233, 0.75)'
      : 'rgba(244, 63, 94, 0.75)';
  const alertFill =
    alertType === 'water_puddle'
      ? 'rgba(14, 165, 233, 0.08)'
      : 'rgba(244, 63, 94, 0.08)';

  ctx.fillStyle = hasAlert ? alertFill : 'rgba(255, 255, 255, 0.03)';
  ctx.fill();

  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = hasAlert ? alertColor : 'rgba(255, 255, 255, 0.28)';
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.fillStyle = hasAlert ? alertColor : 'rgba(203, 213, 225, 0.78)';
  ctx.font = '500 10px "JetBrains Mono", monospace';
  ctx.fillText(
    hasAlert ? 'DANGER ZONE ROI · ALERT' : 'DANGER ZONE ROI (0–18m)',
    roi.topLeftX + 8,
    roi.topY - 7
  );
  ctx.restore();
}

function drawBoundingBoxes(ctx, boxes, w, h) {
  boxes.forEach((box) => {
    const isPothole = box.type === 'pothole';
    const color = isPothole ? '#F43F5E' : '#0EA5E9';
    const fill = isPothole
      ? 'rgba(244, 63, 94, 0.10)'
      : 'rgba(14, 165, 233, 0.10)';
    const label = `${isPothole ? 'Pothole' : 'Water Puddle'} ${box.confidence.toFixed(2)}`;
    const inRoi = isBoxInDangerZone(box, w, h);

    ctx.save();
    ctx.fillStyle = fill;
    ctx.fillRect(box.x, box.y, box.w, box.h);

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = color;
    ctx.strokeRect(box.x, box.y, box.w, box.h);

    ctx.font = '500 11px "JetBrains Mono", monospace';
    const textW = ctx.measureText(label).width;
    const pillW = textW + 10;
    const pillH = 18;
    const pillY = Math.max(4, box.y - pillH);

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(box.x, pillY, pillW, pillH, [3, 3, 0, 0]);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, box.x + 5, pillY + 12.5);

    if (inRoi && box.distanceMeters) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(box.x + pillW + 4, pillY, 32, pillH);
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillText(`${box.distanceMeters}m`, box.x + pillW + 8, pillY + 12.5);
    }
    ctx.restore();
  });
}

function generateImageMockDetections() {
  return [
    {
      uid: `img-${Date.now()}-1`,
      type: 'pothole',
      x: 340,
      y: 330,
      w: 165,
      h: 88,
      confidence: 0.91,
      distanceMeters: 11,
    },
    {
      uid: `img-${Date.now()}-2`,
      type: 'water_puddle',
      x: 540,
      y: 350,
      w: 210,
      h: 72,
      confidence: 0.83,
      distanceMeters: 13,
    },
    {
      uid: `img-${Date.now()}-3`,
      type: 'pothole',
      x: 210,
      y: 270,
      w: 105,
      h: 58,
      confidence: 0.67,
      distanceMeters: 19,
    },
  ];
}

export default function LiveDetectionPage({
  audioEnabled,
  onFpsUpdate,
  onGpsUpdate,
  onSaveToGis,
}) {
  const [sourceMode, setSourceMode] = useState('dashcam');
  const [threshold, setThreshold] = useState(0.6);
  const [showRoi, setShowRoi] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [simSpeed, setSimSpeed] = useState(1);

  const [currentFps, setCurrentFps] = useState(32);
  const [latencyMs, setLatencyMs] = useState(31.2);
  const [potholeSessionCount, setPotholeSessionCount] = useState(4);
  const [puddleSessionCount, setPuddleSessionCount] = useState(3);
  const [activeHazard, setActiveHazard] = useState(null);
  const [feedItems, setFeedItems] = useState(() => [
    {
      feedKey: 'init-1',
      type: 'pothole',
      confidence: 0.91,
      lat: -5.3971,
      lng: 105.2668,
      timestamp: new Date(Date.now() - 18000).toISOString(),
      inDangerZone: true,
    },
    {
      feedKey: 'init-2',
      type: 'water_puddle',
      confidence: 0.84,
      lat: -5.3964,
      lng: 105.2672,
      timestamp: new Date(Date.now() - 42000).toISOString(),
      inDangerZone: false,
    },
  ]);

  const [uploadedImageUrl, setUploadedImageUrl] = useState(null);
  const [imageDetections, setImageDetections] = useState(() =>
    generateImageMockDetections()
  );
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState(null);
  const [savedNotice, setSavedNotice] = useState('');

  const dashcamCanvasRef = useRef(null);
  const imageCanvasRef = useRef(null);
  const videoRef = useRef(null);
  const videoCanvasRef = useRef(null);

  const simHazardsRef = useRef(createInitialSimHazards());
  const roadOffsetRef = useRef(0);
  const roadIndexRef = useRef(0);
  const lastBeepRef = useRef(0);
  const loggedCooldownRef = useRef({});
  const thresholdRef = useRef(threshold);
  const showRoiRef = useRef(showRoi);
  const audioRef = useRef(audioEnabled);
  const isPlayingRef = useRef(isPlaying);
  const simSpeedRef = useRef(simSpeed);
  const lastHazardKeyRef = useRef('');

  useEffect(() => {
    thresholdRef.current = threshold;
  }, [threshold]);

  useEffect(() => {
    showRoiRef.current = showRoi;
  }, [showRoi]);

  useEffect(() => {
    audioRef.current = audioEnabled;
  }, [audioEnabled]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    simSpeedRef.current = simSpeed;
  }, [simSpeed]);

  const triggerHazardSideEffects = useCallback(
    (hazardList) => {
      const dangerList = hazardList.filter((h) =>
        isBoxInDangerZone(h, CANVAS_W, CANVAS_H)
      );

      if (dangerList.length > 0) {
        const primary =
          dangerList.find((h) => h.type === 'pothole') || dangerList[0];
        const hazardKey = `${primary.uid}-${primary.type}-${primary.distanceMeters}`;
        if (lastHazardKeyRef.current !== hazardKey) {
          lastHazardKeyRef.current = hazardKey;
          setActiveHazard(primary);
        }

        const now = Date.now();
        if (audioRef.current && now - lastBeepRef.current > 1800) {
          lastBeepRef.current = now;
          playDangerBeep(primary.type);
        }

        const lastLog = loggedCooldownRef.current[primary.uid] || 0;
        if (now - lastLog > 3000) {
          loggedCooldownRef.current[primary.uid] = now;
          const road =
            DASHCAM_ROADS[roadIndexRef.current % DASHCAM_ROADS.length];
          const jitterLat = road.lat + (Math.random() - 0.5) * 0.0018;
          const jitterLng = road.lng + (Math.random() - 0.5) * 0.0018;

          onGpsUpdate({ lat: jitterLat, lng: jitterLng });

          if (primary.type === 'pothole') {
            setPotholeSessionCount((c) => c + 1);
          } else {
            setPuddleSessionCount((c) => c + 1);
          }

          setFeedItems((prev) => [
            {
              feedKey: `${primary.uid}-${now}`,
              type: primary.type,
              confidence: primary.confidence,
              lat: jitterLat,
              lng: jitterLng,
              timestamp: new Date(now).toISOString(),
              inDangerZone: true,
            },
            ...prev.slice(0, 19),
          ]);
        }
      } else if (lastHazardKeyRef.current !== '') {
        lastHazardKeyRef.current = '';
        setActiveHazard(null);
      }
    },
    [onGpsUpdate]
  );

  // Dashcam Canvas Simulation Loop
  useEffect(() => {
    if (sourceMode !== 'dashcam') return;

    let animId;
    let lastTime = performance.now();
    let telemetryTimer = 0;

    const renderFrame = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const canvas = dashcamCanvasRef.current;
      if (!canvas) {
        animId = requestAnimationFrame(renderFrame);
        return;
      }
      const ctx = canvas.getContext('2d');

      if (isPlayingRef.current) {
        roadOffsetRef.current =
          (roadOffsetRef.current + dt * 1.35 * simSpeedRef.current) % 1;

        telemetryTimer += dt;
        if (telemetryTimer > 0.75) {
          telemetryTimer = 0;
          const nextFps = Math.floor(30 + Math.random() * 5);
          const nextLat = Number(
            (1000 / nextFps - 0.8 + Math.random() * 1.4).toFixed(1)
          );
          setCurrentFps(nextFps);
          setLatencyMs(nextLat);
          onFpsUpdate(nextFps);
        }
      }

      // 1. Sky & Horizon
      const skyGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H * 0.36);
      skyGrad.addColorStop(0, '#0F172A');
      skyGrad.addColorStop(1, '#1E293B');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H * 0.36);

      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, CANVAS_H * 0.28, CANVAS_W, CANVAS_H * 0.08);
      const buildings = [
        [45, 118, 36, 76],
        [95, 134, 48, 60],
        [160, 146, 30, 48],
        [720, 128, 44, 66],
        [780, 114, 52, 80],
        [850, 138, 60, 56],
      ];
      ctx.fillStyle = '#1E293B';
      buildings.forEach(([bx, by, bw, bh]) => ctx.fillRect(bx, by, bw, bh));

      // 2. Asphalt Road Perspective
      ctx.fillStyle = '#0B1120';
      ctx.fillRect(0, CANVAS_H * 0.36, CANVAS_W, CANVAS_H * 0.64);

      const horizonY = CANVAS_H * 0.36;
      const roadTopHalf = 95;
      const roadBottomHalf = 460;
      const centerX = CANVAS_W / 2;

      const roadGrad = ctx.createLinearGradient(0, horizonY, 0, CANVAS_H);
      roadGrad.addColorStop(0, '#334155');
      roadGrad.addColorStop(0.5, '#1E293B');
      roadGrad.addColorStop(1, '#0F172A');

      ctx.beginPath();
      ctx.moveTo(centerX - roadTopHalf, horizonY);
      ctx.lineTo(centerX + roadTopHalf, horizonY);
      ctx.lineTo(centerX + roadBottomHalf, CANVAS_H);
      ctx.lineTo(centerX - roadBottomHalf, CANVAS_H);
      ctx.closePath();
      ctx.fillStyle = roadGrad;
      ctx.fill();

      ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(centerX - roadTopHalf, horizonY);
      ctx.lineTo(centerX - roadBottomHalf, CANVAS_H);
      ctx.moveTo(centerX + roadTopHalf, horizonY);
      ctx.lineTo(centerX + roadBottomHalf, CANVAS_H);
      ctx.stroke();

      const segments = 9;
      for (let i = 0; i < segments; i++) {
        const t1 = ((i + roadOffsetRef.current) / segments) % 1;
        const t2 = Math.min(t1 + 0.055, 1);
        const p1 = t1 * t1;
        const p2 = t2 * t2;

        const y1 = horizonY + (CANVAS_H - horizonY) * p1;
        const y2 = horizonY + (CANVAS_H - horizonY) * p2;

        ctx.strokeStyle = `rgba(226, 232, 240, ${0.18 + p1 * 0.45})`;
        ctx.lineWidth = 1.5 + p1 * 3.5;
        ctx.beginPath();
        ctx.moveTo(centerX, y1);
        ctx.lineTo(centerX, y2);
        ctx.stroke();

        if (i % 2 === 0) {
          const lx =
            centerX -
            (roadTopHalf + (roadBottomHalf - roadTopHalf) * p1) -
            18 * p1;
          const rx =
            centerX +
            (roadTopHalf + (roadBottomHalf - roadTopHalf) * p1) +
            18 * p1;
          const postH = 16 + p1 * 95;
          ctx.strokeStyle = `rgba(100, 116, 139, ${0.28 + p1 * 0.4})`;
          ctx.lineWidth = 1.2 + p1 * 1.5;
          ctx.beginPath();
          ctx.moveTo(lx, y1);
          ctx.lineTo(lx, y1 - postH);
          ctx.moveTo(rx, y1);
          ctx.lineTo(rx, y1 - postH);
          ctx.stroke();

          ctx.fillStyle = `rgba(248, 250, 252, ${0.18 + p1 * 0.35})`;
          ctx.beginPath();
          ctx.arc(lx + 4 * p1, y1 - postH, 1.5 + p1 * 2.5, 0, Math.PI * 2);
          ctx.arc(rx - 4 * p1, y1 - postH, 1.5 + p1 * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Project Hazards
      const projectedBoxes = [];
      simHazardsRef.current.forEach((hazard) => {
        if (isPlayingRef.current) {
          hazard.z += dt * hazard.speed * simSpeedRef.current;
          if (hazard.z > 1.18) {
            hazard.z = 0.04;
            const laneChoices = [-0.24, -0.1, 0.06, 0.22];
            hazard.laneOffset =
              laneChoices[Math.floor(Math.random() * laneChoices.length)];
            hazard.type = Math.random() > 0.45 ? 'pothole' : 'water_puddle';
            const confPool = [0.63, 0.72, 0.81, 0.88, 0.94];
            hazard.confidence =
              confPool[Math.floor(Math.random() * confPool.length)];
            hazard.baseW = hazard.type === 'pothole' ? 115 : 170;
            hazard.baseH = hazard.type === 'pothole' ? 62 : 54;
            roadIndexRef.current += 1;
          }
        }

        const p = hazard.z * hazard.z;
        const scale = 0.22 + p * 1.15;
        const objY = horizonY + (CANVAS_H - horizonY) * (0.08 + p * 0.88);
        const halfRoadAtY =
          roadTopHalf +
          (roadBottomHalf - roadTopHalf) *
            ((objY - horizonY) / (CANVAS_H - horizonY));
        const objCx = centerX + hazard.laneOffset * halfRoadAtY * 1.65;

        const w = hazard.baseW * scale;
        const h = hazard.baseH * scale;
        const x = objCx - w / 2;
        const y = objY - h / 2;

        ctx.save();
        if (hazard.type === 'pothole') {
          ctx.fillStyle = '#020617';
          ctx.beginPath();
          ctx.ellipse(objCx, objY, w * 0.45, h * 0.4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = Math.max(1, 2 * scale);
          ctx.stroke();

          ctx.fillStyle = '#000000';
          ctx.beginPath();
          ctx.ellipse(
            objCx - w * 0.06,
            objY + h * 0.05,
            w * 0.28,
            h * 0.22,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        } else {
          const puddleGrad = ctx.createRadialGradient(
            objCx,
            objY,
            w * 0.08,
            objCx,
            objY,
            w * 0.48
          );
          puddleGrad.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
          puddleGrad.addColorStop(0.7, 'rgba(14, 165, 233, 0.38)');
          puddleGrad.addColorStop(1, 'rgba(12, 74, 110, 0.14)');

          ctx.fillStyle = puddleGrad;
          ctx.beginPath();
          ctx.ellipse(objCx, objY, w * 0.48, h * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.lineWidth = Math.max(1, 1.2 * scale);
          ctx.stroke();
        }
        ctx.restore();

        if (hazard.confidence >= thresholdRef.current && hazard.z > 0.15) {
          const distanceMeters = Math.max(
            4,
            Math.round((1.15 - hazard.z) * 26)
          );
          projectedBoxes.push({
            uid: hazard.uid,
            type: hazard.type,
            x,
            y,
            w,
            h,
            confidence: hazard.confidence,
            distanceMeters,
          });
        }
      });

      const dangerBoxes = projectedBoxes.filter((b) =>
        isBoxInDangerZone(b, CANVAS_W, CANVAS_H)
      );
      const hasDanger = dangerBoxes.length > 0;
      const primaryDanger =
        dangerBoxes.find((b) => b.type === 'pothole') || dangerBoxes[0];

      if (showRoiRef.current) {
        drawDangerZoneOverlay(
          ctx,
          CANVAS_W,
          CANVAS_H,
          hasDanger,
          primaryDanger?.type
        );
      }

      drawBoundingBoxes(ctx, projectedBoxes, CANVAS_W, CANVAS_H);

      const currentRoad =
        DASHCAM_ROADS[roadIndexRef.current % DASHCAM_ROADS.length];
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.beginPath();
      ctx.roundRect(14, CANVAS_H - 36, 310, 24, 6);
      ctx.fill();
      ctx.fillStyle = isPlayingRef.current ? '#10B981' : '#F59E0B';
      ctx.beginPath();
      ctx.arc(26, CANVAS_H - 24, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText(`CAM-01 · ${currentRoad.name}`, 36, CANVAS_H - 20);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.beginPath();
      ctx.roundRect(CANVAS_W - 180, CANVAS_H - 36, 166, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText(
        `THR ${thresholdRef.current.toFixed(2)} · OBJ ${projectedBoxes.length}`,
        CANVAS_W - 168,
        CANVAS_H - 20
      );

      triggerHazardSideEffects(projectedBoxes);
      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [sourceMode, onFpsUpdate, triggerHazardSideEffects]);

  // Image Mode Canvas Render
  useEffect(() => {
    if (sourceMode !== 'image') return;
    const canvas = imageCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const drawStaticScene = (imgElement) => {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      if (imgElement) {
        const scale = Math.max(
          CANVAS_W / imgElement.width,
          CANVAS_H / imgElement.height
        );
        const dw = imgElement.width * scale;
        const dh = imgElement.height * scale;
        const dx = (CANVAS_W - dw) / 2;
        const dy = (CANVAS_H - dh) / 2;
        ctx.drawImage(imgElement, dx, dy, dw, dh);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
        grad.addColorStop(0, '#0F172A');
        grad.addColorStop(0.35, '#1E293B');
        grad.addColorStop(1, '#0F172A');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        ctx.beginPath();
        ctx.moveTo(350, 180);
        ctx.lineTo(610, 180);
        ctx.lineTo(960, 540);
        ctx.lineTo(0, 540);
        ctx.closePath();
        ctx.fillStyle = '#1E293B';
        ctx.fill();

        ctx.fillStyle = '#020617';
        ctx.beginPath();
        ctx.ellipse(422, 374, 72, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = 'rgba(14, 165, 233, 0.38)';
        ctx.beginPath();
        ctx.ellipse(645, 386, 95, 28, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#020617';
        ctx.beginPath();
        ctx.ellipse(262, 299, 44, 21, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const filtered = imageDetections.filter(
        (d) => d.confidence >= threshold
      );
      const dangerBoxes = filtered.filter((b) =>
        isBoxInDangerZone(b, CANVAS_W, CANVAS_H)
      );
      const hasDanger = dangerBoxes.length > 0;
      const primaryDanger =
        dangerBoxes.find((b) => b.type === 'pothole') || dangerBoxes[0];

      if (showRoi) {
        drawDangerZoneOverlay(
          ctx,
          CANVAS_W,
          CANVAS_H,
          hasDanger,
          primaryDanger?.type
        );
      }
      drawBoundingBoxes(ctx, filtered, CANVAS_W, CANVAS_H);

      triggerHazardSideEffects(filtered);
    };

    if (uploadedImageUrl) {
      const img = new Image();
      img.onload = () => drawStaticScene(img);
      img.src = uploadedImageUrl;
    } else {
      drawStaticScene(null);
    }
  }, [
    sourceMode,
    uploadedImageUrl,
    imageDetections,
    threshold,
    showRoi,
    triggerHazardSideEffects,
  ]);

  // Video Mode Overlay Loop
  useEffect(() => {
    if (sourceMode !== 'video') return;
    let animId;

    const renderVideoOverlay = (now) => {
      const canvas = videoCanvasRef.current;
      const video = videoRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

        const t = video ? video.currentTime : now / 1000;
        const simulatedTrack = [
          {
            uid: 'vid-1',
            type: 'pothole',
            x: 320 + Math.sin(t * 1.1) * 55,
            y: 315 + Math.cos(t * 0.9) * 35,
            w: 148,
            h: 76,
            confidence: 0.9,
            distanceMeters: 10,
          },
          {
            uid: 'vid-2',
            type: 'water_puddle',
            x: 520 + Math.cos(t * 0.8) * 65,
            y: 345 + Math.sin(t * 0.7) * 28,
            w: 195,
            h: 64,
            confidence: 0.78,
            distanceMeters: 14,
          },
        ].filter((d) => d.confidence >= thresholdRef.current);

        const dangerBoxes = simulatedTrack.filter((b) =>
          isBoxInDangerZone(b, CANVAS_W, CANVAS_H)
        );
        const hasDanger = dangerBoxes.length > 0;
        const primaryDanger =
          dangerBoxes.find((b) => b.type === 'pothole') || dangerBoxes[0];

        if (showRoiRef.current) {
          drawDangerZoneOverlay(
            ctx,
            CANVAS_W,
            CANVAS_H,
            hasDanger,
            primaryDanger?.type
          );
        }
        if (uploadedVideoUrl) {
          drawBoundingBoxes(ctx, simulatedTrack, CANVAS_W, CANVAS_H);
          triggerHazardSideEffects(simulatedTrack);
        } else if (lastHazardKeyRef.current !== '') {
          lastHazardKeyRef.current = '';
          setActiveHazard(null);
        }
      }
      animId = requestAnimationFrame(renderVideoOverlay);
    };

    animId = requestAnimationFrame(renderVideoOverlay);
    return () => cancelAnimationFrame(animId);
  }, [sourceMode, uploadedVideoUrl, triggerHazardSideEffects]);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    unlockAudioContext();
    const url = URL.createObjectURL(file);
    setUploadedImageUrl(url);
    setImageDetections(generateImageMockDetections());
  };

  const handleVideoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    unlockAudioContext();
    const url = URL.createObjectURL(file);
    setUploadedVideoUrl(url);
  };

  const handleRescanImage = () => {
    unlockAudioContext();
    const randomized = [
      {
        uid: `img-${Date.now()}-a`,
        type: 'pothole',
        x: 240 + Math.round(Math.random() * 260),
        y: 295 + Math.round(Math.random() * 90),
        w: 135 + Math.round(Math.random() * 45),
        h: 70 + Math.round(Math.random() * 25),
        confidence: Number((0.76 + Math.random() * 0.19).toFixed(2)),
        distanceMeters: 9 + Math.round(Math.random() * 6),
      },
      {
        uid: `img-${Date.now()}-b`,
        type: 'water_puddle',
        x: 380 + Math.round(Math.random() * 240),
        y: 315 + Math.round(Math.random() * 80),
        w: 170 + Math.round(Math.random() * 55),
        h: 55 + Math.round(Math.random() * 20),
        confidence: Number((0.62 + Math.random() * 0.28).toFixed(2)),
        distanceMeters: 12 + Math.round(Math.random() * 6),
      },
    ];
    setImageDetections(randomized);
  };

  const handleSaveCurrentToGis = () => {
    const road = DASHCAM_ROADS[roadIndexRef.current % DASHCAM_ROADS.length];
    const target = activeHazard || {
      type: 'pothole',
      confidence: 0.89,
    };
    const timestamp = new Date().toISOString();
    const lat = Number((road.lat + (Math.random() - 0.5) * 0.002).toFixed(4));
    const lng = Number((road.lng + (Math.random() - 0.5) * 0.002).toFixed(4));

    onSaveToGis({
      id: `DET-2026-${String(Math.floor(100 + Math.random() * 899))}`,
      type: target.type,
      confidence: target.confidence,
      lat,
      lng,
      roadName: `${road.name} (Capture Live)`,
      district: road.district,
      timestamp,
      status: 'Belum Ditangani',
      severity: target.confidence >= 0.85 ? 'Tinggi' : 'Sedang',
      dimensions: target.type === 'pothole' ? '64 × 46 cm' : '210 × 120 cm',
      frameCapture: generateFrameCaptureUrl({
        type: target.type,
        confidence: target.confidence,
        roadName: road.name,
        timestamp,
        seed: Math.floor(Math.random() * 50),
      }),
    });

    setSavedNotice('Titik deteksi berhasil disimpan ke Peta GIS & Laporan.');
    setTimeout(() => setSavedNotice(''), 3200);
  };

  return (
    <div className="space-y-6">
      {/* Top 4-Column Horizontal KPI Row */}
      <LiveKpiRow
        fps={sourceMode === 'dashcam' ? currentFps : 32}
        latencyMs={sourceMode === 'dashcam' ? latencyMs : 31.0}
        potholeCount={potholeSessionCount}
        puddleCount={puddleSessionCount}
      />

      {savedNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
          {savedNotice}
        </div>
      )}

      {/* Below: 12-Column Grid (8 cols Camera Viewport + 4 cols Feed & Threshold) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 8 Columns Left: Camera Viewport */}
        <div className="lg:col-span-8">
          <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700/70 dark:bg-slate-800/90">
            {/* Viewport Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3 dark:border-slate-700/70">
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-100/80 p-0.5 dark:border-slate-700 dark:bg-slate-900/60">
                <button
                  type="button"
                  onClick={() => {
                    unlockAudioContext();
                    setSourceMode('dashcam');
                  }}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    sourceMode === 'dashcam'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <Camera className="h-3.5 w-3.5" />
                  Simulasi Live Dashcam
                </button>

                <button
                  type="button"
                  onClick={() => {
                    unlockAudioContext();
                    setSourceMode('image');
                  }}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    sourceMode === 'image'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Upload Gambar
                </button>

                <button
                  type="button"
                  onClick={() => {
                    unlockAudioContext();
                    setSourceMode('video');
                  }}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    sourceMode === 'video'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <Video className="h-3.5 w-3.5" />
                  Upload Video
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {sourceMode === 'dashcam' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        unlockAudioContext();
                        setIsPlaying((p) => !p);
                      }}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          Play
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        simHazardsRef.current = createInitialSimHazards();
                      }}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                    <select
                      value={simSpeed}
                      onChange={(e) => setSimSpeed(Number(e.target.value))}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-mono text-xs tabular-nums text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200"
                      aria-label="Kecepatan simulasi"
                    >
                      <option value={0.7}>0.7x</option>
                      <option value={1}>1.0x</option>
                      <option value={1.5}>1.5x</option>
                    </select>
                  </>
                )}

                {sourceMode === 'image' && (
                  <>
                    <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-700">
                      <Upload className="h-3.5 w-3.5" />
                      Pilih Gambar
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleRescanImage}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                      Re-Scan
                    </button>
                  </>
                )}

                {sourceMode === 'video' && (
                  <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-700">
                    <Upload className="h-3.5 w-3.5" />
                    Pilih File Video
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideoUpload}
                      className="hidden"
                    />
                  </label>
                )}

                <button
                  type="button"
                  onClick={handleSaveCurrentToGis}
                  className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Simpan ke GIS
                </button>
              </div>
            </div>

            {/* 16:9 Camera Viewport */}
            <div className="relative aspect-video w-full bg-slate-900">
              {/* Floating Alert Pill */}
              <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center px-4">
                <DriverAlertBanner
                  activeHazard={activeHazard}
                  audioEnabled={audioEnabled}
                />
              </div>

              {sourceMode === 'dashcam' && (
                <canvas
                  ref={dashcamCanvasRef}
                  width={CANVAS_W}
                  height={CANVAS_H}
                  className="h-full w-full object-contain"
                />
              )}

              {sourceMode === 'image' && (
                <canvas
                  ref={imageCanvasRef}
                  width={CANVAS_W}
                  height={CANVAS_H}
                  className="h-full w-full object-contain"
                />
              )}

              {sourceMode === 'video' && (
                <div className="relative h-full w-full">
                  {uploadedVideoUrl ? (
                    <>
                      <video
                        ref={videoRef}
                        src={uploadedVideoUrl}
                        controls
                        autoPlay
                        loop
                        className="h-full w-full object-contain"
                      />
                      <canvas
                        ref={videoCanvasRef}
                        width={CANVAS_W}
                        height={CANVAS_H}
                        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                      />
                    </>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                      <Video className="mb-3 h-8 w-8 text-slate-500" />
                      <h4 className="text-sm font-medium text-slate-200">
                        Belum Ada Video Dashcam Dipilih
                      </h4>
                      <p className="mt-1 max-w-sm text-xs text-slate-400">
                        Unggah rekaman video (.mp4 / .webm) untuk menjalankan
                        overlay deteksi YOLOv8s secara real-time.
                      </p>
                      <label className="mt-4 flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-medium text-slate-900 hover:bg-slate-100">
                        <Upload className="h-3.5 w-3.5" />
                        Unggah Video
                        <input
                          type="file"
                          accept="video/*"
                          onChange={handleVideoUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Clean Viewport Legend Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-500 dark:border-slate-700/70 dark:bg-slate-900/40 dark:text-slate-400">
              <span>Resolusi Frame: 960 × 540 (16:9)</span>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  Pothole
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sky-500" />
                  Water Puddle
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Columns Right: Threshold Settings & Live Feed */}
        <div className="lg:col-span-4">
          <LiveMetricsPanel
            threshold={threshold}
            onThresholdChange={setThreshold}
            showRoi={showRoi}
            onToggleRoi={() => setShowRoi((s) => !s)}
            feedItems={feedItems}
          />
        </div>
      </div>
    </div>
  );
}
