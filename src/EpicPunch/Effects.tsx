import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const INK = "#06060b";

export const IMPACT_X = 863;
export const IMPACT_Y = 385;

const makeStar = (outer: number, inner: number, spikes: number, jitter: number) => {
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer * (1 - ((i * 7) % 5) * jitter) : inner;
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(" ");
};

const STAR = makeStar(96, 34, 16, 0.06);
const STAR_SOFT = makeStar(124, 52, 20, 0.05);

const SPARKS = new Array(24).fill(0).map((_, i) => {
  const angle = (i / 24) * Math.PI * 2 + (i % 3) * 0.14;
  return {
    dx: Math.cos(angle),
    dy: Math.sin(angle),
    dist: 96 + ((i * 43) % 110),
    len: 12 + (i % 4) * 7,
    width: 3 + (i % 3) * 2,
  };
});

export const Impact: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < 56 || frame > 112) {
    return null;
  }

  const punch = spring({ frame: frame - 56, fps, config: { damping: 11, mass: 0.5, stiffness: 130 } });
  const fade = interpolate(frame, [56, 64, 74, 88], [1, 1, 0.5, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // The burst pops big, then collapses fast so the flight stays readable.
  const burstScale =
    (0.25 + punch * 0.95) *
    interpolate(frame, [62, 100], [1, 0.34], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.4, 0, 0.9, 1),
    });

  return (
    <svg
      width={1280}
      height={720}
      viewBox="0 0 1280 720"
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
    >
      <g transform={`translate(${IMPACT_X} ${IMPACT_Y})`}>
        {/* Rays behind the burst */}
        <g stroke="#ffffff" strokeLinecap="round" opacity={fade * 0.5}>
          {SPARKS.map((s, i) => (
            <line
              key={i}
              x1={s.dx * 96}
              y1={s.dy * 96}
              x2={s.dx * (96 + s.len * 3.4 * punch)}
              y2={s.dy * (96 + s.len * 3.4 * punch)}
              strokeWidth={3}
            />
          ))}
        </g>

        {/* Starburst */}
        <g transform={`rotate(${interpolate(frame, [56, 90], [-10, 8])} ) scale(${burstScale})`} opacity={fade}>
          <polygon points={STAR_SOFT} fill="#a8202f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <polygon points={STAR} fill="#ffffff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <polygon points={makeStar(46, 18, 10, 0.05)} fill="#ffe9ee" />
        </g>

        {/* Shockwave rings */}
        {[0, 5, 10].map((delay) => {
          const p = spring({ frame: frame - 56 - delay, fps, config: { damping: 18, mass: 0.6 } });
          const ringFade = interpolate(frame, [56 + delay, 66 + delay, 82 + delay], [0.95, 0.5, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <circle
              key={delay}
              r={26 + p * 150}
              fill="none"
              stroke="#ffffff"
              strokeWidth={Math.max(2, 12 - p * 9)}
              opacity={ringFade}
            />
          );
        })}

        {/* Sparks */}
        <g opacity={fade}>
          {SPARKS.map((s, i) => {
            const p = spring({
              frame: frame - 56 - (i % 4),
              fps,
              config: { damping: 13, mass: 0.45, stiffness: 150 },
            });
            const x = s.dx * s.dist * p;
            const y = s.dy * s.dist * p + 26 * p * p;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${(Math.atan2(s.dy, s.dx) * 180) / Math.PI})`}>
                <rect x={0} y={-s.width / 2 - 2} width={s.len} height={s.width + 4} rx={2} fill={INK} />
                <rect x={1} y={-s.width / 2} width={s.len - 2} height={s.width} rx={1} fill="#ffffff" />
              </g>
            );
          })}
        </g>
      </g>
    </svg>
  );
};

export const CrashDust: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < 96 || frame > 190) {
    return null;
  }

  const p = spring({ frame: frame - 96, fps, config: { damping: 20, mass: 1 } });
  const fade = interpolate(frame, [96, 112, 160, 190], [0, 0.55, 0.35, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <svg
      width={1280}
      height={720}
      viewBox="0 0 1280 720"
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
    >
      <g opacity={fade} fill="#cfc9c4">
        <circle cx={1046} cy={566} r={16 + p * 22} opacity={0.34} />
        <circle cx={1092} cy={574} r={12 + p * 17} opacity={0.28} />
        <circle cx={1000} cy={578} r={13 + p * 19} opacity={0.26} />
        <circle cx={1128} cy={584} r={9 + p * 12} opacity={0.2} />
        <circle cx={962} cy={590} r={8 + p * 10} opacity={0.18} />
      </g>
      <g fill="#2a2f3d" opacity={fade * 0.9}>
        {new Array(10).fill(0).map((_, i) => {
          const dx = (i % 5) * 22 - 44;
          const up = 30 + ((i * 29) % 60);
          return (
            <rect
              key={i}
              x={1010 + dx + p * dx * 2.2}
              y={556 - up * p + p * p * 40}
              width={7 + (i % 3) * 4}
              height={7 + (i % 2) * 5}
              transform={`rotate(${p * (i % 2 === 0 ? 140 : -160)} ${1010 + dx} ${556 - up * p})`}
            />
          );
        })}
      </g>
      <rect x={1010} y={594} width={p * 170} height={5} fill="#ffffff" opacity={fade * 0.35} />
    </svg>
  );
};

export const DashRays: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = interpolate(frame, [36, 46, 54, 60], [0, 0.5, 0.75, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (opacity <= 0) {
    return null;
  }

  const pull = spring({ frame: frame - 36, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
      <svg width={1280} height={720} viewBox="0 0 1280 720">
        {new Array(26).fill(0).map((_, i) => {
          const a = (i / 26) * Math.PI * 2;
          const inner = 300 + (1 - pull) * 220;
          const outer = 760 + (i % 3) * 90;
          return (
            <line
              key={i}
              x1={640 + Math.cos(a) * inner}
              y1={360 + Math.sin(a) * inner * 0.72}
              x2={640 + Math.cos(a) * outer}
              y2={360 + Math.sin(a) * outer * 0.72}
              stroke="#ffffff"
              strokeWidth={i % 4 === 0 ? 5 : 2}
              opacity={0.5}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const KO: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame: frame - 154, fps, config: { damping: 11, mass: 0.6, stiffness: 120 } });
  const fade = interpolate(frame, [214, 238], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lift = interpolate(frame, [214, 238], [0, -24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.7, 0),
  });

  if (frame < 154) {
    return null;
  }

  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center" }}>
      <div
        style={{
          translate: `0px ${lift}px`,
          marginTop: 54,
          scale: 0.4 + pop * 0.6,
          opacity: fade,
          rotate: `${(1 - Math.min(1, pop)) * -12}deg`,
          fontFamily: '"Arial Black", Impact, system-ui, sans-serif',
          fontSize: 150,
          fontWeight: 900,
          letterSpacing: "-0.02em",
          color: "#ffffff",
          WebkitTextStroke: "0px",
          textShadow:
            "6px 0 0 #06060b, -6px 0 0 #06060b, 0 6px 0 #06060b, 0 -6px 0 #06060b, 6px 6px 0 #06060b, -6px 6px 0 #06060b, 6px -6px 0 #06060b, -6px -6px 0 #06060b, 16px 18px 0 #a8202f",
        }}
      >
        K.O.
      </div>
    </AbsoluteFill>
  );
};
