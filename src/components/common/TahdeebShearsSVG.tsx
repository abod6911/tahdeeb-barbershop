import React, { useId } from 'react';
import { motion } from 'framer-motion';

interface TahdeebShearsSVGProps {
  mode?: 'static' | 'intro';
  className?: string;
  fastLock?: boolean;
}

/**
 * Exact single-source-of-truth burnished brushed-gold barber shears SVG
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

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SNIP_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const TahdeebShearsSVG: React.FC<TahdeebShearsSVGProps> = ({
  mode = 'static',
  className = '',
  fastLock = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const gradBladeLight = `${uid}-bl-light`;
  const gradBladeDark = `${uid}-bl-dark`;
  const gradBrassBody = `${uid}-br-body`;
  const gradRim = `${uid}-rim`;
  const gradScrew = `${uid}-screw`;
  const gradGlint = `${uid}-glint`;
  const gradPivotGlow = `${uid}-pivot-glow`;
  const clipShears = `${uid}-clip`;

  const defsBlock = (
    <defs>
      {/* Rich multi-stop brushed-gold steel gradient (front sculpted blade) */}
      <linearGradient id={gradBladeLight} x1="74" y1="12" x2="136" y2="216" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8A6838" />
        <stop offset="26%" stopColor="#CFA86A" />
        <stop offset="48%" stopColor="#F5E2B8" />
        <stop offset="74%" stopColor="#B68B4C" />
        <stop offset="100%" stopColor="#7A5B2E" />
      </linearGradient>

      {/* Deep antique-bronze brushed steel gradient (back blade depth separation) */}
      <linearGradient id={gradBladeDark} x1="126" y1="12" x2="70" y2="212" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#78582B" />
        <stop offset="30%" stopColor="#B89050" />
        <stop offset="54%" stopColor="#DFC48B" />
        <stop offset="78%" stopColor="#966F36" />
        <stop offset="100%" stopColor="#63461E" />
      </linearGradient>

      <linearGradient id={gradBrassBody} x1="65" y1="115" x2="150" y2="220" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F5E2B8" />
        <stop offset="38%" stopColor="#C89E5C" />
        <stop offset="74%" stopColor="#8A6838" />
        <stop offset="100%" stopColor="#CFA86A" />
      </linearGradient>

      <linearGradient id={gradRim} x1="80" y1="10" x2="130" y2="220" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F7E7C6" stopOpacity="0.9" />
        <stop offset="50%" stopColor="#CFA86A" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#7A5B2E" stopOpacity="0.7" />
      </linearGradient>

      <radialGradient id={gradScrew} cx="40%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FFF8E7" />
        <stop offset="38%" stopColor="#DFBF82" />
        <stop offset="74%" stopColor="#8A6630" />
        <stop offset="100%" stopColor="#4A3415" />
      </radialGradient>

      {/* High-contrast 45° liquid-light reflection band */}
      <linearGradient id={gradGlint} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#FFF9E8" stopOpacity="0" />
        <stop offset="28%" stopColor="#FFF9E8" stopOpacity="0.35" />
        <stop offset="50%" stopColor="#FFF9E8" stopOpacity="0.92" />
        <stop offset="72%" stopColor="#FFF9E8" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#FFF9E8" stopOpacity="0" />
      </linearGradient>

      <radialGradient id={gradPivotGlow} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="26%" stopColor="#FFF8E7" stopOpacity="0.82" />
        <stop offset="58%" stopColor="#E8C480" stopOpacity="0.38" />
        <stop offset="100%" stopColor="#E8C480" stopOpacity="0" />
      </radialGradient>

      {/* Strict clip path matching exact settled scissor geometry */}
      <clipPath id={clipShears}>
        <path d={`${BACK_HALF_OUTLINE} ${BACK_RING_HOLE}`} clipRule="evenodd" />
        <path d={`${FRONT_HALF_OUTLINE} ${FRONT_RING_HOLE}`} clipRule="evenodd" />
        <circle cx="100" cy="108" r="8.2" />
      </clipPath>
    </defs>
  );

  // Pure native SVG fast-path for mode="static" (zero Framer Motion wrappers => instant <1ms header paint)
  if (mode === 'static') {
    return (
      <svg
        viewBox="0 0 200 230"
        width="100%"
        height="100%"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        {defsBlock}
        <g>
          {/* BACK HALF — Right Blade + Left Thumb Ring */}
          <path
            d={`${BACK_HALF_OUTLINE} ${BACK_RING_HOLE}`}
            fill={`url(#${gradBladeDark})`}
            fillRule="evenodd"
          />
          <path d={BACK_BLADE_BEVEL} fill={`url(#${gradBrassBody})`} fillOpacity="0.42" />
          <path
            d="M106 105 L121.5 17"
            stroke="#F7E7C6"
            strokeOpacity="0.55"
            strokeWidth="0.6"
            strokeLinecap="round"
          />
          <path
            d={BACK_RING_HOLE}
            stroke="#F7E7C6"
            strokeOpacity="0.48"
            strokeWidth="0.6"
            fill="none"
          />
          <circle cx="102.5" cy="195.5" r="1.8" fill="#63461E" />

          {/* FRONT HALF — Left Blade + Right Finger Ring + Curved Tang */}
          <path
            d={`${FRONT_HALF_OUTLINE} ${FRONT_RING_HOLE}`}
            fill={`url(#${gradBladeLight})`}
            fillRule="evenodd"
          />
          <path d={FRONT_BLADE_BEVEL} fill="#4A3414" fillOpacity="0.22" />
          <path
            d="M94 105 L78.8 17"
            stroke="#F7E7C6"
            strokeOpacity="0.55"
            strokeWidth="0.6"
            strokeLinecap="round"
          />
          <path
            d="M96.5 103 L81 26"
            stroke="#63461E"
            strokeOpacity="0.5"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          <path
            d={FRONT_RING_HOLE}
            stroke="#F7E7C6"
            strokeOpacity="0.55"
            strokeWidth="0.6"
            fill="none"
          />
          <path
            d="M140 202 C145 207 149 213 152 218"
            stroke="#F7E7C6"
            strokeOpacity="0.55"
            strokeWidth="0.6"
            strokeLinecap="round"
            fill="none"
          />

          {/* Subtle sculpted outer rim highlight */}
          <path
            d={FRONT_HALF_OUTLINE}
            stroke={`url(#${gradRim})`}
            strokeWidth="0.55"
            strokeOpacity="0.52"
            fill="none"
          />

          {/* Central Brass Pivot Screw */}
          <circle cx="100" cy="108" r="8.2" fill="#3F2D10" />
          <circle
            cx="100"
            cy="108"
            r="6.9"
            fill={`url(#${gradScrew})`}
            stroke="#F7E7C6"
            strokeWidth="0.6"
            strokeOpacity="0.65"
          />
          <g transform="rotate(-42 100 108)">
            <rect x="94.2" y="106.9" width="11.6" height="2.2" rx="0.6" fill="#3A280D" />
            <line
              x1="94.6"
              y1="109.5"
              x2="105.4"
              y2="109.5"
              stroke="#FFF8E7"
              strokeOpacity="0.6"
              strokeWidth="0.6"
            />
          </g>
        </g>
      </svg>
    );
  }

  // mode === 'intro' choreography timings
  const traceDuration = fastLock ? 0.14 : 0.7;
  const fillDelay = fastLock ? 0 : 0.62;
  const fillDuration = fastLock ? 0.14 : 0.42;

  return (
    <svg
      viewBox="0 0 200 230"
      width="100%"
      height="100%"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {defsBlock}

      <motion.g
        style={{ transformOrigin: '100px 112px' }}
        initial={{ scale: 0.94 }}
        animate={{ scale: 1 }}
        transition={{ duration: fastLock ? 0.14 : 1.05, ease: LUXURY_EASE }}
      >
        {/* BACK HALF — starts open +14°, weighted mechanical snip to -2°, settles to 0° */}
        <motion.g
          style={{ transformOrigin: '100px 108px' }}
          initial={{ rotate: 14 }}
          animate={fastLock ? { rotate: 0 } : { rotate: [14, 14, -2, 0] }}
          transition={
            fastLock
              ? { duration: 0.14, ease: LUXURY_EASE }
              : {
                  duration: 1.4,
                  times: [0, 0.628, 0.828, 1],
                  ease: [LUXURY_EASE, SNIP_EASE, LUXURY_EASE],
                }
          }
        >
          {/* Sculpted Antique-Bronze Fill */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: fillDuration, delay: fillDelay, ease: LUXURY_EASE }}
          >
            <path
              d={`${BACK_HALF_OUTLINE} ${BACK_RING_HOLE}`}
              fill={`url(#${gradBladeDark})`}
              fillRule="evenodd"
            />
            <path d={BACK_BLADE_BEVEL} fill={`url(#${gradBrassBody})`} fillOpacity="0.42" />
            <path
              d="M106 105 L121.5 17"
              stroke="#F7E7C6"
              strokeOpacity="0.55"
              strokeWidth="0.6"
              strokeLinecap="round"
            />
            <path
              d={BACK_RING_HOLE}
              stroke="#F7E7C6"
              strokeOpacity="0.48"
              strokeWidth="0.6"
              fill="none"
            />
            <circle cx="102.5" cy="195.5" r="1.8" fill="#63461E" />
          </motion.g>

          {/* Phase 1 Blueprint Trace + Soft Bloom Duplicate */}
          <motion.path
            d={BACK_HALF_OUTLINE}
            stroke="#E8C480"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            initial={{ pathLength: 0, opacity: 0.28 }}
            animate={{ pathLength: 1, opacity: 0 }}
            transition={{
              pathLength: { duration: traceDuration, ease: LUXURY_EASE },
              opacity: { duration: fillDuration, delay: fillDelay, ease: LUXURY_EASE },
            }}
          />
          <motion.path
            d={BACK_RING_HOLE}
            stroke="#E8C480"
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
            initial={{ pathLength: 0, opacity: 0.24 }}
            animate={{ pathLength: 1, opacity: 0 }}
            transition={{
              pathLength: { duration: traceDuration, ease: LUXURY_EASE },
              opacity: { duration: fillDuration, delay: fillDelay, ease: LUXURY_EASE },
            }}
          />
          <motion.path
            d={BACK_HALF_OUTLINE}
            stroke="#F2D8A3"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: 0.22 }}
            transition={{
              pathLength: { duration: traceDuration, ease: LUXURY_EASE },
              opacity: { duration: fillDuration, delay: fillDelay, ease: LUXURY_EASE },
            }}
          />
          <motion.path
            d={BACK_RING_HOLE}
            stroke="#F2D8A3"
            strokeWidth="1.15"
            strokeLinecap="round"
            fill="none"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: 0.18 }}
            transition={{
              pathLength: { duration: traceDuration, ease: LUXURY_EASE },
              opacity: { duration: fillDuration, delay: fillDelay, ease: LUXURY_EASE },
            }}
          />
        </motion.g>

        {/* FRONT HALF — starts open -14°, weighted mechanical snip to +2°, settles to 0° */}
        <motion.g
          style={{ transformOrigin: '100px 108px' }}
          initial={{ rotate: -14 }}
          animate={fastLock ? { rotate: 0 } : { rotate: [-14, -14, 2, 0] }}
          transition={
            fastLock
              ? { duration: 0.14, ease: LUXURY_EASE }
              : {
                  duration: 1.4,
                  times: [0, 0.628, 0.828, 1],
                  ease: [LUXURY_EASE, SNIP_EASE, LUXURY_EASE],
                }
          }
        >
          {/* Sculpted Brushed-Gold Steel Fill */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: fillDuration, delay: fillDelay, ease: LUXURY_EASE }}
          >
            <path
              d={`${FRONT_HALF_OUTLINE} ${FRONT_RING_HOLE}`}
              fill={`url(#${gradBladeLight})`}
              fillRule="evenodd"
            />
            <path d={FRONT_BLADE_BEVEL} fill="#4A3414" fillOpacity="0.22" />
            <path
              d="M94 105 L78.8 17"
              stroke="#F7E7C6"
              strokeOpacity="0.55"
              strokeWidth="0.6"
              strokeLinecap="round"
            />
            <path
              d="M96.5 103 L81 26"
              stroke="#63461E"
              strokeOpacity="0.5"
              strokeWidth="0.7"
              strokeLinecap="round"
            />
            <path
              d={FRONT_RING_HOLE}
              stroke="#F7E7C6"
              strokeOpacity="0.55"
              strokeWidth="0.6"
              fill="none"
            />
            <path
              d="M140 202 C145 207 149 213 152 218"
              stroke="#F7E7C6"
              strokeOpacity="0.55"
              strokeWidth="0.6"
              strokeLinecap="round"
              fill="none"
            />
          </motion.g>

          {/* Phase 1 Blueprint Trace + Soft Bloom Duplicate */}
          <motion.path
            d={FRONT_HALF_OUTLINE}
            stroke="#E8C480"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            initial={{ pathLength: 0, opacity: 0.28 }}
            animate={{ pathLength: 1, opacity: 0 }}
            transition={{
              pathLength: { duration: traceDuration, ease: LUXURY_EASE },
              opacity: { duration: fillDuration, delay: fillDelay, ease: LUXURY_EASE },
            }}
          />
          <motion.path
            d={FRONT_RING_HOLE}
            stroke="#E8C480"
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
            initial={{ pathLength: 0, opacity: 0.24 }}
            animate={{ pathLength: 1, opacity: 0 }}
            transition={{
              pathLength: { duration: traceDuration, ease: LUXURY_EASE },
              opacity: { duration: fillDuration, delay: fillDelay, ease: LUXURY_EASE },
            }}
          />
          <motion.path
            d={FRONT_HALF_OUTLINE}
            stroke="#F2D8A3"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: 0.22 }}
            transition={{
              pathLength: { duration: traceDuration, ease: LUXURY_EASE },
              opacity: { duration: fillDuration, delay: fillDelay, ease: LUXURY_EASE },
            }}
          />
          <motion.path
            d={FRONT_RING_HOLE}
            stroke="#F2D8A3"
            strokeWidth="1.15"
            strokeLinecap="round"
            fill="none"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: 0.18 }}
            transition={{
              pathLength: { duration: traceDuration, ease: LUXURY_EASE },
              opacity: { duration: fillDuration, delay: fillDelay, ease: LUXURY_EASE },
            }}
          />
        </motion.g>

        {/* Subtle sculpted outer rim highlight */}
        <motion.path
          d={FRONT_HALF_OUTLINE}
          stroke={`url(#${gradRim})`}
          strokeWidth="0.55"
          fill="none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.52 }}
          transition={{ duration: fillDuration, delay: fillDelay, ease: LUXURY_EASE }}
        />

        {/* Central Brass Pivot Screw */}
        <motion.g
          style={{ transformOrigin: '100px 108px' }}
          initial={{ opacity: 0, scale: 0.55 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: fastLock ? 0.14 : 0.34, delay: fastLock ? 0 : 0.64, ease: LUXURY_EASE }}
        >
          <circle cx="100" cy="108" r="8.2" fill="#3F2D10" />
          <circle
            cx="100"
            cy="108"
            r="6.9"
            fill={`url(#${gradScrew})`}
            stroke="#F7E7C6"
            strokeWidth="0.6"
            strokeOpacity="0.65"
          />
          <g transform="rotate(-42 100 108)">
            <rect x="94.2" y="106.9" width="11.6" height="2.2" rx="0.6" fill="#3A280D" />
            <line
              x1="94.6"
              y1="109.5"
              x2="105.4"
              y2="109.5"
              stroke="#FFF8E7"
              strokeOpacity="0.6"
              strokeWidth="0.6"
            />
          </g>
        </motion.g>

        {/* High-Contrast 45° Diagonal Liquid-Light Sheen Sweep (1100ms -> 1750ms) */}
        {!fastLock && (
          <g clipPath={`url(#${clipShears})`} style={{ mixBlendMode: 'screen' }}>
            <motion.g
              initial={{ x: -175, y: -175, opacity: 0 }}
              animate={{ x: 175, y: 175, opacity: [0, 1, 1, 0] }}
              transition={{
                duration: 0.65,
                delay: 1.1,
                times: [0, 0.14, 0.84, 1],
                ease: LUXURY_EASE,
              }}
            >
              <rect
                x="62"
                y="-110"
                width="76"
                height="450"
                transform="rotate(45 100 115)"
                fill={`url(#${gradGlint})`}
              />
            </motion.g>
          </g>
        )}

        {/* Luminous 4-Point Optical Star Glint at Pivot Screw (1120ms -> 1640ms) */}
        {!fastLock && (
          <motion.g
            style={{ transformOrigin: '100px 108px', mixBlendMode: 'screen' }}
            initial={{ opacity: 0, scale: 0, rotate: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0, 1.15, 0], rotate: [0, 45] }}
            transition={{
              duration: 0.52,
              delay: 1.12,
              times: [0, 0.36, 1],
              ease: LUXURY_EASE,
            }}
          >
            <circle cx="100" cy="108" r="24" fill={`url(#${gradPivotGlow})`} />
            <path
              d="M100 84 L102.2 105.8 L124 108 L102.2 110.2 L100 132 L97.8 110.2 L76 108 L97.8 105.8 Z"
              fill="#FFF8E7"
              fillOpacity="0.96"
            />
            <circle cx="100" cy="108" r="3.2" fill="#FFFFFF" />
          </motion.g>
        )}
      </motion.g>
    </svg>
  );
};
