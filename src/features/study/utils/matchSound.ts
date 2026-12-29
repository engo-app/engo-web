const MATCH_SOUND_KEY = 'engo:match-sound';

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx();
  }

  if (sharedAudioContext.state === 'suspended') {
    void sharedAudioContext.resume().catch(() => {
      // Trình duyệt chưa cho phép phát âm thanh
    });
  }

  return sharedAudioContext;
}

function playTone(
  frequency: number,
  durationSec: number,
  type: OscillatorType,
  volume: number,
  startOffsetSec = 0,
  endFrequency?: number,
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffsetSec;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (endFrequency !== undefined) {
      oscillator.frequency.exponentialRampToValueAtTime(
        endFrequency,
        now + durationSec,
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(now);
    oscillator.stop(now + durationSec + 0.01);
  } catch {
    // Bỏ qua nếu Web Audio API không khả dụng
  }
}

export function playMatchSuccess(combo = 1): void {
  // Tăng nhẹ cao độ theo chuỗi combo liên tiếp (tối đa +6 nấc)
  const step = Math.min(Math.max(0, combo - 1), 6);
  const baseFreq = 523.25 * Math.pow(1.06, step); // C5 tăng dần
  playTone(baseFreq, 0.14, 'triangle', 0.12, 0);
  playTone(baseFreq * 1.25, 0.18, 'sine', 0.1, 0.06);
}

export function playMatchWrong(): void {
  playTone(190, 0.14, 'triangle', 0.12, 0, 130);
}

export function playMatchComplete(): void {
  playTone(523.25, 0.15, 'triangle', 0.12, 0); // C5
  playTone(659.25, 0.15, 'triangle', 0.12, 0.09); // E5
  playTone(783.99, 0.24, 'triangle', 0.13, 0.18); // G5
  playTone(1046.5, 0.32, 'sine', 0.12, 0.28); // C6
}

export function loadMatchSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(MATCH_SOUND_KEY);
    return raw !== '0';
  } catch {
    return true;
  }
}

export function saveMatchSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MATCH_SOUND_KEY, enabled ? '1' : '0');
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
}
