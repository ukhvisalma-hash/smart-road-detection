let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function unlockAudioContext() {
  try {
    getAudioContext();
  } catch {
    // Ignore browser audio context restrictions
  }
}

/**
 * Plays a short Web Audio API warning beep for Danger Zone ROI detections.
 * @param {'pothole' | 'water_puddle'} type
 */
export function playDangerBeep(type = 'pothole') {
  try {
    const ctx = getAudioContext();
    if (!ctx || ctx.state === 'suspended') return;

    const now = ctx.currentTime;
    const isPothole = type === 'pothole';
    const frequencies = isPothole ? [880, 1046.5] : [620, 520];

    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.12;
      const duration = 0.09;

      osc.type = isPothole ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.01);
    });
  } catch {
    // Fail silently if audio hardware is unavailable
  }
}
