let soundMuted = false;

export function isSoundMuted(): boolean {
  return soundMuted;
}

export function setSoundMuted(muted: boolean): void {
  soundMuted = muted;
}

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', delay = 0, gainVal = 0.08) {
  if (soundMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(gainVal, ctx.currentTime + delay + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration + 0.02);
  } catch {
    // Ignore audio autoplay constraints silently
  }
}

export function playSuccessSound(): void {
  playTone(523.25, 0.14, 'triangle', 0, 0.09);
  playTone(659.25, 0.18, 'triangle', 0.1, 0.09);
  playTone(783.99, 0.24, 'triangle', 0.2, 0.08);
}

export function playErrorSound(): void {
  playTone(320, 0.16, 'sine', 0, 0.07);
  playTone(260, 0.22, 'sine', 0.12, 0.06);
}

export function playCelebrateSound(): void {
  playTone(523.25, 0.12, 'triangle', 0, 0.09);
  playTone(659.25, 0.12, 'triangle', 0.1, 0.09);
  playTone(783.99, 0.14, 'triangle', 0.2, 0.09);
  playTone(1046.5, 0.32, 'triangle', 0.32, 0.1);
}

export function playClickSound(): void {
  playTone(640, 0.05, 'sine', 0, 0.04);
}

export function speakText(
  text: string,
  lang: 'en-US' | 'vi-VN' = 'en-US',
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = lang === 'en-US' ? 0.86 : 0.92;
    utterance.pitch = 1.02;

    const voices = window.speechSynthesis.getVoices();
    const prefix = lang.slice(0, 2).toLowerCase();
    const preferred =
      voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (preferred) {
      utterance.voice = preferred;
    }
    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
