import { useCallback, useEffect, useRef, useState } from 'react';
import {
  SPEECH_SPEED_OPTIONS,
  type ChallengeLevel,
  type LearningMode,
  type RoboEmotionState,
  type RoboVoiceName,
  type SessionPhase,
  type SpeechSpeed,
  type StudentGrade,
  type TeacherMaterial,
  type TextbookSeries,
  type TranscriptEntry,
  type VoiceAccent,
} from '../types/tutor';

const TARGET_INPUT_SAMPLE_RATE = 16000;
const OUTPUT_SAMPLE_RATE = 24000;
const INPUT_BUFFER_SIZE = 1024; // ~64ms at 16kHz for low-latency live voice & responsive barge-in
const BARGE_IN_RMS_THRESHOLD = 0.045;

function getSpeedRate(speed: SpeechSpeed): number {
  return SPEECH_SPEED_OPTIONS.find((item) => item.id === speed)?.rate ?? 1.0;
}

function setPreservesPitch(audio: HTMLAudioElement, preserve: boolean) {
  const extended = audio as HTMLAudioElement & {
    preservesPitch?: boolean;
    mozPreservesPitch?: boolean;
    webkitPreservesPitch?: boolean;
  };
  if ('preservesPitch' in extended) extended.preservesPitch = preserve;
  if ('mozPreservesPitch' in extended) extended.mozPreservesPitch = preserve;
  if ('webkitPreservesPitch' in extended) extended.webkitPreservesPitch = preserve;
}

function formatTime(): string {
  const now = new Date();
  return now.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function downsampleBuffer(
  buffer: Float32Array,
  inputSampleRate: number,
  outputSampleRate: number
): Float32Array {
  if (inputSampleRate === outputSampleRate) {
    return buffer;
  }
  const ratio = inputSampleRate / outputSampleRate;
  const newLength = Math.max(1, Math.round(buffer.length / ratio));
  const result = new Float32Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(buffer.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      sum += buffer[j];
      count++;
    }
    result[i] = count > 0 ? sum / count : buffer[Math.min(start, buffer.length - 1)];
  }
  return result;
}

function float32ToPcm16Base64(float32: Float32Array): string {
  const pcm16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    pcm16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(pcm16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const byteLength = binary.length;
  const bytes = new Uint8Array(byteLength);
  for (let i = 0; i < byteLength; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const dataView = new DataView(bytes.buffer);
  const sampleCount = Math.floor(byteLength / 2);
  const float32 = new Float32Array(new ArrayBuffer(sampleCount * 4));
  for (let i = 0; i < sampleCount; i++) {
    float32[i] = dataView.getInt16(i * 2, true) / 32768;
  }
  return float32;
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function buildWavDataUrlFromPcmChunks(
  base64Chunks: string[],
  sampleRate = OUTPUT_SAMPLE_RATE
): string | null {
  if (base64Chunks.length === 0) return null;
  const buffers = base64Chunks.map(base64ToUint8Array);
  const totalDataBytes = buffers.reduce((sum, b) => sum + b.length, 0);
  if (totalDataBytes === 0) return null;

  const wavBuffer = new ArrayBuffer(44 + totalDataBytes);
  const view = new DataView(wavBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + totalDataBytes, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeString(36, 'data');
  view.setUint32(40, totalDataBytes, true);

  const outBytes = new Uint8Array(wavBuffer, 44);
  let offset = 0;
  for (const chunk of buffers) {
    outBytes.set(chunk, offset);
    offset += chunk.length;
  }

  const blob = new Blob([wavBuffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

function detectEmotionFromReply(text: string): 'celebrating' | 'happy' | 'encouraging' | null {
  const lower = text.toLowerCase();
  if (
    /huy hiệu|hoàn thành|chúc mừng|chiến thắng|xuất sắc quá|vượt qua thử thách|điểm thưởng/.test(
      lower
    )
  ) {
    return 'celebrating';
  }
  if (
    /chính xác|excellent|giỏi lắm|tuyệt vời|well done|amazing|đúng rồi|rất tốt|great job/.test(
      lower
    )
  ) {
    return 'happy';
  }
  if (
    /không sao|thử lại|every mistake|cố lên|try again|you can do it|gần đúng|đừng lo/.test(
      lower
    )
  ) {
    return 'encouraging';
  }
  return null;
}

function smartAppendTranscript(existing: string, incoming: string): string {
  if (!existing) return incoming.trimStart();
  if (!incoming) return existing;
  if (
    existing.endsWith(' ') ||
    incoming.startsWith(' ') ||
    /^[.,!?;:)\]}]/.test(incoming)
  ) {
    return existing + incoming;
  }
  return existing + incoming;
}

export interface UseRoboLiveSessionOptions {
  mode: LearningMode;
  challengeLevel: ChallengeLevel;
  grade: StudentGrade;
  voiceName: RoboVoiceName;
  voiceAccent: VoiceAccent;
  speechSpeed: SpeechSpeed;
  textbook: TextbookSeries;
  teacherMaterials: TeacherMaterial[];
  textOnlyMode: boolean;
}

export function useRoboLiveSession({
  mode,
  challengeLevel,
  grade,
  voiceName,
  voiceAccent,
  speechSpeed,
  textbook,
  teacherMaterials,
  textOnlyMode,
}: UseRoboLiveSessionOptions) {
  const [phase, setPhase] = useState<SessionPhase>('idle');
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [volume, setVolume] = useState(0.9);
  const [micLevel, setMicLevel] = useState(0);
  const [roboLevel, setRoboLevel] = useState(0);
  const [isThinking, setIsThinking] = useState(false);
  const [transientEmotion, setTransientEmotion] = useState<
    'happy' | 'encouraging' | 'celebrating' | null
  >(null);
  const [replayingId, setReplayingId] = useState<string | null>(null);
  const [isReplayLoading, setIsReplayLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);

  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputGainRef = useRef<GainNode | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const rafIdRef = useRef<number | null>(null);

  // Reusable replay audio element + Web Audio analyser (true lip-sync & strict single-playback lock)
  const replayAudioElRef = useRef<HTMLAudioElement | null>(null);
  const replayAudioCtxRef = useRef<AudioContext | null>(null);
  const replayGainRef = useRef<GainNode | null>(null);
  const replayAnalyserRef = useRef<AnalyserNode | null>(null);
  const replayMediaSourceConnectedRef = useRef(false);
  const replayRafIdRef = useRef<number | null>(null);
  const ttsAbortControllerRef = useRef<AbortController | null>(null);
  const replayTokenRef = useRef(0);

  const ttsCacheRef = useRef<Map<string, string>>(new Map());
  const currentTurnPcmChunksRef = useRef<string[]>([]);
  const lastLiveAudioMetaRef = useRef<{
    url: string;
    voiceName: RoboVoiceName;
    voiceAccent: VoiceAccent;
    speechSpeed: SpeechSpeed;
  } | null>(null);
  const replayBaseRateRef = useRef(1.0);
  const emotionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Refs synced with React state to avoid stale closures in audio/WS callbacks
  const isPausedRef = useRef(false);
  const isMicMutedRef = useRef(false);
  const isSoundEnabledRef = useRef(true);
  const volumeRef = useRef(0.9);
  const speechSpeedRateRef = useRef(getSpeedRate(speechSpeed));
  const replayingIdRef = useRef<string | null>(null);
  const isReadyRef = useRef(false);
  const phaseRef = useRef<SessionPhase>('idle');
  const modeRef = useRef<LearningMode>(mode);
  const transcriptsRef = useRef<TranscriptEntry[]>([]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    transcriptsRef.current = transcripts;
  }, [transcripts]);

  useEffect(() => {
    replayingIdRef.current = replayingId;
  }, [replayingId]);

  useEffect(() => {
    const rate = getSpeedRate(speechSpeed);
    speechSpeedRateRef.current = rate;
    if (replayAudioElRef.current && !replayAudioElRef.current.paused) {
      const relativeRate = Math.max(0.6, Math.min(1.5, rate / replayBaseRateRef.current));
      setPreservesPitch(replayAudioElRef.current, true);
      replayAudioElRef.current.playbackRate = relativeRate;
    }
  }, [speechSpeed]);

  useEffect(() => {
    isSoundEnabledRef.current = isSoundEnabled;
    volumeRef.current = volume;
    const effectiveGain = isSoundEnabled ? volume : 0;
    if (outputGainRef.current) {
      outputGainRef.current.gain.value = effectiveGain;
    }
    if (replayGainRef.current) {
      replayGainRef.current.gain.value = effectiveGain;
    } else if (replayAudioElRef.current) {
      replayAudioElRef.current.volume = effectiveGain;
    }
  }, [isSoundEnabled, volume]);

  const updatePhase = useCallback((next: SessionPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const triggerTransientEmotion = useCallback(
    (emotion: 'happy' | 'encouraging' | 'celebrating' | null) => {
      if (!emotion) return;
      if (emotionTimeoutRef.current) {
        clearTimeout(emotionTimeoutRef.current);
      }
      setTransientEmotion(emotion);
      emotionTimeoutRef.current = setTimeout(
        () => setTransientEmotion(null),
        emotion === 'celebrating' ? 4800 : 3400
      );
    },
    []
  );

  const stopReplayMeter = useCallback(() => {
    if (replayRafIdRef.current !== null) {
      cancelAnimationFrame(replayRafIdRef.current);
      replayRafIdRef.current = null;
    }
    setRoboLevel(0);
  }, []);

  const startReplayMeter = useCallback(() => {
    if (replayRafIdRef.current !== null) return;
    const tick = () => {
      const analyser = replayAnalyserRef.current;
      const audioEl = replayAudioElRef.current;
      if (!analyser || !audioEl || audioEl.paused || audioEl.ended) {
        setRoboLevel(0);
        replayRafIdRef.current = null;
        return;
      }
      const data = new Uint8Array(analyser.fftSize);
      analyser.getByteTimeDomainData(data);
      let sumSquares = 0;
      for (let i = 0; i < data.length; i++) {
        const normalized = (data[i] - 128) / 128;
        sumSquares += normalized * normalized;
      }
      const rms = Math.sqrt(sumSquares / data.length);
      setRoboLevel(Math.min(1, rms * 4.8));
      replayRafIdRef.current = requestAnimationFrame(tick);
    };
    replayRafIdRef.current = requestAnimationFrame(tick);
  }, []);

  const stopReplay = useCallback(() => {
    replayTokenRef.current += 1;
    if (ttsAbortControllerRef.current) {
      ttsAbortControllerRef.current.abort();
      ttsAbortControllerRef.current = null;
    }
    stopReplayMeter();
    if (replayAudioElRef.current) {
      try {
        replayAudioElRef.current.pause();
        replayAudioElRef.current.currentTime = 0;
      } catch {
        // Ignore
      }
    }
    replayingIdRef.current = null;
    setReplayingId(null);
    setIsReplayLoading(false);
    setRoboLevel(0);
  }, [stopReplayMeter]);

  const stopAllPlayback = useCallback(() => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Already stopped
      }
    }
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setRoboLevel(0);
  }, []);

  const stopOutputMeter = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    setRoboLevel(0);
  }, []);

  const startOutputMeter = useCallback(() => {
    if (rafIdRef.current !== null) return;
    const tick = () => {
      const analyser = outputAnalyserRef.current;
      if (!analyser || activeSourcesRef.current.size === 0 || isPausedRef.current) {
        setRoboLevel(0);
        rafIdRef.current = null;
        return;
      }
      const data = new Uint8Array(analyser.fftSize);
      analyser.getByteTimeDomainData(data);
      let sumSquares = 0;
      for (let i = 0; i < data.length; i++) {
        const normalized = (data[i] - 128) / 128;
        sumSquares += normalized * normalized;
      }
      const rms = Math.sqrt(sumSquares / data.length);
      setRoboLevel(Math.min(1, rms * 4.5));
      rafIdRef.current = requestAnimationFrame(tick);
    };
    rafIdRef.current = requestAnimationFrame(tick);
  }, []);

  const cleanupResources = useCallback(() => {
    isReadyRef.current = false;
    isPausedRef.current = false;
    setIsThinking(false);
    stopReplay();
    stopOutputMeter();
    stopAllPlayback();

    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // Ignore
      }
      sourceNodeRef.current = null;
    }

    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }

    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }

    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
    }
    outputGainRef.current = null;
    outputAnalyserRef.current = null;

    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      if (ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(JSON.stringify({ type: 'stop' }));
        } catch {
          // Ignore
        }
      }
      try {
        ws.close();
      } catch {
        // Ignore
      }
    }

    setMicLevel(0);
    setRoboLevel(0);
  }, [stopAllPlayback, stopOutputMeter, stopReplay]);

  // If user switches to Text-Only mode while a live voice session is active, cleanly stop voice streaming
  useEffect(() => {
    if (textOnlyMode && (phaseRef.current === 'listening' || phaseRef.current === 'speaking' || phaseRef.current === 'paused' || phaseRef.current === 'connecting')) {
      cleanupResources();
      updatePhase('idle');
    }
  }, [cleanupResources, textOnlyMode, updatePhase]);

  const appendSubtitleChunk = useCallback((speaker: 'student' | 'robo', chunkText: string) => {
    if (!chunkText) return;
    if (speaker === 'robo') {
      setIsThinking(false);
    }
    setTranscripts((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.speaker === speaker && !last.isFinal) {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...last,
          text: smartAppendTranscript(last.text, chunkText),
        };
        return updated;
      }
      const finalizedPrev = prev.map((item) =>
        item.isFinal ? item : { ...item, isFinal: true }
      );
      return [
        ...finalizedPrev,
        {
          id: `${speaker}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          speaker,
          text: chunkText.trimStart(),
          timestamp: formatTime(),
          isFinal: false,
          mode: modeRef.current,
        },
      ];
    });
  }, []);

  const finalizeAllSubtitles = useCallback(() => {
    setTranscripts((prev) => {
      const lastRobo = [...prev].reverse().find((item) => item.speaker === 'robo');
      if (lastRobo) {
        const detected = detectEmotionFromReply(lastRobo.text);
        if (detected) {
          triggerTransientEmotion(detected);
        }
      }
      return prev.map((item) => (item.isFinal ? item : { ...item, isFinal: true }));
    });
  }, [triggerTransientEmotion]);

  const schedulePlaybackChunk = useCallback(
    (base64Pcm: string) => {
      stopReplay(); // Guarantee zero audio overlap!
      setIsThinking(false);
      currentTurnPcmChunksRef.current.push(base64Pcm);

      const ctx = outputAudioCtxRef.current;
      const gainNode = outputGainRef.current;
      if (!ctx || !gainNode) return;

      if (ctx.state === 'suspended' && !isPausedRef.current) {
        ctx.resume().catch(() => {});
      }

      const samples = base64Pcm16ToFloat32(base64Pcm);
      if (samples.length === 0) return;

      const audioBuffer = ctx.createBuffer(1, samples.length, OUTPUT_SAMPLE_RATE);
      audioBuffer.copyToChannel(samples, 0);

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(gainNode);

      const now = ctx.currentTime;
      const startTime = Math.max(now + 0.025, nextStartTimeRef.current);
      nextStartTimeRef.current = startTime + audioBuffer.duration;

      activeSourcesRef.current.add(source);
      if (!isPausedRef.current) {
        updatePhase('speaking');
        startOutputMeter();
      }

      source.onended = () => {
        activeSourcesRef.current.delete(source);
        if (activeSourcesRef.current.size === 0) {
          stopOutputMeter();
          if (!isPausedRef.current && isReadyRef.current && phaseRef.current === 'speaking') {
            updatePhase('listening');
          }
        }
      };

      source.start(startTime);
    },
    [startOutputMeter, stopOutputMeter, stopReplay, updatePhase]
  );

  // Send a text/image message via server-side /api/chat when in Text-Only mode
  const sendViaTextOnlyApi = useCallback(
    async (text: string, image?: { base64: string; previewUrl: string }) => {
      setErrorMessage(null);
      setIsThinking(true);
      const displayText =
        text.trim() || 'Con gửi ảnh bài tập nhờ Susan hướng dẫn từng bước nhé!';

      setTranscripts((prev) => [
        ...prev.map((item) => (item.isFinal ? item : { ...item, isFinal: true })),
        {
          id: `student-${Date.now()}`,
          speaker: 'student',
          text: displayText,
          timestamp: formatTime(),
          isFinal: true,
          mode: modeRef.current,
          imageUrl: image?.previewUrl,
        },
      ]);

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode,
            grade,
            challengeLevel,
            textbook,
            teacherMaterials,
            history: transcriptsRef.current.slice(-14).map((t) => ({
              speaker: t.speaker,
              text: t.text,
            })),
            message: displayText,
            imageBase64: image?.base64,
          }),
        });
        const data = (await response.json()) as { reply?: string; error?: string };
        if (!response.ok || !data.reply) {
          throw new Error(data.error || 'Susan chưa phản hồi được lúc này.');
        }

        setTranscripts((prev) => [
          ...prev,
          {
            id: `robo-${Date.now()}`,
            speaker: 'robo',
            text: data.reply as string,
            timestamp: formatTime(),
            isFinal: true,
            mode: modeRef.current,
          },
        ]);

        const detected = detectEmotionFromReply(data.reply);
        if (detected) {
          triggerTransientEmotion(detected);
        }
      } catch (err: unknown) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Không kết nối được tới Susan ở chế độ chỉ đọc chữ.'
        );
      } finally {
        setIsThinking(false);
      }
    },
    [challengeLevel, grade, mode, teacherMaterials, textbook, triggerTransientEmotion]
  );

  const startSession = useCallback(
    async (initialPrompt?: string, initialImage?: { base64: string; previewUrl: string }) => {
      if (textOnlyMode) {
        if (initialPrompt || initialImage) {
          await sendViaTextOnlyApi(initialPrompt || '', initialImage);
        } else {
          await sendViaTextOnlyApi(
            `Xin chào Susan! Con đang ở chế độ ${mode} lớp ${grade}, mình bắt đầu học nhé!`
          );
        }
        return;
      }

      cleanupResources();
      setErrorMessage(null);
      setIsMicMuted(false);
      isMicMutedRef.current = false;
      isPausedRef.current = false;
      setIsThinking(true);
      currentTurnPcmChunksRef.current = [];
      updatePhase('connecting');

      if ((initialPrompt && initialPrompt.trim()) || initialImage) {
        setTranscripts((prev) => [
          ...prev.map((item) => (item.isFinal ? item : { ...item, isFinal: true })),
          {
            id: `student-${Date.now()}`,
            speaker: 'student',
            text:
              initialPrompt && initialPrompt.trim()
                ? initialPrompt.trim()
                : 'Con gửi ảnh bài tập nhờ Susan hướng dẫn từng bước nhé!',
            timestamp: formatTime(),
            isFinal: true,
            mode,
            imageUrl: initialImage?.previewUrl,
          },
        ]);
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            sampleRate: { ideal: TARGET_INPUT_SAMPLE_RATE },
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      } catch {
        setIsThinking(false);
        setErrorMessage(
          'Susan chưa nghe được giọng con vì trình duyệt chưa cho phép dùng Micro. Con hãy nhấn "Cho phép" (Allow) micro hoặc bật "Chế độ chỉ đọc chữ" nhé!'
        );
        updatePhase('error');
        return;
      }
      mediaStreamRef.current = stream;

      try {
        const AudioCtxClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

        const inputCtx = new AudioCtxClass({ sampleRate: TARGET_INPUT_SAMPLE_RATE });
        const outputCtx = new AudioCtxClass({ sampleRate: OUTPUT_SAMPLE_RATE });
        if (inputCtx.state === 'suspended') await inputCtx.resume();
        if (outputCtx.state === 'suspended') await outputCtx.resume();

        const gainNode = outputCtx.createGain();
        gainNode.gain.value = isSoundEnabledRef.current ? volumeRef.current : 0;
        const analyser = outputCtx.createAnalyser();
        analyser.fftSize = 256;
        gainNode.connect(analyser);
        analyser.connect(outputCtx.destination);

        inputAudioCtxRef.current = inputCtx;
        outputAudioCtxRef.current = outputCtx;
        outputGainRef.current = gainNode;
        outputAnalyserRef.current = analyser;
        nextStartTimeRef.current = 0;

        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(INPUT_BUFFER_SIZE, 1, 1);

        const silentSink = inputCtx.createGain();
        silentSink.gain.value = 0;
        source.connect(processor);
        processor.connect(silentSink);
        silentSink.connect(inputCtx.destination);

        sourceNodeRef.current = source;
        processorRef.current = processor;

        processor.onaudioprocess = (event) => {
          if (isPausedRef.current || isMicMutedRef.current || !isReadyRef.current) {
            setMicLevel(0);
            return;
          }
          const ws = wsRef.current;
          if (!ws || ws.readyState !== WebSocket.OPEN) {
            setMicLevel(0);
            return;
          }

          const rawInput = event.inputBuffer.getChannelData(0);
          let sumSq = 0;
          for (let i = 0; i < rawInput.length; i++) {
            sumSq += rawInput[i] * rawInput[i];
          }
          const rms = Math.sqrt(sumSq / rawInput.length);
          setMicLevel(Math.min(1, rms * 6.5));

          // Client-side barge-in: if student speaks while Susan is replaying audio, stop replay immediately
          if (replayingIdRef.current !== null && rms > BARGE_IN_RMS_THRESHOLD) {
            stopReplay();
          }

          const downsampled = downsampleBuffer(
            rawInput,
            inputCtx.sampleRate,
            TARGET_INPUT_SAMPLE_RATE
          );
          const base64Audio = float32ToPcm16Base64(downsampled);
          ws.send(JSON.stringify({ type: 'audio', data: base64Audio }));
        };
      } catch {
        cleanupResources();
        setErrorMessage('Trình duyệt không hỗ trợ ghi âm hoặc phát âm thanh trực tiếp.');
        updatePhase('error');
        return;
      }

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/live`);
      wsRef.current = ws;

      ws.onopen = () => {
        const recentHistory =
          mode === 'report'
            ? transcriptsRef.current
                .slice(-24)
                .map(
                  (entry) =>
                    `[${entry.mode}] ${entry.speaker === 'student' ? 'Học sinh' : 'Susan'}: ${entry.text}`
                )
                .join('\n')
            : undefined;

        ws.send(
          JSON.stringify({
            type: 'start',
            mode,
            challengeLevel,
            grade,
            voiceName,
            voiceAccent,
            speechSpeed,
            textbook,
            teacherMaterials,
            initialPrompt,
            initialImage: initialImage?.base64,
            sessionContext: recentHistory,
          })
        );
      };

      ws.onmessage = (event) => {
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(event.data as string);
        } catch {
          return;
        }

        if (msg.type === 'ready') {
          isReadyRef.current = true;
          if (!isPausedRef.current && phaseRef.current === 'connecting') {
            updatePhase('listening');
          }
          return;
        }

        if (msg.type === 'audio' && typeof msg.data === 'string') {
          schedulePlaybackChunk(msg.data);
          return;
        }

        if (msg.type === 'inputTranscript' && typeof msg.text === 'string') {
          if (replayingIdRef.current !== null) {
            stopReplay();
          }
          appendSubtitleChunk('student', msg.text);
          return;
        }

        if (msg.type === 'outputTranscript' && typeof msg.text === 'string') {
          appendSubtitleChunk('robo', msg.text);
          return;
        }

        if (msg.type === 'interrupted') {
          stopAllPlayback();
          stopReplay();
          currentTurnPcmChunksRef.current = [];
          finalizeAllSubtitles();
          if (!isPausedRef.current && isReadyRef.current) {
            updatePhase('listening');
          }
          return;
        }

        if (msg.type === 'turnComplete') {
          setIsThinking(false);
          if (currentTurnPcmChunksRef.current.length > 0) {
            const wavUrl = buildWavDataUrlFromPcmChunks(currentTurnPcmChunksRef.current);
            if (wavUrl) {
              if (lastLiveAudioMetaRef.current) {
                URL.revokeObjectURL(lastLiveAudioMetaRef.current.url);
              }
              lastLiveAudioMetaRef.current = {
                url: wavUrl,
                voiceName,
                voiceAccent,
                speechSpeed,
              };
            }
            currentTurnPcmChunksRef.current = [];
          }
          finalizeAllSubtitles();
          return;
        }

        if (msg.type === 'error' && typeof msg.message === 'string') {
          setErrorMessage(msg.message);
          cleanupResources();
          updatePhase('error');
          return;
        }

        if (msg.type === 'sessionClosed') {
          if (
            phaseRef.current !== 'ended' &&
            phaseRef.current !== 'idle' &&
            phaseRef.current !== 'error'
          ) {
            finalizeAllSubtitles();
            cleanupResources();
            updatePhase('ended');
          }
        }
      };

      ws.onerror = () => {
        setErrorMessage('Mất kết nối tới máy chủ giọng nói. Con hãy nhấn "Bắt đầu" để kết nối lại nhé!');
        cleanupResources();
        updatePhase('error');
      };

      ws.onclose = () => {
        if (
          wsRef.current === ws &&
          phaseRef.current !== 'ended' &&
          phaseRef.current !== 'idle' &&
          phaseRef.current !== 'error'
        ) {
          finalizeAllSubtitles();
          cleanupResources();
          updatePhase('ended');
        }
      };
    },
    [
      appendSubtitleChunk,
      challengeLevel,
      cleanupResources,
      finalizeAllSubtitles,
      grade,
      mode,
      schedulePlaybackChunk,
      sendViaTextOnlyApi,
      speechSpeed,
      stopAllPlayback,
      stopReplay,
      teacherMaterials,
      textOnlyMode,
      textbook,
      updatePhase,
      voiceAccent,
      voiceName,
    ]
  );

  const pauseSession = useCallback(() => {
    if (phaseRef.current !== 'listening' && phaseRef.current !== 'speaking') return;
    isPausedRef.current = true;
    setMicLevel(0);
    setRoboLevel(0);
    stopReplay();
    if (outputAudioCtxRef.current && outputAudioCtxRef.current.state === 'running') {
      outputAudioCtxRef.current.suspend().catch(() => {});
    }
    updatePhase('paused');
  }, [stopReplay, updatePhase]);

  const resumeSession = useCallback(() => {
    if (phaseRef.current !== 'paused') return;
    isPausedRef.current = false;
    if (outputAudioCtxRef.current && outputAudioCtxRef.current.state === 'suspended') {
      outputAudioCtxRef.current.resume().catch(() => {});
    }
    if (activeSourcesRef.current.size > 0) {
      updatePhase('speaking');
      startOutputMeter();
    } else {
      updatePhase('listening');
    }
  }, [startOutputMeter, updatePhase]);

  const endSession = useCallback(() => {
    finalizeAllSubtitles();
    cleanupResources();
    setIsMicMuted(false);
    isMicMutedRef.current = false;
    updatePhase('ended');
  }, [cleanupResources, finalizeAllSubtitles, updatePhase]);

  const toggleMic = useCallback(() => {
    if (textOnlyMode) return;
    if (phaseRef.current === 'idle' || phaseRef.current === 'ended' || phaseRef.current === 'error') {
      startSession();
      return;
    }
    if (phaseRef.current === 'paused') {
      resumeSession();
      isMicMutedRef.current = false;
      setIsMicMuted(false);
      return;
    }
    const nextMuted = !isMicMutedRef.current;
    isMicMutedRef.current = nextMuted;
    setIsMicMuted(nextMuted);
    if (nextMuted) {
      setMicLevel(0);
    }
  }, [resumeSession, startSession, textOnlyMode]);

  const sendTextMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      if (textOnlyMode) {
        sendViaTextOnlyApi(trimmed);
        return;
      }
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN || !isReadyRef.current) {
        startSession(trimmed);
        return;
      }
      if (isPausedRef.current) {
        resumeSession();
      }
      stopReplay();
      setIsThinking(true);
      setTranscripts((prev) => [
        ...prev.map((item) => (item.isFinal ? item : { ...item, isFinal: true })),
        {
          id: `student-${Date.now()}`,
          speaker: 'student',
          text: trimmed,
          timestamp: formatTime(),
          isFinal: true,
          mode: modeRef.current,
        },
      ]);
      ws.send(JSON.stringify({ type: 'text', text: trimmed }));
    },
    [resumeSession, sendViaTextOnlyApi, startSession, stopReplay, textOnlyMode]
  );

  const sendImageMessage = useCallback(
    (base64Jpeg: string, previewUrl: string, caption?: string) => {
      if (!base64Jpeg) return;
      const displayCaption =
        caption && caption.trim().length > 0
          ? caption.trim()
          : 'Con gửi ảnh bài tập nhờ Susan hướng dẫn từng bước nhé!';

      if (textOnlyMode) {
        sendViaTextOnlyApi(displayCaption, { base64: base64Jpeg, previewUrl });
        return;
      }

      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN || !isReadyRef.current) {
        startSession(displayCaption, { base64: base64Jpeg, previewUrl });
        return;
      }

      if (isPausedRef.current) {
        resumeSession();
      }
      stopReplay();
      setIsThinking(true);

      setTranscripts((prev) => [
        ...prev.map((item) => (item.isFinal ? item : { ...item, isFinal: true })),
        {
          id: `student-${Date.now()}`,
          speaker: 'student',
          text: displayCaption,
          timestamp: formatTime(),
          isFinal: true,
          mode: modeRef.current,
          imageUrl: previewUrl,
        },
      ]);

      ws.send(
        JSON.stringify({
          type: 'image',
          data: base64Jpeg,
          caption: displayCaption,
        })
      );
    },
    [resumeSession, sendViaTextOnlyApi, startSession, stopReplay, textOnlyMode]
  );

  const ensureReplayAudioGraph = useCallback((): HTMLAudioElement => {
    if (!replayAudioElRef.current) {
      replayAudioElRef.current = new Audio();
      replayAudioElRef.current.preload = 'auto';
    }
    const audio = replayAudioElRef.current;

    if (!replayMediaSourceConnectedRef.current) {
      try {
        const AudioCtxClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = replayAudioCtxRef.current ?? new AudioCtxClass();
        replayAudioCtxRef.current = ctx;

        const source = ctx.createMediaElementSource(audio);
        const gain = ctx.createGain();
        gain.gain.value = isSoundEnabledRef.current ? volumeRef.current : 0;
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;

        source.connect(gain);
        gain.connect(analyser);
        analyser.connect(ctx.destination);

        replayGainRef.current = gain;
        replayAnalyserRef.current = analyser;
        replayMediaSourceConnectedRef.current = true;
        audio.volume = 1;
      } catch {
        // Fallback if Web Audio MediaElementSource is unavailable
        audio.volume = isSoundEnabledRef.current ? volumeRef.current : 0;
      }
    } else if (replayGainRef.current) {
      replayGainRef.current.gain.value = isSoundEnabledRef.current ? volumeRef.current : 0;
    } else {
      audio.volume = isSoundEnabledRef.current ? volumeRef.current : 0;
    }

    return audio;
  }, []);

  const playAudioUrl = useCallback(
    (audioUrl: string, id: string, baseSpeed: SpeechSpeed) => {
      stopAllPlayback();
      stopReplay();

      const token = replayTokenRef.current;
      const audio = ensureReplayAudioGraph();

      if (replayAudioCtxRef.current && replayAudioCtxRef.current.state === 'suspended') {
        replayAudioCtxRef.current.resume().catch(() => {});
      }

      const baseRate = getSpeedRate(baseSpeed);
      replayBaseRateRef.current = baseRate;
      const relativeRate = Math.max(
        0.6,
        Math.min(1.5, speechSpeedRateRef.current / baseRate)
      );

      setPreservesPitch(audio, true);
      audio.src = audioUrl;
      audio.playbackRate = relativeRate;
      audio.currentTime = 0;

      replayingIdRef.current = id;
      setReplayingId(id);

      audio.onended = () => {
        if (replayTokenRef.current === token) {
          stopReplay();
        }
      };
      audio.onerror = () => {
        if (replayTokenRef.current === token) {
          stopReplay();
        }
      };

      audio
        .play()
        .then(() => {
          if (replayTokenRef.current !== token) {
            audio.pause();
            return;
          }
          // Re-apply pitch-preserved playbackRate after play begins (Safari/Chromium safeguard)
          setPreservesPitch(audio, true);
          audio.playbackRate = relativeRate;
          startReplayMeter();
        })
        .catch(() => {
          if (replayTokenRef.current === token) {
            stopReplay();
          }
        });
    },
    [ensureReplayAudioGraph, startReplayMeter, stopAllPlayback, stopReplay]
  );

  // Replay any specific Susan message via cached TTS or /api/tts (gemini-3.8-flash-lite-tts)
  const replayMessage = useCallback(
    async (entryId: string, text: string) => {
      if (replayingIdRef.current === entryId) {
        stopReplay();
        return;
      }
      const trimmed = text.trim();
      if (!trimmed) return;

      // Ensure sound is enabled when explicitly clicking Replay
      if (!isSoundEnabledRef.current) {
        setIsSoundEnabled(true);
        isSoundEnabledRef.current = true;
      }

      const requestedSpeed = speechSpeed;
      const cacheKey = `${voiceName}:${voiceAccent}:${requestedSpeed}:${trimmed}`;
      const cached = ttsCacheRef.current.get(cacheKey);
      if (cached) {
        playAudioUrl(cached, entryId, requestedSpeed);
        return;
      }

      stopAllPlayback();
      stopReplay();
      const token = replayTokenRef.current;
      const controller = new AbortController();
      ttsAbortControllerRef.current = controller;

      setIsReplayLoading(true);
      replayingIdRef.current = entryId;
      setReplayingId(entryId);
      setErrorMessage(null);

      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: trimmed,
            voiceName,
            voiceAccent,
            speechSpeed: requestedSpeed,
          }),
          signal: controller.signal,
        });
        const data = (await res.json()) as { audioBase64?: string; error?: string };
        if (replayTokenRef.current !== token) return;
        if (!res.ok || !data.audioBase64) {
          throw new Error(data.error || 'Không phát lại được giọng nói lúc này.');
        }
        const dataUrl = `data:audio/wav;base64,${data.audioBase64}`;
        ttsCacheRef.current.set(cacheKey, dataUrl);
        playAudioUrl(dataUrl, entryId, requestedSpeed);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (replayTokenRef.current === token) {
          replayingIdRef.current = null;
          setReplayingId(null);
          setErrorMessage(
            err instanceof Error ? err.message : 'Không thể phát lại câu nói này.'
          );
        }
      } finally {
        if (ttsAbortControllerRef.current === controller) {
          ttsAbortControllerRef.current = null;
          setIsReplayLoading(false);
        }
      }
    },
    [playAudioUrl, speechSpeed, stopAllPlayback, stopReplay, voiceAccent, voiceName]
  );

  // Replay Susan's latest spoken reply (instant from captured live PCM WAV when voice/accent match, or via /api/tts)
  const replayLastReply = useCallback(() => {
    if (replayingIdRef.current === '__last__') {
      stopReplay();
      return;
    }
    const lastRobo = [...transcriptsRef.current]
      .reverse()
      .find((t) => t.speaker === 'robo' && t.text.trim().length > 0);

    const captured = lastLiveAudioMetaRef.current;
    if (!lastRobo && !captured) return;

    if (!isSoundEnabledRef.current) {
      setIsSoundEnabled(true);
      isSoundEnabledRef.current = true;
    }

    if (
      captured &&
      !textOnlyMode &&
      captured.voiceName === voiceName &&
      captured.voiceAccent === voiceAccent
    ) {
      playAudioUrl(captured.url, '__last__', captured.speechSpeed);
      return;
    }
    if (lastRobo) {
      replayMessage(lastRobo.id, lastRobo.text);
    }
  }, [playAudioUrl, replayMessage, stopReplay, textOnlyMode, voiceAccent, voiceName]);

  const clearTranscripts = useCallback(() => {
    stopReplay();
    if (lastLiveAudioMetaRef.current) {
      URL.revokeObjectURL(lastLiveAudioMetaRef.current.url);
      lastLiveAudioMetaRef.current = null;
    }
    setTranscripts([]);
  }, [stopReplay]);

  useEffect(() => {
    return () => {
      if (emotionTimeoutRef.current) clearTimeout(emotionTimeoutRef.current);
      if (lastLiveAudioMetaRef.current) {
        URL.revokeObjectURL(lastLiveAudioMetaRef.current.url);
        lastLiveAudioMetaRef.current = null;
      }
      cleanupResources();
      if (replayAudioCtxRef.current) {
        replayAudioCtxRef.current.close().catch(() => {});
        replayAudioCtxRef.current = null;
      }
    };
  }, [cleanupResources]);

  // Compute unified 7-state RoboEmotionState for 3D Chibi SUSAN
  const emotion: RoboEmotionState =
    phase === 'speaking' || replayingId !== null
      ? 'speaking'
      : isThinking || phase === 'connecting'
        ? 'thinking'
        : transientEmotion
          ? transientEmotion
          : phase === 'listening' && !isMicMuted
            ? 'listening'
            : 'idle';

  const hasReplayableReply =
    Boolean(lastLiveAudioMetaRef.current) ||
    transcripts.some((t) => t.speaker === 'robo' && t.text.trim().length > 0);

  return {
    phase,
    emotion,
    isMicMuted,
    isSoundEnabled,
    setIsSoundEnabled,
    volume,
    setVolume,
    micLevel,
    roboLevel,
    isThinking,
    replayingId,
    isReplayLoading,
    hasReplayableReply,
    errorMessage,
    transcripts,
    startSession,
    pauseSession,
    resumeSession,
    endSession,
    toggleMic,
    sendTextMessage,
    sendImageMessage,
    replayMessage,
    replayLastReply,
    stopReplay,
    clearTranscripts,
  };
}
