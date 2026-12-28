let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = "triangle",
  gainPeak = 0.25
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + startOffset + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

/**
 * Web Audio API 기반 MC 효과음 보드 (1~6 단축키)
 * 1: 딩동댕, 2: 땡, 3: 드럼롤, 4: 박수/환호, 5: 부저, 6: 팡파레
 */
export function playSoundEffect(key: string, muted = false) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  switch (key) {
    case "1": // 딩동댕
      playTone(ctx, 523.25, 0, 0.2, "triangle", 0.25);
      playTone(ctx, 659.25, 0.14, 0.2, "triangle", 0.25);
      playTone(ctx, 783.99, 0.28, 0.45, "triangle", 0.28);
      break;
    case "2": // 땡
      playTone(ctx, 185, 0, 0.35, "sawtooth", 0.2);
      playTone(ctx, 145, 0.12, 0.45, "sawtooth", 0.2);
      break;
    case "3": // 드럼롤
      for (let i = 0; i < 12; i++) {
        playTone(ctx, 110 + (i % 2) * 20, i * 0.06, 0.05, "square", 0.14);
      }
      playTone(ctx, 440, 0.78, 0.35, "triangle", 0.24);
      break;
    case "4": // 박수/환호 느낌 아르페지오
      playTone(ctx, 440, 0, 0.15, "sine", 0.2);
      playTone(ctx, 554.37, 0.08, 0.15, "sine", 0.2);
      playTone(ctx, 659.25, 0.16, 0.25, "sine", 0.22);
      break;
    case "5": // 부저
      playTone(ctx, 980, 0, 0.22, "square", 0.18);
      break;
    case "6": // 팡파레
      playTone(ctx, 523.25, 0, 0.14, "triangle", 0.25);
      playTone(ctx, 659.25, 0.12, 0.14, "triangle", 0.25);
      playTone(ctx, 783.99, 0.24, 0.14, "triangle", 0.25);
      playTone(ctx, 1046.5, 0.36, 0.55, "triangle", 0.3);
      break;
    default:
      playTone(ctx, 660, 0, 0.15, "sine", 0.18);
  }
}
