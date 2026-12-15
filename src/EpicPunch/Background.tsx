import { AbsoluteFill, useCurrentFrame } from "remotion";

const INK = "#06060b";

const BUILDINGS = [
  { x: 0, w: 96, h: 200, tone: "#101627", lit: 0 },
  { x: 96, w: 74, h: 150, tone: "#0d1220", lit: 1 },
  { x: 170, w: 88, h: 244, tone: "#121a2c", lit: 0 },
  { x: 258, w: 64, h: 168, tone: "#0e1422", lit: 0 },
  { x: 322, w: 104, h: 214, tone: "#111828", lit: 1 },
  { x: 426, w: 70, h: 138, tone: "#0c111d", lit: 0 },
  { x: 496, w: 92, h: 250, tone: "#131b2e", lit: 0 },
  { x: 588, w: 76, h: 178, tone: "#0e1424", lit: 0 },
  { x: 664, w: 110, h: 226, tone: "#101728", lit: 1 },
  { x: 774, w: 86, h: 158, tone: "#0d1220", lit: 0 },
  { x: 860, w: 96, h: 246, tone: "#121a2c", lit: 0 },
  { x: 956, w: 78, h: 196, tone: "#0e1422", lit: 0 },
  { x: 1034, w: 120, h: 232, tone: "#111828", lit: 1 },
  { x: 1154, w: 126, h: 174, tone: "#0c111d", lit: 0 },
];

const Windows: React.FC<{ x: number; w: number; top: number }> = ({ x, w, top }) => {
  return (
    <g fill="#f0c887">
      {new Array(6).fill(0).map((_, row) =>
        new Array(3).fill(0).map((__, col) => (
          <rect
            key={`${row}-${col}`}
            x={x + 10 + col * ((w - 20) / 3)}
            y={top + 16 + row * 24}
            width={6}
            height={9}
            opacity={((row * 5 + col * 3) % 7) / 10}
          />
        )),
      )}
    </g>
  );
};

const NeonSign: React.FC = () => {
  const frame = useCurrentFrame();
  const flicker = 0.82 + Math.abs(Math.sin(frame / 2.1)) * 0.18;

  return (
    <g opacity={flicker}>
      <circle cx={1096} cy={280} r={190} fill="url(#neonGlow)" />
      <rect x={1042} y={172} width={108} height={216} rx={10} fill="#130a11" stroke={INK} strokeWidth={6} />
      <rect x={1052} y={182} width={88} height={196} rx={6} fill="none" stroke="#ff3b6b" strokeWidth={2} opacity={0.6} />
      {["F", "I", "G", "H", "T"].map((letter, i) => (
        <g key={letter}>
          <text
            x={1096}
            y={224 + i * 40}
            textAnchor="middle"
            fontFamily='"Arial Black", Impact, sans-serif'
            fontSize={38}
            fill="#ff3b6b"
            stroke="#ff3b6b"
            strokeWidth={9}
            opacity={0.16}
          >
            {letter}
          </text>
          <text
            x={1096}
            y={224 + i * 40}
            textAnchor="middle"
            fontFamily='"Arial Black", Impact, sans-serif'
            fontSize={38}
            fill="#ffe3ec"
            stroke="#ff9ab6"
            strokeWidth={2.5}
          >
            {letter}
          </text>
        </g>
      ))}
    </g>
  );
};

export const Background: React.FC<{ pan: number }> = ({ pan }) => {
  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #0d1224 0%, #16203a 32%, #101828 58%, #070911 82%, #05060c 100%)",
      }}
    >
      {/* Far layer: sky, moon and stars */}
      <div style={{ position: "absolute", inset: 0, translate: `${pan * -0.68}px 0px` }}>
        <svg width={1280} height={720} viewBox="0 0 1280 720">
          <circle cx={262} cy={148} r={86} fill="#cfe0ff" opacity={0.08} />
          <circle cx={262} cy={148} r={54} fill="#e7efff" opacity={0.16} />
          <circle cx={262} cy={148} r={46} fill="#f4f8ff" opacity={0.1} />
          {new Array(46).fill(0).map((_, i) => (
            <circle
              key={i}
              cx={(i * 137.3) % 1280}
              cy={((i * 61.7) % 360) + 12}
              r={i % 6 === 0 ? 1.9 : 1}
              fill="#c9d8ff"
              opacity={0.12 + (i % 4) * 0.1}
            />
          ))}
        </svg>
      </div>

      {/* Mid layer: distant skyline */}
      <div style={{ position: "absolute", inset: 0, translate: `${pan * -0.5}px 0px` }}>
        <svg width={1280} height={720} viewBox="0 0 1280 720">
          {BUILDINGS.map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={585 - b.h} width={b.w} height={b.h} fill={b.tone} />
              <rect x={b.x} y={585 - b.h} width={b.w} height={5} fill="#26324c" opacity={0.55} />
              {b.lit ? <Windows x={b.x} w={b.w} top={585 - b.h} /> : null}
            </g>
          ))}
          <rect x={0} y={560} width={1280} height={36} fill="#0b0f1a" opacity={0.85} />
        </svg>
      </div>

      {/* Near layer: alley wall, neon sign, ground */}
      <div style={{ position: "absolute", inset: 0, translate: `${pan * -0.12}px 0px` }}>
        <svg width={1280} height={720} viewBox="0 0 1280 720">
          <defs>
            <radialGradient id="neonGlow">
              <stop offset="0%" stopColor="#ff2e63" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#ff2e63" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#ff2e63" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff7a9c" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ff7a9c" stopOpacity="0" />
            </linearGradient>
            <pattern id="brick" width={64} height={28} patternUnits="userSpaceOnUse">
              <path
                d="M0 0 H64 M0 14 H64 M0 0 V14 M32 14 V28"
                stroke="#1a1117"
                strokeWidth={2.4}
                fill="none"
                opacity={0.9}
              />
            </pattern>
            <pattern id="chain" width={30} height={30} patternUnits="userSpaceOnUse">
              <path d="M0 0 L30 30 M30 0 L0 30" stroke="#8fa0c4" strokeWidth={2} fill="none" opacity={0.75} />
            </pattern>
          </defs>

          {/* Brick wall */}
          <rect x={812} y={138} width={468} height={447} fill="#2b1c25" />
          <rect x={812} y={138} width={468} height={447} fill="url(#brick)" opacity={0.75} />
          <rect x={812} y={138} width={468} height={10} fill="#3d2b35" stroke={INK} strokeWidth={4} />
          <rect x={806} y={138} width={10} height={447} fill="#20151d" />

          {/* Light spill on the wall */}
          <polygon points="1042,330 964,585 1160,585" fill="url(#beam)" opacity={0.5} />
          <NeonSign />

          {/* Ground */}
          <rect x={0} y={585} width={1280} height={135} fill="#0a0c14" />
          <rect x={0} y={585} width={1280} height={5} fill="#2a3550" opacity={0.6} />
          <ellipse cx={520} cy={640} rx={210} ry={20} fill="#1b2440" opacity={0.5} />
          <ellipse cx={520} cy={638} rx={120} ry={9} fill="#2b3a63" opacity={0.35} />
          {new Array(5).fill(0).map((_, i) => (
            <rect key={i} x={0} y={608 + i * 22} width={1280} height={2} fill="#1c2537" opacity={0.5} />
          ))}
          <rect x={0} y={585} width={1280} height={2} fill="#000000" opacity={0.6} />
        </svg>
      </div>

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 44%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.45) 72%, rgba(0,0,0,0.82) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

export const Fence: React.FC<{ pan: number }> = ({ pan }) => {
  return (
    <div style={{ position: "absolute", inset: 0, translate: `${pan * 0.35}px 0px` }}>
      <svg width={1280} height={720} viewBox="0 0 1280 720">
        <g opacity={0.5}>
          <rect x={-6} y={238} width={268} height={482} fill="url(#chain)" />
          <rect x={-6} y={238} width={268} height={482} fill="none" stroke="#9aabc9" strokeWidth={4} opacity={0.7} />
        </g>
        <rect x={252} y={214} width={22} height={506} fill="#0d1220" stroke={INK} strokeWidth={5} />
        <rect x={-10} y={214} width={20} height={506} fill="#0d1220" stroke={INK} strokeWidth={5} />
        <rect x={-10} y={214} width={282} height={14} fill="#0d1220" stroke={INK} strokeWidth={5} />
      </svg>
    </div>
  );
};
