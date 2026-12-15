import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Background, Fence } from "./EpicPunch/Background";
import { Fighter, Rival } from "./EpicPunch/Characters";
import { CrashDust, DashRays, Impact, KO } from "./EpicPunch/Effects";

export const EpicPunch: React.FC = () => {
  const frame = useCurrentFrame();

  // Slow push-in, hard snap on the strike, pan right with the flying rival,
  // then a spring pull-back for the outro.
  const scale = interpolate(
    frame,
    [0, 35, 55, 95, 112, 150, 206, 240],
    [1, 1.06, 1.26, 1.26, 1.14, 1.14, 1.0, 1.015],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: [
        Easing.spring({ damping: 26 }),
        Easing.spring({ damping: 20 }),
        Easing.linear,
        Easing.spring({ damping: 24 }),
        Easing.linear,
        Easing.spring({ damping: 18 }),
        Easing.linear,
      ],
      output: "perceptual-scale",
    },
  );

  const pan = interpolate(frame, [0, 40, 55, 95, 150, 206, 240], [0, 12, -8, -124, -124, -44, -14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: [
      Easing.spring({ damping: 24 }),
      Easing.spring({ damping: 18 }),
      Easing.spring({ damping: 20 }),
      Easing.linear,
      Easing.spring({ damping: 18 }),
      Easing.spring({ damping: 22 }),
    ],
  });

  const camY = interpolate(frame, [0, 55, 95, 150, 206, 240], [0, -12, -4, -4, 0, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: [
      Easing.spring({ damping: 24 }),
      Easing.spring({ damping: 22 }),
      Easing.linear,
      Easing.spring({ damping: 20 }),
      Easing.spring({ damping: 22 }),
    ],
  });

  // Impact screen shake: a fast spring ring-out, only on the strike.
  const shakeAmp = interpolate(frame, [56, 57, 63, 74, 86], [0, 26, 13, 6, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shakeX = Math.sin(frame * 2.6) * shakeAmp;
  const shakeY = Math.cos(frame * 3.1) * shakeAmp * 0.72;

  const flash = interpolate(frame, [55, 56, 57, 59, 64], [0, 0.26, 0.14, 0.06, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#05060c", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          translate: `${pan + shakeX}px ${camY + shakeY}px`,
          scale,
          transformOrigin: "50% 50%",
        }}
      >
        <Background pan={pan} />
        <Rival />
        <Fighter />
        <Impact />
        <CrashDust />
        <Fence pan={pan} />
      </AbsoluteFill>

      <DashRays />

      <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: flash }} />

      <KO />
    </AbsoluteFill>
  );
};
