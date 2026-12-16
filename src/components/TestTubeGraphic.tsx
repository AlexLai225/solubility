interface TestTubeGraphicProps {
  state: 'idle' | 'soluble' | 'insoluble';
  visualColor: string;
  tintedSolution?: boolean;
}

export function TestTubeGraphic({
  state,
  visualColor,
  tintedSolution = false,
}: TestTubeGraphicProps) {
  const liquidColor =
    state === 'soluble' && tintedSolution
      ? visualColor
      : state === 'soluble'
      ? '#bae6fd'
      : state === 'insoluble'
      ? '#cbd5e1'
      : '#e0f2fe';

  return (
    <div className="relative flex items-center justify-center w-36 h-36 sm:w-40 sm:h-40 select-none">
      {/* Golden sparkles around test tube on soluble feedback, matching reference */}
      {state === 'soluble' && (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 160 160"
          aria-hidden="true"
        >
          <g className="animate-sparkle" style={{ transformOrigin: '28px 46px' }}>
            <path
              d="M28 36 L30.5 43.5 L38 46 L30.5 48.5 L28 56 L25.5 48.5 L18 46 L25.5 43.5 Z"
              fill="#facc15"
            />
          </g>
          <g
            className="animate-sparkle"
            style={{ transformOrigin: '132px 60px', animationDelay: '0.3s' }}
          >
            <path
              d="M132 50 L134.5 57.5 L142 60 L134.5 62.5 L132 70 L129.5 62.5 L122 60 L129.5 57.5 Z"
              fill="#fde047"
            />
          </g>
          <g
            className="animate-sparkle"
            style={{ transformOrigin: '36px 118px', animationDelay: '0.55s' }}
          >
            <path
              d="M36 111 L38 116 L43 118 L38 120 L36 125 L34 120 L29 118 L34 116 Z"
              fill="#fde047"
            />
          </g>
          <circle cx="122" cy="112" r="3" fill="#facc15" opacity="0.85" />
          <circle cx="44" cy="78" r="2.5" fill="#38bdf8" opacity="0.8" />
        </svg>
      )}

      {/* Test tube SVG */}
      <svg
        viewBox="0 0 120 148"
        className="w-28 h-36 sm:w-32 sm:h-40 drop-shadow-sm"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="tube-interior">
            <path d="M40 24 L80 24 L80 108 A20 20 0 0 1 40 108 Z" />
          </clipPath>
        </defs>

        {/* Glass interior background */}
        <path
          d="M40 22 L80 22 L80 108 A20 20 0 0 1 40 108 Z"
          fill="#f8fafc"
        />

        {/* Aqueous liquid */}
        <g clipPath="url(#tube-interior)">
          <rect
            x="38"
            y="44"
            width="44"
            height="92"
            fill={liquidColor}
            opacity={state === 'soluble' && tintedSolution ? 0.65 : 0.78}
          />
          {/* Meniscus surface */}
          <ellipse
            cx="60"
            cy="44"
            rx="20"
            ry="3.5"
            fill={liquidColor}
            opacity="0.95"
          />

          {/* Idle state: subtle suspended crystal flecks */}
          {state === 'idle' && (
            <g fill="#64748b" opacity="0.45">
              <circle cx="54" cy="72" r="2.2" />
              <circle cx="65" cy="84" r="2.6" />
              <circle cx="58" cy="98" r="2" />
              <circle cx="63" cy="64" r="1.8" />
            </g>
          )}

          {/* Soluble state: rising dissolving bubbles */}
          {state === 'soluble' && (
            <g>
              <circle
                cx="52"
                cy="104"
                r="3.2"
                fill="none"
                stroke="#0284c7"
                strokeWidth="1.6"
                className="animate-bubble-rise"
              />
              <circle
                cx="66"
                cy="112"
                r="2.4"
                fill="none"
                stroke="#0284c7"
                strokeWidth="1.5"
                className="animate-bubble-rise"
                style={{ animationDelay: '0.35s' }}
              />
              <circle
                cx="58"
                cy="96"
                r="2.8"
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="1.6"
                className="animate-bubble-rise"
                style={{ animationDelay: '0.7s' }}
              />
              <circle
                cx="64"
                cy="86"
                r="2"
                fill="#ffffff"
                opacity="0.85"
                className="animate-bubble-rise"
                style={{ animationDelay: '0.2s' }}
              />
            </g>
          )}

          {/* Insoluble state: solid precipitate settling at rounded bottom */}
          {state === 'insoluble' && (
            <g className="animate-precipitate">
              {/* Settled precipitate layer */}
              <path
                d="M40 108 Q50 103 60 107 Q70 110 80 106 L80 130 L40 130 Z"
                fill={visualColor}
                stroke="#475569"
                strokeWidth="1.2"
              />
              {/* Settling solid grains */}
              <circle cx="49" cy="96" r="2.6" fill={visualColor} stroke="#475569" strokeWidth="1" />
              <circle cx="63" cy="91" r="2.2" fill={visualColor} stroke="#475569" strokeWidth="1" />
              <circle cx="56" cy="100" r="2.8" fill={visualColor} stroke="#475569" strokeWidth="1" />
              <circle cx="69" cy="98" r="2.4" fill={visualColor} stroke="#475569" strokeWidth="1" />
              <circle cx="53" cy="84" r="1.8" fill={visualColor} stroke="#475569" strokeWidth="0.9" />
            </g>
          )}

          {/* Glass specular highlight strip */}
          <rect
            x="45"
            y="28"
            width="4.5"
            height="84"
            rx="2.25"
            fill="#ffffff"
            opacity="0.55"
          />
        </g>

        {/* Test tube outline */}
        <path
          d="M40 22 L40 108 A20 20 0 0 0 80 108 L80 22"
          fill="none"
          stroke="#1e2430"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Rim cap */}
        <rect
          x="34"
          y="16"
          width="52"
          height="7"
          rx="3.5"
          fill="#1e2430"
        />
      </svg>
    </div>
  );
}
