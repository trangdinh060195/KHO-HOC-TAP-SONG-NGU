import { useEffect, useState } from 'react';
import type { LearningMode, RoboEmotionState } from '../types/tutor';

interface RoboCharacterProps {
  emotion: RoboEmotionState;
  mode: LearningMode;
  micLevel: number;
  roboLevel: number;
  isPaused?: boolean;
}

const EMOTION_LABELS: Record<RoboEmotionState, string> = {
  idle: 'Sẵn sàng',
  speaking: 'Đang giảng bài',
  listening: 'Đang lắng nghe',
  thinking: 'Đang suy nghĩ',
  happy: 'Rất vui',
  encouraging: 'Động viên con',
  celebrating: 'Chúc mừng con!',
};

export function RoboCharacter({
  emotion,
  mode,
  micLevel,
  roboLevel,
  isPaused = false,
}: RoboCharacterProps) {
  const [isBlinking, setIsBlinking] = useState(false);

  // Natural gentle eye blinking
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    const scheduleBlink = () => {
      const delay = 2500 + Math.random() * 2600;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 150);
      }, delay);
    };
    scheduleBlink();
    return () => clearTimeout(timeoutId);
  }, []);

  const isSpeaking = emotion === 'speaking';
  const isListening = emotion === 'listening';
  const isThinking = emotion === 'thinking';
  const isHappy = emotion === 'happy';
  const isEncouraging = emotion === 'encouraging';
  const isCelebrating = emotion === 'celebrating';

  const activeScale = isSpeaking
    ? 1 + roboLevel * 0.22
    : isListening
      ? 1 + micLevel * 0.24
      : isCelebrating || isHappy
        ? 1.08
        : 1;

  // Dynamic LED mouth height synced to audio playback volume
  const mouthOpen = isSpeaking ? Math.min(18, 4 + roboLevel * 22) : 0;

  // Head tilt when listening or encouraging
  const headTransform = isListening
    ? 'rotate(-4 130 108)'
    : isEncouraging
      ? 'rotate(3 130 108)'
      : isThinking
        ? 'rotate(3.5 130 108)'
        : undefined;

  const wrapperMotionClass = isPaused
    ? ''
    : isHappy || isCelebrating
      ? 'animate-robo-happy'
      : 'animate-robo-float';

  // Chest screen symbol matching active subject
  const chestSymbol =
    mode === 'math'
      ? '+ − ×'
      : mode === 'vietnamese'
        ? 'A Ă Â'
        : mode === 'english'
          ? 'A B C'
          : mode === 'games'
            ? '★ ★ ★'
            : mode === 'challenge'
              ? '1 · 2 · 3'
              : '✓ 100%';

  return (
    <div className="relative flex flex-col items-center justify-center w-64 h-64 sm:w-72 sm:h-72 select-none">
      {/* Soft pastel aura ring reacting smoothly to live voice */}
      <div
        aria-hidden="true"
        className="absolute inset-2 rounded-full transition-transform duration-100 ease-out pointer-events-none"
        style={{
          transform: `scale(${activeScale})`,
          background: isCelebrating
            ? 'radial-gradient(circle, rgba(251,191,36,0.22) 0%, rgba(45,212,191,0.12) 52%, rgba(255,255,255,0) 75%)'
            : isSpeaking
              ? 'radial-gradient(circle, rgba(56,189,248,0.22) 0%, rgba(45,212,191,0.10) 55%, rgba(255,255,255,0) 75%)'
              : isListening
                ? 'radial-gradient(circle, rgba(20,184,166,0.20) 0%, rgba(125,211,252,0.10) 55%, rgba(255,255,255,0) 75%)'
                : isEncouraging
                  ? 'radial-gradient(circle, rgba(253,230,138,0.28) 0%, rgba(186,230,253,0.10) 55%, rgba(255,255,255,0) 75%)'
                  : 'radial-gradient(circle, rgba(186,230,253,0.24) 0%, rgba(204,251,241,0.12) 52%, rgba(255,255,255,0) 72%)',
        }}
      />

      {/* Soft 3D ground shadow */}
      <div
        aria-hidden="true"
        className="absolute bottom-3 w-36 h-5 rounded-full bg-sky-900/12 blur-md"
      />

      {/* 3D Chibi Modern Robot SUSAN (Pearl White + Pastel Blue + Mint Teal + Butter Yellow) */}
      <svg
        viewBox="0 0 260 265"
        className={`relative z-10 w-60 h-60 sm:w-64 sm:h-64 drop-shadow-[0_16px_26px_rgba(14,116,144,0.16)] ${wrapperMotionClass}`}
        role="img"
        aria-label={`Robot giáo viên song ngữ SUSAN - trạng thái ${EMOTION_LABELS[emotion]}`}
      >
        <defs>
          {/* Pearl White 3D Shell */}
          <radialGradient id="susanPearlHead" cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="58%" stopColor="#F4F9FE" />
            <stop offset="88%" stopColor="#DCEAF7" />
            <stop offset="100%" stopColor="#C4DBF0" />
          </radialGradient>
          <radialGradient id="susanPearlBody" cx="35%" cy="25%" r="75%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#EFF7FC" />
            <stop offset="100%" stopColor="#CCE0F2" />
          </radialGradient>

          {/* Pastel Sky + Mint Teal 3D Accent */}
          <linearGradient id="susanPastelBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="50%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
          <linearGradient id="susanMintTeal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5EEAD4" />
            <stop offset="55%" stopColor="#2DD4BF" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
          <linearGradient id="susanSoftYellow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="60%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>

          {/* Deep Glossy LED Visor */}
          <linearGradient id="susanVisor" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0F2948" />
            <stop offset="65%" stopColor="#163A63" />
            <stop offset="100%" stopColor="#1E4B7A" />
          </linearGradient>
          <linearGradient id="susanLedCyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A5F3FC" />
            <stop offset="50%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2DD4BF" />
          </linearGradient>
        </defs>

        {/* STATE 7: CELEBRATING — Floating Golden Stars & Pastel Confetti */}
        {isCelebrating && (
          <g className="animate-robo-confetti">
            <path
              d="M 42 52 L 45 59 L 52 60 L 46 65 L 48 72 L 42 68 L 36 72 L 38 65 L 32 60 L 39 59 Z"
              fill="#FBBF24"
            />
            <path
              d="M 218 44 L 221 51 L 228 52 L 222 57 L 224 64 L 218 60 L 212 64 L 214 57 L 208 52 L 215 51 Z"
              fill="#F59E0B"
            />
            <circle cx="34" cy="112" r="5" fill="#2DD4BF" />
            <circle cx="228" cy="108" r="5.5" fill="#38BDF8" />
            <rect x="64" y="24" width="9" height="5" rx="2.5" transform="rotate(-25 68 26)" fill="#5EEAD4" />
            <rect x="188" y="22" width="10" height="5" rx="2.5" transform="rotate(28 193 24)" fill="#FDE047" />
            <circle cx="195" cy="146" r="4" fill="#F472B6" />
            <circle cx="62" cy="148" r="4" fill="#60A5FA" />
          </g>
        )}

        {/* STATE 4: THINKING — Floating Thought Cloud */}
        {isThinking && (
          <g>
            <circle cx="198" cy="64" r="4.5" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="2" />
            <circle cx="209" cy="52" r="6.5" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="2" />
            <rect
              x="208"
              y="18"
              width="42"
              height="26"
              rx="13"
              fill="#FFFFFF"
              stroke="#7DD3FC"
              strokeWidth="2.2"
            />
            <circle cx="220" cy="31" r="3" fill="#0EA5E9" className="animate-think-1" />
            <circle cx="229" cy="31" r="3" fill="#14B8A6" className="animate-think-2" />
            <circle cx="238" cy="31" r="3" fill="#F59E0B" className="animate-think-3" />
          </g>
        )}

        {/* ARTICULATED LEGS & FEET (Compact Chibi 3D proportions) */}
        <g>
          {/* Left Leg */}
          <rect
            x="96"
            y="214"
            width="22"
            height="28"
            rx="11"
            fill="url(#susanPearlBody)"
            stroke="#BFD7ED"
            strokeWidth="2"
          />
          <rect x="92" y="232" width="30" height="15" rx="7.5" fill="url(#susanPastelBlue)" />
          <ellipse cx="104" cy="236" rx="7" ry="2.2" fill="#E0F2FE" opacity="0.7" />

          {/* Right Leg */}
          <rect
            x="142"
            y="214"
            width="22"
            height="28"
            rx="11"
            fill="url(#susanPearlBody)"
            stroke="#BFD7ED"
            strokeWidth="2"
          />
          <rect x="138" y="232" width="30" height="15" rx="7.5" fill="url(#susanPastelBlue)" />
          <ellipse cx="150" cy="236" rx="7" ry="2.2" fill="#E0F2FE" opacity="0.7" />
        </g>

        {/* COMPACT PEARL-WHITE CHIBI TORSO */}
        <g>
          {/* Shoulder joints */}
          <circle cx="82" cy="176" r="10" fill="url(#susanMintTeal)" />
          <circle cx="178" cy="176" r="10" fill="url(#susanMintTeal)" />

          {/* Torso Shell */}
          <rect
            x="84"
            y="162"
            width="92"
            height="62"
            rx="28"
            fill="url(#susanPearlBody)"
            stroke="#C2D9EE"
            strokeWidth="2.5"
          />
          {/* Mint & Pastel Blue Collar Ring */}
          <rect x="102" y="156" width="56" height="13" rx="6.5" fill="url(#susanMintTeal)" />
          {/* Soft Yellow Waist Trim */}
          <rect x="106" y="214" width="48" height="7" rx="3.5" fill="url(#susanSoftYellow)" />

          {/* CHEST MINI-SCREEN (Math & Language Icon + Voice Equalizer) */}
          <rect
            x="98"
            y="174"
            width="64"
            height="34"
            rx="13"
            fill="#0F2948"
            stroke="#7DD3FC"
            strokeWidth="2"
          />
          {/* Chest Symbol Text */}
          <text
            x="130"
            y="188"
            textAnchor="middle"
            fill={isEncouraging ? '#FDE68A' : '#7DD3FC'}
            fontSize="9.5"
            fontWeight="800"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {isEncouraging ? '♥ CỐ LÊN' : chestSymbol}
          </text>
          {/* Live Equalizer Bars on Chest Screen */}
          <g transform="translate(111, 194)">
            {[0, 1, 2, 3, 4].map((idx) => {
              const level = isSpeaking ? roboLevel : isListening ? micLevel : 0;
              const factor = idx === 2 ? 1 : idx === 1 || idx === 3 ? 0.78 : 0.5;
              const barH = Math.max(3, Math.min(10, 3 + level * 10 * factor));
              const yOffset = (10 - barH) / 2;
              return (
                <rect
                  key={idx}
                  x={idx * 8}
                  y={yOffset}
                  width="5"
                  height={barH}
                  rx="2.5"
                  fill={
                    isSpeaking
                      ? '#38BDF8'
                      : isListening
                        ? '#2DD4BF'
                        : isCelebrating || isHappy
                          ? '#FBBF24'
                          : '#5EEAD4'
                  }
                  opacity={level > 0.02 || isHappy || isCelebrating ? 1 : 0.55}
                />
              );
            })}
          </g>
        </g>

        {/* LEFT ARTICULATED ARM (Raises in Happy/Celebrating, gestures in Encouraging) */}
        <g
          transform={
            isHappy || isCelebrating
              ? 'rotate(138 78 176)'
              : isEncouraging
                ? 'rotate(38 78 176)'
                : 'rotate(16 78 176)'
          }
        >
          <rect
            x="58"
            y="168"
            width="22"
            height="42"
            rx="11"
            fill="url(#susanPearlBody)"
            stroke="#BDD6ED"
            strokeWidth="2"
          />
          <circle cx="69" cy="208" r="10" fill="url(#susanPastelBlue)" />
        </g>

        {/* RIGHT ARTICULATED ARM + MODE-SPECIFIC PROP (Book, Pencil/Number Board, Globe, Star) */}
        <g
          className={emotion === 'idle' || isSpeaking ? 'animate-robo-wave' : ''}
          transform={
            isHappy || isCelebrating
              ? 'rotate(-138 182 176)'
              : isEncouraging
                ? 'rotate(-36 182 176)'
                : undefined
          }
        >
          <rect
            x="180"
            y="168"
            width="22"
            height="42"
            rx="11"
            transform="rotate(-18 186 176)"
            fill="url(#susanPearlBody)"
            stroke="#BDD6ED"
            strokeWidth="2"
          />
          <circle cx="198" cy="206" r="10" fill="url(#susanPastelBlue)" />

          {/* Mode Props held naturally in hand (hidden when raising hands to celebrate) */}
          {!isHappy && !isCelebrating && (
            <g transform="translate(194, 184)">
              {mode === 'math' && (
                /* Mini Number Board + Yellow Pencil */
                <g>
                  <rect x="0" y="2" width="28" height="22" rx="6" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="2" />
                  <text x="14" y="16" textAnchor="middle" fill="#0284C7" fontSize="9" fontWeight="800">
                    123
                  </text>
                  <rect x="22" y="-6" width="5" height="18" rx="2" transform="rotate(24 24 4)" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
                </g>
              )}
              {mode === 'vietnamese' && (
                /* Open Pastel Storybook */
                <g>
                  <path d="M 0 10 Q 12 4 16 10 L 16 26 Q 10 22 0 26 Z" fill="#FEF9C3" stroke="#F59E0B" strokeWidth="1.8" />
                  <path d="M 32 10 Q 20 4 16 10 L 16 26 Q 22 22 32 26 Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
                </g>
              )}
              {mode === 'english' && (
                /* Cute Pastel Globe (Quả địa cầu) */
                <g>
                  <circle cx="15" cy="14" r="12" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
                  <path d="M 9 9 Q 15 11 13 17 Q 10 19 8 15 Z" fill="#5EEAD4" />
                  <path d="M 18 7 Q 23 11 21 16 Q 17 15 18 7 Z" fill="#5EEAD4" />
                  <ellipse cx="11" cy="9" rx="3" ry="1.8" fill="#FFFFFF" opacity="0.65" />
                </g>
              )}
              {mode === 'games' && (
                /* Golden Star Wand */
                <g>
                  <line x1="8" y1="26" x2="18" y2="10" stroke="#0D9488" strokeWidth="3.5" strokeLinecap="round" />
                  <path
                    d="M 19 0 L 21.5 6 L 28 6.5 L 23 10.5 L 24.5 17 L 19 13.5 L 13.5 17 L 15 10.5 L 10 6.5 L 16.5 6 Z"
                    fill="#FBBF24"
                    stroke="#D97706"
                    strokeWidth="1.3"
                  />
                </g>
              )}
              {mode === 'challenge' && (
                /* Glowing Yellow Pencil */
                <g transform="rotate(-22 14 14)">
                  <rect x="8" y="0" width="9" height="24" rx="3" fill="#FDE047" stroke="#D97706" strokeWidth="1.6" />
                  <polygon points="8,24 17,24 12.5,31" fill="#FDE68A" stroke="#D97706" strokeWidth="1.3" />
                  <circle cx="12.5" cy="30" r="1.5" fill="#1E293B" />
                  <rect x="8" y="-3" width="9" height="5" rx="2" fill="#FDA4AF" />
                </g>
              )}
              {mode === 'report' && (
                /* Mini Report Clipboard */
                <g>
                  <rect x="2" y="2" width="24" height="28" rx="6" fill="#FFFFFF" stroke="#2DD4BF" strokeWidth="2" />
                  <rect x="9" y="-1" width="10" height="5" rx="2.5" fill="#0D9488" />
                  <path d="M 8 16 L 12 20 L 20 12" fill="none" stroke="#10B981" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              )}
            </g>
          )}
        </g>

        {/* CHIBI HEAD GROUP (Slightly larger than torso, tilts softly when listening/thinking) */}
        <g transform={headTransform}>
          {/* Cute Bouncing Antenna with Golden-Mint Orb */}
          <g className={isPaused ? '' : 'animate-robo-antenna'}>
            <line
              x1="130"
              y1="48"
              x2="130"
              y2="24"
              stroke="url(#susanMintTeal)"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <circle
              cx="130"
              cy="19"
              r="10"
              fill={
                isCelebrating || isHappy
                  ? 'url(#susanSoftYellow)'
                  : isListening
                    ? 'url(#susanMintTeal)'
                    : 'url(#susanPastelBlue)'
              }
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <circle cx="126.5" cy="15.5" r="3" fill="#FFFFFF" opacity="0.9" />
          </g>

          {/* Soft Rounded Headphone Ears (Pastel Blue + Mint Accent) */}
          <rect x="38" y="88" width="20" height="44" rx="10" fill="url(#susanPastelBlue)" />
          <rect x="43" y="97" width="6" height="26" rx="3" fill="#99F6E4" />
          <rect x="202" y="88" width="20" height="44" rx="10" fill="url(#susanPastelBlue)" />
          <rect x="211" y="97" width="6" height="26" rx="3" fill="#99F6E4" />

          {/* STATE 3: LISTENING — Live Sound Wave Arcs near Ears */}
          {isListening && (
            <g
              stroke="#14B8A6"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
              opacity={Math.min(1, 0.45 + micLevel * 0.8)}
            >
              <path d="M 28 97 Q 20 110 28 123" />
              <path d="M 20 91 Q 9 110 20 129" opacity={micLevel > 0.05 ? 0.9 : 0.35} />
              <path d="M 232 97 Q 240 110 232 123" />
              <path d="M 240 91 Q 251 110 240 129" opacity={micLevel > 0.05 ? 0.9 : 0.35} />
            </g>
          )}

          {/* Pearl-White 3D Rounded Head */}
          <rect
            x="52"
            y="44"
            width="156"
            height="120"
            rx="54"
            fill="url(#susanPearlHead)"
            stroke="#C2D9EE"
            strokeWidth="2.5"
          />

          {/* Signature Pastel Crown Trim (Mint + Soft Yellow accent) */}
          <path
            d="M 94 45 Q 130 39 166 45 L 159 57 Q 130 52 101 57 Z"
            fill="url(#susanMintTeal)"
          />
          <ellipse cx="130" cy="49" rx="10" ry="3" fill="#FEF08A" />
          {/* 3D Specular Gloss on Pearl Forehead */}
          <ellipse cx="96" cy="60" rx="22" ry="6" fill="#FFFFFF" opacity="0.9" />

          {/* Curved Glossy Face LED Visor */}
          <rect
            x="68"
            y="66"
            width="124"
            height="84"
            rx="36"
            fill="url(#susanVisor)"
            stroke="url(#susanPastelBlue)"
            strokeWidth="3.2"
          />
          {/* Subtle glass reflection inside visor */}
          <path
            d="M 86 73 Q 130 68 174 73"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.22"
            fill="none"
          />

          {/* Warm Soft Rosy Cheeks */}
          <ellipse
            cx="88"
            cy="120"
            rx="10"
            ry="5.5"
            fill={isHappy || isCelebrating ? '#FB7185' : '#F472B6'}
            opacity={isHappy || isCelebrating ? 0.65 : 0.45}
          />
          <ellipse
            cx="172"
            cy="120"
            rx="10"
            ry="5.5"
            fill={isHappy || isCelebrating ? '#FB7185' : '#F472B6'}
            opacity={isHappy || isCelebrating ? 0.65 : 0.45}
          />

          {/* BIG EXPRESSIVE LED EYES */}
          {isPaused ? (
            <g stroke="#7DD3FC" strokeWidth="4.8" strokeLinecap="round" fill="none">
              <path d="M 90 103 Q 103 112 116 103" />
              <path d="M 144 103 Q 157 112 170 103" />
            </g>
          ) : isHappy || isCelebrating ? (
            /* Joyful smiling arc LED eyes (^ ^) */
            <g stroke="#FEF08A" strokeWidth="5.2" strokeLinecap="round" fill="none">
              <path d="M 90 104 Q 103 88 116 104" />
              <path d="M 144 104 Q 157 88 170 104" />
            </g>
          ) : isBlinking ? (
            <g stroke="#7DD3FC" strokeWidth="4.6" strokeLinecap="round" fill="none">
              <path d="M 90 101 Q 103 94 116 101" />
              <path d="M 144 101 Q 157 94 170 101" />
            </g>
          ) : (
            /* Luminous Big LED Eyes with dynamic gaze */
            <g>
              {/* Left Eye */}
              <circle cx="103" cy="100" r="16.5" fill="url(#susanLedCyan)" />
              <circle
                cx={isThinking ? 106 : 103}
                cy={isThinking ? 96 : 100}
                r="11.5"
                fill="#0C4A6E"
              />
              <circle
                cx={isThinking ? 106 : 103}
                cy={isThinking ? 96 : 100}
                r="8.5"
                fill="#38BDF8"
              />
              <circle cx={isThinking ? 101 : 97.5} cy={isThinking ? 90 : 94} r="4.8" fill="#FFFFFF" />
              <circle cx="109" cy="105" r="2.3" fill="#FFFFFF" opacity="0.9" />

              {/* Right Eye */}
              <circle cx="157" cy="100" r="16.5" fill="url(#susanLedCyan)" />
              <circle
                cx={isThinking ? 160 : 157}
                cy={isThinking ? 96 : 100}
                r="11.5"
                fill="#0C4A6E"
              />
              <circle
                cx={isThinking ? 160 : 157}
                cy={isThinking ? 96 : 100}
                r="8.5"
                fill="#38BDF8"
              />
              <circle cx={isThinking ? 155 : 151.5} cy={isThinking ? 90 : 94} r="4.8" fill="#FFFFFF" />
              <circle cx="163" cy="105" r="2.3" fill="#FFFFFF" opacity="0.9" />
            </g>
          )}

          {/* Expressive Soft Eyebrows */}
          {!isPaused && !isHappy && !isCelebrating && (
            <g stroke="#BAE6FD" strokeWidth="2.8" strokeLinecap="round" fill="none" opacity="0.9">
              <path
                d={
                  isListening
                    ? 'M 91 79 Q 103 73 114 78'
                    : isEncouraging
                      ? 'M 91 82 Q 103 76 114 80'
                      : 'M 92 81 Q 103 77 114 80'
                }
              />
              <path
                d={
                  isListening
                    ? 'M 146 78 Q 157 73 169 79'
                    : isEncouraging
                      ? 'M 146 80 Q 157 76 169 82'
                      : 'M 146 80 Q 157 77 168 81'
                }
              />
            </g>
          )}

          {/* DYNAMIC EXPRESSIVE LED MOUTH */}
          {isSpeaking ? (
            <path
              d={`M 114 125 Q 130 ${128 + mouthOpen} 146 125 Q 130 ${124 - Math.min(3, mouthOpen * 0.15)} 114 125 Z`}
              fill="#7DD3FC"
              stroke="#E0F2FE"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          ) : isCelebrating || isHappy ? (
            <path
              d="M 112 122 Q 130 140 148 122 Z"
              fill="#FEF08A"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          ) : isThinking ? (
            <path
              d="M 121 127 Q 130 124 139 127"
              fill="none"
              stroke="#7DD3FC"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          ) : isPaused ? (
            <path
              d="M 122 127 Q 130 131 138 127"
              fill="none"
              stroke="#7DD3FC"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M 114 124 Q 130 137 146 124"
              fill="none"
              stroke={isEncouraging ? '#FDE68A' : '#7DD3FC'}
              strokeWidth="4"
              strokeLinecap="round"
            />
          )}
        </g>
      </svg>
    </div>
  );
}
