// Audio feedback (Web Audio API) & Bilingual Speech Synthesis (Web Speech API)
// Designed for Grade 2 learners: slow, clear English pronunciation & pleasant non-startling feedback chimes.
import { trackAnalyticsEvent } from './analytics';

let soundEnabled = true;

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  return new Ctx();
}

export function playFeedbackSound(type: 'correct' | 'wrong' | 'click' | 'celebrate'): void {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (type === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
      return;
    }

    if (type === 'correct') {
      const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5 cheerful major triad
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        gain.gain.setValueAtTime(0.14, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.25);
      });
      return;
    }

    if (type === 'wrong') {
      const notes = [330, 277.18]; // gentle encouraging boop
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.11, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.2);
      });
      return;
    }

    if (type === 'celebrate') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);
        gain.gain.setValueAtTime(0.15, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.35);
      });
    }
  } catch {
    // AudioContext blocked or unsupported; silently ignore
  }
}

export function speakText(
  text: string,
  lang: 'en-US' | 'vi-VN' = 'en-US',
  onEnd?: () => void,
  customRate?: number
): void {
  if (!soundEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    // Slow, child-friendly pace for Grade 2 learners
    utterance.rate = typeof customRate === 'number' ? customRate : lang === 'en-US' ? 0.8 : 0.9;
    utterance.pitch = 1.05;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const prefix = lang === 'en-US' ? 'en' : 'vi';
      const preferred =
        voices.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase())) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
      if (preferred) {
        utterance.voice = preferred;
      }
    }

    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }

    window.speechSynthesis.speak(utterance);
    trackAnalyticsEvent({
      eventName: 'audio_play',
      section: lang === 'en-US' ? 'english' : 'vietnamese',
      subject: lang === 'en-US' ? 'english' : 'vietnamese',
      targetId: lang,
      targetLabel: text.slice(0, 80),
      durationSec: 6,
    });
    if (lang === 'en-US' && text.length <= 42) {
      trackAnalyticsEvent({
        eventName: 'vocabulary_listen',
        section: 'english',
        subject: 'english',
        targetId: text.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50),
        targetLabel: text.slice(0, 80),
        durationSec: 5,
      });
    }
  } catch {
    onEnd?.();
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
