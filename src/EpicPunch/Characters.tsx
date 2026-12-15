import { Easing, interpolate, useCurrentFrame } from "remotion";

const INK = "#06060b";

const SPRING = { damping: 17, mass: 0.7 };
const SNAP = { damping: 12, mass: 0.5 };

/**
 * Exact joint positions, in each character's 300x360 local space.
 * Shoulders sit on the top corners of the torso, hips on the bottom corners.
 */
const JOINT = {
  shoulderBack: { x: 126, y: 154 },
  shoulderFront: { x: 174, y: 154 },
  hipBack: { x: 140, y: 218 },
  hipFront: { x: 160, y: 218 },
} as const;

const ARM = { upper: 54, lower: 54 } as const;
const LEG = { thigh: 62, shin: 62 } as const;

type LimbProps = {
  x: number;
  y: number;
  upper: number;
  lower: number;
  upperLen: number;
  lowerLen: number;
  width: number;
  color: string;
  hand?: number;
  handColor?: string;
  foot?: boolean;
  shoulderBall?: boolean;
};

/**
 * A two segment limb. The upper segment pivots on the joint passed in `x`/`y`.
 * The lower segment lives inside the upper group, so it follows the upper
 * segment and pivots on the elbow/knee at the end of it.
 */
const Limb: React.FC<LimbProps> = ({
  x,
  y,
  upper,
  lower,
  upperLen,
  lowerLen,
  width,
  color,
  hand,
  handColor,
  foot,
  shoulderBall,
}) => {
  const jointR = width * 0.46 + 1.5;

  return (
    <g transform={`translate(${x} ${y}) rotate(${upper})`}>
      {/* Upper segment */}
      <line x1={0} y1={0} x2={0} y2={upperLen} stroke={INK} strokeWidth={width + 12} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={upperLen} stroke={color} strokeWidth={width} strokeLinecap="round" />
      {shoulderBall ? <circle cx={0} cy={0} r={jointR + 1} fill={color} stroke={INK} strokeWidth={5} /> : null}

      {/* Lower segment, nested in the upper segment */}
      <g transform={`translate(0 ${upperLen}) rotate(${lower - upper})`}>
        <line x1={0} y1={0} x2={0} y2={lowerLen} stroke={INK} strokeWidth={width + 12} strokeLinecap="round" />
        <line x1={0} y1={0} x2={0} y2={lowerLen} stroke={color} strokeWidth={width} strokeLinecap="round" />
        <circle cx={0} cy={0} r={jointR} fill={color} stroke={INK} strokeWidth={5} />
        {hand ? (
          <circle cx={0} cy={lowerLen} r={hand} fill={handColor ?? color} stroke={INK} strokeWidth={7} />
        ) : null}
        {foot ? (
          <ellipse cx={5} cy={lowerLen + 3} rx={18} ry={8.5} fill={color} stroke={INK} strokeWidth={6} />
        ) : null}
      </g>
    </g>
  );
};

export const Fighter: React.FC = () => {
  const frame = useCurrentFrame();
  // Frames 56-59 hold the impact pose: the choreography freezes, the FX move.
  const t = frame < 60 ? Math.min(frame, 56) : frame;

  const lunge = interpolate(t, [36, 55], [0, 390], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 16, mass: 0.6 }),
  });

  const torso = interpolate(t, [0, 30, 40, 55, 95, 150, 200], [-4, -12, 4, 15, 12, 6, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });

  const backThigh = interpolate(t, [0, 26, 40, 55, 95, 112, 150], [8, 12, 16, 26, 24, 12, 10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });
  const backShin = interpolate(t, [0, 26, 55, 95, 112, 150], [-8, -14, 6, 4, -6, -6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });
  const frontThigh = interpolate(t, [0, 26, 55, 95, 112, 150], [-8, -12, -24, -22, -10, -8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });
  const frontShin = interpolate(t, [0, 26, 55, 95, 112, 150], [-16, -20, -34, -30, -18, -14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });

  const guardUpper = interpolate(t, [0, 30, 44, 56, 95, 150], [-34, -42, -46, -22, -26, -30], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });
  const guardLower = interpolate(t, [0, 30, 44, 56, 95, 150], [-84, -96, -100, -58, -62, -66], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });

  // The punching arm: cocked back, then driven up into the jaw.
  const punchUpper = interpolate(t, [0, 30, 44, 52, 56, 95, 120, 150], [26, 36, 18, -60, -123, -122, -22, -16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SNAP),
  });
  const punchLower = interpolate(t, [0, 30, 44, 52, 56, 95, 120, 150], [150, 164, 130, -30, -108, -107, -66, -56], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SNAP),
  });

  const fistShake =
    (t > 150 ? Math.sin((t - 150) / 3.4) * 7 : 0) *
    interpolate(t, [150, 162, 196, 220], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  const pant =
    Math.max(0, Math.sin((t - 96) / 3.2)) *
    interpolate(t, [96, 112, 145, 165], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  const dip = Math.sin(t / 12) * 2 - pant * 4;

  const dashFade = interpolate(t, [34, 42, 56, 64], [0, 0.85, 0.7, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const energyFade = interpolate(t, [0, 6, 30, 52, 56], [0, 1, 1, 0.5, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 180,
        top: 245,
        width: 300,
        height: 360,
        translate: `${lunge}px ${dip}px`,
      }}
    >
      <svg viewBox="0 0 300 360" width={300} height={360} style={{ overflow: "visible" }}>
        <g stroke="#dce6ff" strokeLinecap="round" opacity={dashFade}>
          <line x1={-300} y1={188} x2={-40} y2={188} strokeWidth={7} opacity={0.4} />
          <line x1={-270} y1={224} x2={-70} y2={224} strokeWidth={5} opacity={0.3} />
          <line x1={-330} y1={258} x2={-30} y2={258} strokeWidth={7} opacity={0.35} />
          <line x1={-250} y1={296} x2={-60} y2={296} strokeWidth={4} opacity={0.25} />
          <line x1={-310} y1={330} x2={-50} y2={330} strokeWidth={6} opacity={0.3} />
        </g>

        <ellipse cx={150} cy={346} rx={72} ry={10} fill="#000000" opacity={0.45} />

        <g transform={`rotate(${torso} 150 215)`}>
          {/* Legs: hips on the bottom corners of the torso */}
          <Limb
            x={JOINT.hipBack.x}
            y={JOINT.hipBack.y}
            upper={backThigh}
            lower={backShin}
            upperLen={LEG.thigh}
            lowerLen={LEG.shin}
            width={20}
            color="#dfe6f5"
            foot
          />
          <Limb
            x={JOINT.hipFront.x}
            y={JOINT.hipFront.y}
            upper={frontThigh}
            lower={frontShin}
            upperLen={LEG.thigh}
            lowerLen={LEG.shin}
            width={20}
            color="#f4f7ff"
            foot
          />

          {/* Far arm: shoulder on the top left of the torso */}
          <Limb
            x={JOINT.shoulderBack.x}
            y={JOINT.shoulderBack.y}
            upper={guardUpper}
            lower={guardLower}
            upperLen={ARM.upper}
            lowerLen={ARM.lower}
            width={16}
            color="#e9eefb"
            hand={12}
            handColor="#ffffff"
          />

          {/* Hood and torso */}
          <ellipse cx={150} cy={136} rx={38} ry={22} fill="#eef2fb" stroke={INK} strokeWidth={7} />
          <path
            d="M 112 140 C 100 176 112 204 124 224 L 176 224 C 188 204 200 176 188 140 Z"
            fill="#ffffff"
            stroke={INK}
            strokeWidth={8}
            strokeLinejoin="round"
          />
          <path d="M 150 146 L 150 216" stroke={INK} strokeWidth={4} opacity={0.5} />
          <path d="M 132 158 C 140 168 160 168 168 158" stroke={INK} strokeWidth={4} fill="none" opacity={0.45} />

          {/* Neck and head */}
          <rect x={140} y={116} width={20} height={26} fill="#ffffff" stroke={INK} strokeWidth={7} />
          <g transform={`rotate(${pant * -3} 150 126)`}>
            <circle cx={150} cy={92} r={34} fill="#ffffff" stroke={INK} strokeWidth={8} />
            <path
              d="M 118 80 L 100 44 L 122 58 L 118 24 L 140 52 L 150 16 L 162 52 L 180 32 L 176 62 L 194 56 L 178 84 Z"
              fill="#ffffff"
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

          {/* Near arm: shoulder on the top right of the torso, drawn over the body */}
          <g transform={`translate(${JOINT.shoulderFront.x} ${JOINT.shoulderFront.y}) rotate(${punchUpper})`}>
            <line x1={0} y1={0} x2={0} y2={ARM.upper} stroke={INK} strokeWidth={28} strokeLinecap="round" />
            <line x1={0} y1={0} x2={0} y2={ARM.upper} stroke="#ffffff" strokeWidth={16} strokeLinecap="round" />
            <circle cx={0} cy={0} r={11} fill="#ffffff" stroke={INK} strokeWidth={6} />

            <g transform={`translate(0 ${ARM.upper}) rotate(${punchLower - punchUpper + fistShake})`}>
              <line x1={0} y1={0} x2={0} y2={ARM.lower} stroke={INK} strokeWidth={28} strokeLinecap="round" />
              <line x1={0} y1={0} x2={0} y2={ARM.lower} stroke="#ffffff" strokeWidth={16} strokeLinecap="round" />
              <circle cx={0} cy={0} r={10} fill="#ffffff" stroke={INK} strokeWidth={6} />
              <circle cx={0} cy={ARM.lower + 2} r={15} fill="#ffffff" stroke={INK} strokeWidth={7} />
              <g
                stroke="#e6f0ff"
                strokeWidth={4}
                strokeLinecap="round"
                opacity={energyFade}
                transform={`translate(${Math.sin(t * 2.4) * 2} ${ARM.lower + 2 + Math.cos(t * 2.9) * 2})`}
              >
                <line x1={-34} y1={0} x2={-20} y2={0} />
                <line x1={20} y1={0} x2={34} y2={0} />
                <line x1={-28} y1={-22} x2={-16} y2={-12} />
                <line x1={16} y1={-12} x2={28} y2={-22} />
                <line x1={0} y1={-30} x2={0} y2={-18} />
                <line x1={-24} y1={20} x2={-14} y2={12} />
                <line x1={14} y1={12} x2={24} y2={20} />
              </g>
              <circle cx={0} cy={ARM.lower + 2} r={18} fill="none" stroke="#ffffff" strokeWidth={2} opacity={energyFade * 0.6} />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
};

export const Rival: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame < 60 ? Math.min(frame, 56) : frame;

  const shift = interpolate(t, [0, 34, 55, 60, 95], [0, -26, -32, -34, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });

  const fly = interpolate(t, [60, 95, 112, 128, 150], [0, 176, 190, 192, 192], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.2, 0.7, 0.3, 1),
  });

  const lift = interpolate(t, [0, 55, 60, 82, 96, 118, 140, 150], [0, 0, 0, -58, -24, 10, 58, 72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 20 }),
  });

  const tilt = interpolate(t, [0, 30, 55, 60, 78, 96, 112, 126, 140, 150], [0, -2, -3, 0, 30, 40, 68, 82, 86, 88], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 16 }),
  });

  const headTilt = interpolate(t, [0, 55, 56, 62, 90, 112, 150], [0, 0, 34, 36, 33, 8, 6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 14 }),
  });

  const guardUpper = interpolate(t, [0, 30, 55, 60, 80, 96, 112], [40, 48, 50, 118, 142, 128, 118], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });
  const guardLower = interpolate(t, [0, 30, 55, 60, 80, 96, 112], [124, 132, 134, 54, 26, 40, 46], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });

  const leanUpper = interpolate(t, [0, 30, 55, 60, 84, 100, 120], [-56, -44, -40, -104, -96, -86, -80], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });
  const leanLower = interpolate(t, [0, 30, 55, 60, 84, 100, 120], [-116, -100, -96, -44, -30, -20, -12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });

  const backThigh = interpolate(t, [0, 30, 55, 60, 84, 104, 124], [-8, -12, -14, -46, -34, -14, -8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });
  const backShin = interpolate(t, [0, 30, 55, 60, 84, 104, 124], [6, 10, 12, 26, 14, 18, 22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });
  const frontThigh = interpolate(t, [0, 30, 55, 60, 84, 104, 124], [8, 12, 14, 44, 36, 18, 12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });
  const frontShin = interpolate(t, [0, 30, 55, 60, 84, 104, 124], [16, 20, 22, 26, 20, 24, 28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring(SPRING),
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 740,
        top: 245,
        width: 300,
        height: 360,
        translate: `${shift + fly}px ${lift}px`,
        rotate: `${tilt}deg`,
        transformOrigin: "50% 62%",
      }}
    >
      <svg viewBox="0 0 300 360" width={300} height={360} style={{ overflow: "visible" }}>
        <ellipse cx={150} cy={346} rx={66} ry={9} fill="#000000" opacity={0.4} />

        <Limb
          x={JOINT.hipBack.x}
          y={JOINT.hipBack.y}
          upper={backThigh}
          lower={backShin}
          upperLen={LEG.thigh}
          lowerLen={LEG.shin}
          width={19}
          color="#1a1218"
          foot
        />
        <Limb
          x={JOINT.hipFront.x}
          y={JOINT.hipFront.y}
          upper={frontThigh}
          lower={frontShin}
          upperLen={LEG.thigh}
          lowerLen={LEG.shin}
          width={19}
          color="#221722"
          foot
        />

        <Limb
          x={JOINT.shoulderBack.x}
          y={JOINT.shoulderBack.y}
          upper={leanUpper}
          lower={leanLower}
          upperLen={ARM.upper}
          lowerLen={ARM.lower}
          width={15}
          color="#7d1626"
          hand={11}
          handColor="#e8ded6"
          shoulderBall
        />

        <path
          d="M 112 138 C 96 176 108 208 122 228 L 178 228 C 192 208 204 176 188 138 Z"
          fill="#a8202f"
          stroke={INK}
          strokeWidth={8}
          strokeLinejoin="round"
        />
        <path d="M 118 140 L 110 168 L 132 158 Z" fill="#7d1626" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 182 140 L 190 168 L 168 158 Z" fill="#7d1626" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 150 150 L 148 224" stroke={INK} strokeWidth={4} opacity={0.7} />
        <path d="M 122 190 C 138 200 162 200 178 190" stroke={INK} strokeWidth={4} fill="none" opacity={0.55} />

        <rect x={140} y={114} width={20} height={28} fill="#e8ded6" stroke={INK} strokeWidth={7} />
        <g transform={`rotate(${headTilt} 150 126)`}>
          <circle cx={150} cy={92} r={34} fill="#efe6df" stroke={INK} strokeWidth={8} />
          <path
            d="M 122 74 L 96 66 L 116 58 L 92 42 L 124 44 L 132 20 L 150 40 L 162 14 L 174 40 L 200 28 L 188 50 L 214 52 L 190 66 L 210 76 L 180 78 Z"
            fill="#160c12"
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <ellipse cx={126} cy={92} rx={11} ry={13} fill="#ffffff" stroke={INK} strokeWidth={4} />
          <ellipse cx={154} cy={92} rx={11} ry={13} fill="#ffffff" stroke={INK} strokeWidth={4} />
          <circle cx={124} cy={94} r={4.5} fill={INK} />
          <circle cx={152} cy={94} r={4.5} fill={INK} />
          <path d="M 112 72 L 136 76" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M 168 76 L 144 72" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={138} cy={116} rx={13} ry={10} fill="#2a0a10" stroke={INK} strokeWidth={5} />
        </g>

        <Limb
          x={JOINT.shoulderFront.x}
          y={JOINT.shoulderFront.y}
          upper={guardUpper}
          lower={guardLower}
          upperLen={ARM.upper}
          lowerLen={ARM.lower}
          width={15}
          color="#a8202f"
          hand={11}
          handColor="#e8ded6"
          shoulderBall
        />
      </svg>
    </div>
  );
};
