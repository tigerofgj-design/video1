import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const BLINK_FRAMES = [34, 122, 178, 246, 322, 404];

/**
 * The layout is authored for 1920x1080 and scaled to the real composition
 * size, so the framing stays the same at any resolution.
 */
const DesignStage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        width: 1920,
        height: 1080,
        scale: width / 1920,
        transformOrigin: "0px 0px",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Slow push-in of the whole frame. Everything inside gets the camera move.
 */
const CameraRig: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        scale: interpolate(frame, [0, durationInFrames], [1, 1.16], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.33, 0, 0.67, 1),
          output: "perceptual-scale",
        }),
        transformOrigin: "50% 46%",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Dark, moody backdrop with a soft stage light and slow drifting dust.
 */
const MoodBackground: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 40%, #2b3356 0%, #191d33 38%, #0b0d18 72%, #04050a 100%)",
      }}
    >
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 46%, rgba(150,176,255,0.34) 0%, rgba(120,144,255,0.12) 34%, rgba(120,144,255,0) 62%)",
          opacity: interpolate(frame, [0, 60], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      />
      {new Array(16).fill(0).map((_, i) => {
        const seed = i * 137.5;
        const x = ((seed * 7) % 100) / 100;
        const y = ((seed * 3.1) % 100) / 100;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x * 100}%`,
              top: `${y * 100}%`,
              width: 3 + (i % 3) * 2,
              height: 3 + (i % 3) * 2,
              borderRadius: "50%",
              background: "#ffffff",
              opacity: interpolate(
                frame,
                [0, 60, 240, 450],
                [0, 0.12 + (i % 4) * 0.06, 0.3, 0.08],
              ),
              translate: `0px ${Math.sin(frame / 40 + i) * 26}px`,
              filter: "blur(0.5px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Clean 2D ink character: pure white body, sharp black outlines,
 * spring-driven arms, blinking eyes and a talking mouth.
 */
const Character: React.FC = () => {
  const frame = useCurrentFrame();

  // Every blink multiplies the eye height, so overlapping blinks stay smooth.
  const eyeOpen = BLINK_FRAMES.reduce(
    (open, blinkAt) =>
      open *
      interpolate(frame, [blinkAt, blinkAt + 3, blinkAt + 7], [1, 0.06, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    1,
  );

  const talk = Math.abs(Math.sin(frame / 2.4));

  const leftArm = interpolate(
    frame,
    [18, 62, 104, 154, 212, 258, 300, 348, 404],
    [10, 82, 78, 12, 12, 76, 44, 76, 12],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.spring({ damping: 15 }),
    },
  );

  const rightArm = interpolate(
    frame,
    [0, 46, 96, 146, 204, 246, 292, 340, 408],
    [12, 78, 38, 12, 12, 72, 30, 74, 14],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.spring({ damping: 15 }),
    },
  );

  return (
    <Interactive.Div
      name="Character"
      style={{
        position: "absolute",
        left: "50%",
        top: "40%",
        width: 1000,
        height: 780,
        translate: "-50% -50% 0px",
        scale: interpolate(frame, [0, 26], [0.86, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.spring({ damping: 14 }),
          output: "perceptual-scale",
        }),
        opacity: interpolate(frame, [0, 14], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      <svg viewBox="-200 0 1000 780" width="100%" height="100%">
        <g transform={`translate(0 ${Math.sin(frame / 22) * 9})`}>
          <ellipse cx="300" cy="748" rx="168" ry="16" fill="#000000" opacity="0.3" />

          {/* Arms sit behind the body, so the shoulders stay hidden. */}
          <g transform={`translate(142 432) rotate(${leftArm})`}>
            <path
              d="M0 0 C -14 58 -26 110 -44 158"
              fill="none"
              stroke="#06060b"
              strokeWidth="48"
              strokeLinecap="round"
            />
            <path
              d="M0 0 C -14 58 -26 110 -44 158"
              fill="none"
              stroke="#ffffff"
              strokeWidth="29"
              strokeLinecap="round"
            />
          </g>
          <g transform={`translate(458 432) rotate(${-rightArm})`}>
            <path
              d="M0 0 C 14 58 26 110 44 158"
              fill="none"
              stroke="#06060b"
              strokeWidth="48"
              strokeLinecap="round"
            />
            <path
              d="M0 0 C 14 58 26 110 44 158"
              fill="none"
              stroke="#ffffff"
              strokeWidth="29"
              strokeLinecap="round"
            />
          </g>

          <ellipse
            cx="300"
            cy="478"
            rx="152"
            ry="176"
            fill="#ffffff"
            stroke="#06060b"
            strokeWidth="10"
          />

          <g transform={`rotate(${Math.sin(frame / 34) * 3} 300 352)`}>
            <circle
              cx="300"
              cy="226"
              r="126"
              fill="#ffffff"
              stroke="#06060b"
              strokeWidth="10"
            />

            {/* Brows */}
            <path
              d="M 214 168 Q 249 154 284 168"
              fill="none"
              stroke="#06060b"
              strokeWidth="11"
              strokeLinecap="round"
            />
            <path
              d="M 386 168 Q 351 154 316 168"
              fill="none"
              stroke="#06060b"
              strokeWidth="11"
              strokeLinecap="round"
            />

            {/* Eyes */}
            <ellipse cx="252" cy="216" rx="26" ry={32 * eyeOpen} fill="#06060b" />
            <ellipse cx="348" cy="216" rx="26" ry={32 * eyeOpen} fill="#06060b" />
            <circle cx="261" cy="205" r={7 * eyeOpen} fill="#ffffff" />
            <circle cx="357" cy="205" r={7 * eyeOpen} fill="#ffffff" />

            <ellipse
              cx="300"
              cy="288"
              rx="34"
              ry={8 + talk * 20}
              fill="#06060b"
            />
          </g>
        </g>
      </svg>
    </Interactive.Div>
  );
};

const SUBTITLES = [
  { start: 6, end: 104, words: ["HELLO,", "DARKNESS."] },
  { start: 112, end: 216, words: ["I", "BROUGHT", "A", "LIGHT."] },
  { start: 224, end: 334, words: ["WATCH", "ME", "MOVE."] },
  { start: 342, end: 450, words: ["EVERY", "FRAME", "COUNTS."] },
];

const SubtitleWord: React.FC<{
  word: string;
  delay: number;
  exitAt: number;
}> = ({ word, delay, exitAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        translate: interpolate(frame, [exitAt, exitAt + 12], ["0px 0px", "0px -70px"], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.5, 0, 0.75, 0),
        }),
        opacity: interpolate(frame, [exitAt, exitAt + 12], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      <div
        style={{
          translate: interpolate(frame, [delay, delay + 16], ["0px 80px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 14 }),
          }),
          scale: interpolate(frame, [delay, delay + 18], [0.7, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 12 }),
            output: "perceptual-scale",
          }),
          rotate: interpolate(frame, [delay, delay + 20], ["7deg", "0deg"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 13 }),
          }),
          opacity: interpolate(frame, [delay, delay + 1 + fps / 15], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <Interactive.Div
          name="Subtitle word"
          style={{
            fontFamily: '"Arial Black", "Helvetica Neue", Impact, system-ui, sans-serif',
            fontSize: 104,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: "-0.01em",
            color: "#ffffff",
            textShadow:
              "4px 0 0 #06060b, -4px 0 0 #06060b, 0 4px 0 #06060b, 0 -4px 0 #06060b, 4px 4px 0 #06060b, -4px 4px 0 #06060b, 4px -4px 0 #06060b, -4px -4px 0 #06060b, 0 18px 36px rgba(0,0,0,0.75)",
            whiteSpace: "pre",
          }}
        >
          {word}
        </Interactive.Div>
      </div>
    </div>
  );
};

const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center" }}>
      <div
        style={{
          position: "relative",
          height: 200,
          marginBottom: 78,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 34,
        }}
      >
        {SUBTITLES.map((line, lineIndex) => (
          <div
            key={lineIndex}
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 34,
              opacity: frame >= line.start && frame < line.end + 12 ? 1 : 0,
            }}
          >
            {line.words.map((word, wordIndex) => (
              <SubtitleWord
                key={wordIndex}
                word={word}
                delay={line.start + wordIndex * 5}
                exitAt={line.end - 12}
              />
            ))}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Scene1: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#04050a" }}>
      <DesignStage>
        <CameraRig>
          <AbsoluteFill>
            <MoodBackground />
            <Character />
            <Subtitles />
          </AbsoluteFill>
        </CameraRig>
      </DesignStage>
    </AbsoluteFill>
  );
};
