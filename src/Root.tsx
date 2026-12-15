import { AbsoluteFill, Composition, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EpicPunch } from "./EpicPunch";
import { Scene1 } from "./Scene1";

const INK = "#06060b";

// Fixed joint pivots in the character's 300x360 local space.
const J = {
  shoulderBack: { x: 126, y: 154 },
  shoulderFront: { x: 174, y: 154 },
  hipBack: { x: 140, y: 218 },
  hipFront: { x: 160, y: 218 },
};

const Limb: React.FC<{
  x: number;
  y: number;
  upper: number;
  lower: number;
  width: number;
  color: string;
  hand?: number;
  foot?: boolean;
}> = ({ x, y, upper, lower, width, color, hand, foot }) => {
  return (
    <g transform={`translate(${x} ${y}) rotate(${upper})`}>
      <line x1={0} y1={0} x2={0} y2={54} stroke={INK} strokeWidth={width + 12} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={54} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <g transform={`translate(0 54) rotate(${lower - upper})`}>
        <line x1={0} y1={0} x2={0} y2={54} stroke={INK} strokeWidth={width + 12} strokeLinecap="round" />
        <line x1={0} y1={0} x2={0} y2={54} stroke={color} strokeWidth={width} strokeLinecap="round" />
        {hand ? <circle cx={0} cy={54} r={hand} fill={color} stroke={INK} strokeWidth={7} /> : null}
        {foot ? <ellipse cx={5} cy={57} rx={18} ry={8.5} fill={color} stroke={INK} strokeWidth={6} /> : null}
      </g>
    </g>
  );
};

type Pose = {
  hair?: string;
  torso: number;
  head: number;
  guardUpper: number;
  guardLower: number;
  punchUpper: number;
  punchLower: number;
  backThigh: number;
  backShin: number;
  frontThigh: number;
  frontShin: number;
};

export const MainCharacter: React.FC<Pose> = (p) => {
  return (
    <svg viewBox="0 0 300 360" width={300} height={360} style={{ overflow: "visible" }}>
      <ellipse cx={150} cy={346} rx={72} ry={10} fill="#000000" opacity={0.45} />
      <g transform={`rotate(${p.torso} 150 215)`}>
        <Limb x={J.hipBack.x} y={J.hipBack.y} upper={p.backThigh} lower={p.backShin} width={20} color="#dfe6f5" foot />
        <Limb x={J.hipFront.x} y={J.hipFront.y} upper={p.frontThigh} lower={p.frontShin} width={20} color="#f4f7ff" foot />
        <Limb x={J.shoulderBack.x} y={J.shoulderBack.y} upper={p.guardUpper} lower={p.guardLower} width={16} color="#e9eefb" hand={12} />

        <ellipse cx={150} cy={136} rx={38} ry={22} fill="#eef2fb" stroke={INK} strokeWidth={7} />
        <path
          d="M 112 140 C 100 176 112 204 124 224 L 176 224 C 188 204 200 176 188 140 Z"
          fill="#ffffff"
          stroke={INK}
          strokeWidth={8}
          strokeLinejoin="round"
        />
        <rect x={140} y={116} width={20} height={26} fill="#ffffff" stroke={INK} strokeWidth={7} />

        <g transform={`rotate(${p.head} 150 126)`}>
          <circle cx={150} cy={92} r={34} fill="#ffffff" stroke={INK} strokeWidth={8} />
          <path
            d="M 118 80 L 100 44 L 122 58 L 118 24 L 140 52 L 150 16 L 162 52 L 180 32 L 176 62 L 194 56 L 178 84 Z"
            fill={p.hair ?? "#ffffff"}
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path d="M 134 76 L 158 84" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <path d="M 166 84 L 188 74" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <ellipse cx={150} cy={94} rx={7.5} ry={9} fill={INK} />
          <ellipse cx={172} cy={94} rx={7.5} ry={9} fill={INK} />
          <path d="M 150 118 Q 162 122 172 114" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>

        <g transform={`translate(${J.shoulderFront.x} ${J.shoulderFront.y}) rotate(${p.punchUpper})`}>
          <line x1={0} y1={0} x2={0} y2={54} stroke={INK} strokeWidth={28} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={54} stroke="#ffffff" strokeWidth={16} strokeLinecap="round" />
          <circle cx={0} cy={0} r={11} fill="#ffffff" stroke={INK} strokeWidth={6} />
          <g transform={`translate(0 54) rotate(${p.punchLower - p.punchUpper})`}>
            <line x1={0} y1={0} x2={0} y2={54} stroke={INK} strokeWidth={28} strokeLinecap="round" />
            <line x1={0} y1={0} x2={0} y2={54} stroke="#ffffff" strokeWidth={16} strokeLinecap="round" />
            <circle cx={0} cy={0} r={10} fill="#ffffff" stroke={INK} strokeWidth={6} />
            <circle cx={0} cy={56} r={15} fill="#ffffff" stroke={INK} strokeWidth={7} />
          </g>
        </g>
      </g>
    </svg>
  );
};

const MainCharacterScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Two spring punches in the loop, plus idle breathing and a head sway.
  const jab = spring({ frame: frame - 10, fps, config: { damping: 12, mass: 0.6 } });
  const cross = spring({ frame: frame - 58, fps, config: { damping: 12, mass: 0.6 } });
  const punch = Math.max(jab, cross);
  const breathe = Math.sin(frame / 14);

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 38%, #2a3354 0%, #131728 46%, #05060c 100%)",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          translate: "0px -18px",
          scale: interpolate(frame, [0, durationInFrames], [1, 1.08], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            output: "perceptual-scale",
          }),
        }}
      >
        <MainCharacter
          torso={breathe * 2 + punch * 12}
          head={-breathe * 1.5 - punch * 4}
          guardUpper={-34 - breathe * 3 - punch * 6}
          guardLower={-84 - breathe * 4 - punch * 20}
          punchUpper={26 - punch * 149}
          punchLower={150 - punch * 258}
          backThigh={8 + punch * 14}
          backShin={-8 - punch * 8}
          frontThigh={-8 - punch * 8}
          frontShin={-16 - punch * 26}
        />
      </div>
    </AbsoluteFill>
  );
};

const SlapScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hit = spring({ frame: frame - 28, fps, config: { damping: 10, mass: 0.6 } });

  // One continuous keyframe path per joint, so the arm never snaps backwards.
  const ease = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.spring({ damping: 18 }) } as const;

  const armUpper = interpolate(frame, [0, 10, 22, 27, 34, 52, 84], [10, 58, 64, -110, -110, -34, 10], ease);
  const armLower = interpolate(frame, [0, 10, 22, 27, 34, 52, 84], [140, 166, 170, -110, -110, 16, 140], ease);
  const otherUpper = interpolate(frame, [0, 22, 28, 52, 84], [-34, -40, -20, -30, -34], ease);
  const otherLower = interpolate(frame, [0, 22, 28, 52, 84], [-84, -92, -70, -80, -84], ease);
  const torso = interpolate(frame, [0, 10, 22, 28, 40, 84], [0, -4, -6, 10, 7, 0], ease);
  const head = interpolate(frame, [0, 22, 27, 32, 84], [0, -3, 7, 4, 0], ease);
  const step = interpolate(frame, [0, 22, 28, 84], [0, -4, 26, 30], ease);

  const hitTorso = interpolate(frame, [0, 20, 27, 30, 44, 84], [-3, -4, 4, -22, -16, -3], ease);
  const hitHead = interpolate(frame, [0, 26, 28, 34, 46, 84], [0, 0, -32, -38, -20, -4], ease);
  const hitPush = interpolate(frame, [0, 28, 46, 84], [0, 54, 58, 60], ease);
  const mark = interpolate(frame, [28, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const shake = frame > 28 && frame < 44 ? Math.sin(frame * 2.4) * Math.max(0, 9 - (frame - 28) * 0.7) : 0;

  const arc = interpolate(frame, [20, 25, 32, 46], [0, 0.75, 0.55, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #232b4a 0%, #161c31 44%, #0a0d18 100%)" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 34%, rgba(164,182,255,0.28) 0%, rgba(120,140,220,0.08) 34%, rgba(0,0,0,0) 62%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          scale: 1.35,
          transformOrigin: "50% 62%",
          translate: `${shake}px 0px`,
        }}
      >
        {/* Floor */}
        <div style={{ position: "absolute", left: -200, right: -200, top: 596, bottom: -400, background: "#0a0d16" }} />
        <div style={{ position: "absolute", left: -200, right: -200, top: 594, height: 4, background: "#2c3654" }} />
      {/* Red haired slapper */}
      <div style={{ position: "absolute", left: 360, top: 245, translate: `${step}px 0px` }}>
        <MainCharacter
          hair="#d9382a"
          torso={torso}
          head={head}
          guardUpper={otherUpper}
          guardLower={otherLower}
          punchUpper={armUpper}
          punchLower={armLower}
          backThigh={interpolate(frame, [0, 22, 28, 84], [8, 6, 14, 12], ease)}
          backShin={interpolate(frame, [0, 22, 28, 84], [-8, -8, -12, -10], ease)}
          frontThigh={interpolate(frame, [0, 22, 28, 84], [-8, -10, -16, -14], ease)}
          frontShin={interpolate(frame, [0, 22, 28, 84], [-16, -18, -24, -22], ease)}
        />
      </div>

      {/* Man being slapped, mirrored to face left */}
      <div
        style={{
          position: "absolute",
          left: 560,
          top: 245,
          scale: "-1 1",
          translate: `${hitPush}px 0px`,
        }}
      >
        <MainCharacter
          hair="#2f2420"
          torso={hitTorso}
          head={hitHead}
          guardUpper={interpolate(frame, [0, 26, 28, 44, 84], [-30, -30, 10, -8, -30], ease)}
          guardLower={interpolate(frame, [0, 26, 28, 44, 84], [-80, -80, -40, -60, -80], ease)}
          punchUpper={interpolate(frame, [0, 26, 28, 44, 84], [30, 30, 68, 50, 30], ease)}
          punchLower={interpolate(frame, [0, 26, 28, 44, 84], [140, 140, 116, 128, 140], ease)}
          backThigh={interpolate(frame, [0, 28, 44, 84], [8, 0, 4, 8], ease)}
          backShin={interpolate(frame, [0, 28, 44, 84], [-8, -4, -6, -8], ease)}
          frontThigh={interpolate(frame, [0, 28, 44, 84], [-8, -16, -12, -8], ease)}
          frontShin={interpolate(frame, [0, 28, 44, 84], [-16, -22, -18, -16], ease)}
        />
        <div style={{ position: "absolute", left: 150, top: 74, opacity: mark, scale: 0.7 + mark * 0.3 }}>
          <svg width={64} height={64} viewBox="0 0 64 64">
            <g stroke="#e5382a" strokeWidth={6} strokeLinecap="round">
              <line x1={16} y1={18} x2={46} y2={22} />
              <line x1={12} y1={30} x2={52} y2={32} />
              <line x1={14} y1={42} x2={48} y2={44} />
              <line x1={20} y1={50} x2={44} y2={52} />
            </g>
          </svg>
        </div>
      </div>

      {/* Impact burst + slap text */}
      <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: "absolute", inset: 0 }}>
        <g
          transform="translate(672 364)"
          opacity={interpolate(frame, [28, 30, 48, 66], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        >
          <g transform={`scale(${0.3 + hit * 0.9})`}>
            {[0, 45, 90, 135].map((a) => (
              <line
                key={a}
                x1={-40}
                y1={0}
                x2={40}
                y2={0}
                stroke="#ffffff"
                strokeWidth={7}
                strokeLinecap="round"
                transform={`rotate(${a})`}
              />
            ))}
            <circle r={20} fill="#ffffff" stroke={INK} strokeWidth={6} />
          </g>
        </g>
      </svg>

      <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: "absolute", inset: 0 }}>
        <path
          d="M 470 300 C 560 236 660 262 700 356"
          fill="none"
          stroke="#ffffff"
          strokeWidth={12}
          strokeLinecap="round"
          opacity={arc * 0.45}
        />
      </svg>

      <div
        style={{
          position: "absolute",
          left: 700,
          top: 180,
          translate: `${hit * 12}px ${-40 - hit * 10}px`,
          scale: 0.5 + hit * 0.5,
          rotate: `${(1 - Math.min(1, hit)) * -14}deg`,
          opacity: interpolate(frame, [28, 30, 54, 70], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          fontFamily: '"Arial Black", Impact, system-ui, sans-serif',
          fontSize: 96,
          fontWeight: 900,
          color: "#ffffff",
          textShadow:
            "4px 0 0 #06060b, -4px 0 0 #06060b, 0 4px 0 #06060b, 0 -4px 0 #06060b, 8px 8px 0 #d9382a",
        }}
      >
        SLAP!
      </div>
      </div>

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 42%, rgba(0,0,0,0.5) 76%, rgba(0,0,0,0.85) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Scene1"
        component={Scene1}
        durationInFrames={450}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="EpicPunch"
        component={EpicPunch}
        durationInFrames={240}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="MainCharacter"
        component={MainCharacterScene}
        durationInFrames={120}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="RedHairSlap"
        component={SlapScene}
        durationInFrames={84}
        fps={24}
        width={1280}
        height={720}
      />
    </>
  );
};
