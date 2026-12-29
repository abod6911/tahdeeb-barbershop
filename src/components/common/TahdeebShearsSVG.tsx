import React, { useId } from 'react';
import { motion } from 'framer-motion';

interface TahdeebShearsSVGProps {
  mode?: 'static' | 'intro';
  className?: string;
}

/**
 * Exact single-source-of-truth burnished-brass barber shears SVG
 * faithfully crafted after TAHDEEB's traditional vertical shear mark.
 * Aspect ratio: 200 × 230 | Central pivot screw: (100, 108)
 */
const BACK_HALF_OUTLINE =
  'M103 106 L120 14 C121 10 124 12 123.5 18 L112 108 C108 119 101 128 94 140 ' +
  'C86 153 77 161 73 169 C66 175 63 184 65 193 C67 203 76 209 86 207 ' +
  'C92 206 96 202 99 197 L102 198 C104 198 105 195 103 193 L100 192 ' +
  'C102 183 97 173 89 169 C92 161 98 153 105 142 C110 132 110 121 103 106 Z';

const BACK_RING_HOLE =
  'M83 176 C75 176 70 183 71 191 C72 198 78 202 85 201 C92 200 96 193 95 186 C94 179 89 175 83 176 Z';

const BACK_BLADE_BEVEL =
  'M103 106 L120 14 C121 10 123.2 11.5 123 16 L111 106 Z';

const FRONT_HALF_OUTLINE =
  'M97 106 L80 14 C79 10 76 12 76.5 18 L89 108 C93 121 103 134 111 146 ' +
  'C115 152 114 159 112 165 C107 173 106 184 111 194 C115 202 123 207 132 208 ' +
  'C139 209 144 214 148 219 C151 223 156 221 154 216 C151 209 147 205 145 198 ' +
  'C148 189 146 177 139 170 C134 166 130 164 127 159 C125 155 125 150 121 147 ' +
  'C117 143 116 136 113 130 C110 123 104 115 97 106 Z';

const FRONT_RING_HOLE =
  'M127 174 C135 174 141 181 140 189 C139 197 133 202 125 201 C118 200 113 193 114 185 C115 178 120 174 127 174 Z';

const FRONT_BLADE_BEVEL =
  'M97 106 L80 14 C79 10 76.8 11.5 77 16 L90 106 Z';

export const TahdeebShearsSVG: React.FC<TahdeebShearsSVGProps> = ({
  mode = 'static',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradBladeLight = `${uid}-bl-light`;
  const gradBladeDark = `${uid}-bl-dark`;
  const gradBrassBody = `${uid}-br-body`;
  const gradRim = `${uid}-rim`;
  const gradScrew = `${uid}-screw`;
  const gradGlint = `${uid}-glint`;
  const clipShears = `${uid}-clip`;

  const isIntro = mode === 'intro';

  return (
    <svg
      viewBox="0 0 200 230"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* Burnished brushed brass blade gradients */}
        <linearGradient id={gradBladeLight} x1="75" y1="12" x2="132" y2="215" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F1DEB3" />
          <stop offset="28%" stopColor="#C9A55E" />
          <stop offset="52%" stopColor="#9A7635" />
          <stop offset="76%" stopColor="#DFC487" />
          <stop offset="100%" stopColor="#7C5E28" />
        </linearGradient>

        <linearGradient id={gradBladeDark} x1="125" y1="12" x2="72" y2="212" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DFC384" />
          <stop offset="32%" stopColor="#9E7B3B" />
          <stop offset="60%" stopColor="#6D501F" />
          <stop offset="86%" stopColor="#C6A055" />
          <stop offset="100%" stopColor="#5B421A" />
        </linearGradient>

        <linearGradient id={gradBrassBody} x1="65" y1="115" x2="150" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EAD4A2" />
          <stop offset="40%" stopColor="#B89048" />
          <stop offset="75%" stopColor="#8A672A" />
          <stop offset="100%" stopColor="#C9A45A" />
        </linearGradient>

        <linearGradient id={gradRim} x1="80" y1="10" x2="130" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0CA" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#C5A059" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#7D5E26" stopOpacity="0.8" />
        </linearGradient>

        <radialGradient id={gradScrew} cx="42%" cy="36%" r="65%">
          <stop offset="0%" stopColor="#FFF1CC" />
          <stop offset="42%" stopColor="#CFA95F" />
          <stop offset="78%" stopColor="#7A5A23" />
          <stop offset="100%" stopColor="#4A3614" />
        </radialGradient>

        {/* Razor-thin diagonal specular glint gradient */}
        <linearGradient id={gradGlint} x1="0" y1="0" x2="1" y2="0.28">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="38%" stopColor="#FFF6DD" stopOpacity="0.18" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <stop offset="62%" stopColor="#FFF6DD" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Strict clip path matching exact scissor geometry so glint never bleeds onto dark backdrop */}
        <clipPath id={clipShears}>
          <path d={`${BACK_HALF_OUTLINE} ${BACK_RING_HOLE}`} clipRule="evenodd" />
          <path d={`${FRONT_HALF_OUTLINE} ${FRONT_RING_HOLE}`} clipRule="evenodd" />
          <circle cx="100" cy="108" r="8.2" />
        </clipPath>
      </defs>

      {/* Master container breathing scale in intro mode */}
      <motion.g
        style={{ transformOrigin: '100px 112px' }}
        initial={isIntro ? { scale: 0.92 } : false}
        animate={isIntro ? { scale: [0.92, 1.03, 1.0] } : undefined}
        transition={
          isIntro
            ? { duration: 0.9, times: [0, 0.72, 1], ease: [0.22, 1, 0.36, 1] }
            : undefined
        }
      >
        {/* BACK HALF — Right Blade + Left Thumb Ring */}
        <motion.g
          style={{ transformOrigin: '100px 108px' }}
          initial={isIntro ? { rotate: 0 } : false}
          animate={isIntro ? { rotate: [0, 6, 0] } : undefined}
          transition={
            isIntro
              ? {
                  duration: 0.46,
                  delay: 0.44,
                  times: [0, 0.48, 1],
                  ease: [0.22, 1, 0.36, 1],
                }
              : undefined
          }
        >
          {/* Solid Burnished Fill */}
          <motion.g
            initial={isIntro ? { opacity: 0 } : false}
            animate={isIntro ? { opacity: 1 } : undefined}
            transition={isIntro ? { duration: 0.34, delay: 0.56, ease: 'easeOut' } : undefined}
          >
            <path
              d={`${BACK_HALF_OUTLINE} ${BACK_RING_HOLE}`}
              fill={`url(#${gradBladeDark})`}
              fillRule="evenodd"
            />
            <path d={BACK_BLADE_BEVEL} fill={`url(#${gradBrassBody})`} fillOpacity="0.45" />
            <path
              d="M106 105 L121.5 17"
              stroke="#FFF2CF"
              strokeOpacity="0.65"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
            {/* Thumb ring inner bevel highlight */}
            <path
              d={BACK_RING_HOLE}
              stroke="#F3E0B2"
              strokeOpacity="0.4"
              strokeWidth="0.9"
              fill="none"
            />
            {/* Silencer stopper tip */}
            <circle cx="102.5" cy="195.5" r="1.8" fill="#6D501F" />
          </motion.g>

          {/* Hairline Brass Contour Trace (Phase 1: 0.00s -> 0.45s) */}
          {isIntro && (
            <motion.path
              d={BACK_HALF_OUTLINE}
              stroke="#C5A059"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              initial={{ pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: [1, 1, 0.25] }}
              transition={{
                pathLength: { duration: 0.45, ease: [0.32, 0.72, 0, 1] },
                opacity: { duration: 0.9, times: [0, 0.65, 1] },
              }}
            />
          )}
        </motion.g>

        {/* FRONT HALF — Left Blade + Right Finger Ring + Curved Tang */}
        <motion.g
          style={{ transformOrigin: '100px 108px' }}
          initial={isIntro ? { rotate: 0 } : false}
          animate={isIntro ? { rotate: [0, -6, 0] } : undefined}
          transition={
            isIntro
              ? {
                  duration: 0.46,
                  delay: 0.44,
                  times: [0, 0.48, 1],
                  ease: [0.22, 1, 0.36, 1],
                }
              : undefined
          }
        >
          {/* Solid Burnished Fill */}
          <motion.g
            initial={isIntro ? { opacity: 0 } : false}
            animate={isIntro ? { opacity: 1 } : undefined}
            transition={isIntro ? { duration: 0.34, delay: 0.56, ease: 'easeOut' } : undefined}
          >
            <path
              d={`${FRONT_HALF_OUTLINE} ${FRONT_RING_HOLE}`}
              fill={`url(#${gradBladeLight})`}
              fillRule="evenodd"
            />
            <path d={FRONT_BLADE_BEVEL} fill="#4D3714" fillOpacity="0.22" />
            {/* Left blade razor ridge highlight */}
            <path
              d="M94 105 L78.8 17"
              stroke="#FFF4D8"
              strokeOpacity="0.82"
              strokeWidth="1.05"
              strokeLinecap="round"
            />
            {/* Inner hollow bevel line */}
            <path
              d="M96.5 103 L81 26"
              stroke="#6E501E"
              strokeOpacity="0.5"
              strokeWidth="0.8"
              strokeLinecap="round"
            />
            {/* Finger ring rim highlight */}
            <path
              d={FRONT_RING_HOLE}
              stroke="#FFF0CA"
              strokeOpacity="0.45"
              strokeWidth="0.9"
              fill="none"
            />
            {/* Tang spine highlight */}
            <path
              d="M140 202 C145 207 149 213 152 218"
              stroke="#F3DFB2"
              strokeOpacity="0.55"
              strokeWidth="0.9"
              strokeLinecap="round"
              fill="none"
            />
          </motion.g>

          {/* Hairline Brass Contour Trace (Phase 1: 0.00s -> 0.45s) */}
          {isIntro && (
            <motion.path
              d={FRONT_HALF_OUTLINE}
              stroke="#DFC487"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              initial={{ pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: [1, 1, 0.25] }}
              transition={{
                pathLength: { duration: 0.45, ease: [0.32, 0.72, 0, 1] },
                opacity: { duration: 0.9, times: [0, 0.65, 1] },
              }}
            />
          )}
        </motion.g>

        {/* Subtle brass outer contour refinement */}
        <path
          d={FRONT_HALF_OUTLINE}
          stroke={`url(#${gradRim})`}
          strokeWidth="0.45"
          strokeOpacity={isIntro ? 0.5 : 0.45}
          fill="none"
        />

        {/* CENTRAL BRASS PIVOT SCREW */}
        <motion.g
          style={{ transformOrigin: '100px 108px' }}
          initial={isIntro ? { opacity: 0, scale: 0.6 } : false}
          animate={isIntro ? { opacity: 1, scale: 1 } : undefined}
          transition={isIntro ? { duration: 0.3, delay: 0.52, ease: [0.22, 1, 0.36, 1] } : undefined}
        >
          {/* Recessed bevel ring */}
          <circle cx="100" cy="108" r="8.2" fill="#3F2D10" />
          <circle
            cx="100"
            cy="108"
            r="6.9"
            fill={`url(#${gradScrew})`}
            stroke="#F2DEB0"
            strokeWidth="0.65"
            strokeOpacity="0.65"
          />
          {/* Crisp slotted screw notch (-42°) */}
          <g transform="rotate(-42 100 108)">
            <rect x="94.2" y="106.9" width="11.6" height="2.2" rx="0.6" fill="#3A280D" />
            <line
              x1="94.6"
              y1="109.5"
              x2="105.4"
              y2="109.5"
              stroke="#FFF2CE"
              strokeOpacity="0.55"
              strokeWidth="0.6"
            />
          </g>
        </motion.g>

        {/* PHASE 2: Strictly-Clipped Razor-Edge Specular Glint (0.90s -> 1.65s) */}
        {isIntro && (
          <g clipPath={`url(#${clipShears})`} style={{ mixBlendMode: 'screen' }}>
            <motion.rect
              x="20"
              y="220"
              width="160"
              height="46"
              transform="rotate(-14 100 115)"
              fill={`url(#${gradGlint})`}
              initial={{ y: 245, opacity: 0 }}
              animate={{ y: -70, opacity: [0, 0.95, 0.95, 0] }}
              transition={{
                duration: 0.75,
                delay: 0.9,
                times: [0, 0.16, 0.8, 1],
                ease: [0.35, 0, 0.25, 1],
              }}
            />
          </g>
        )}
      </motion.g>
    </svg>
  );
};
