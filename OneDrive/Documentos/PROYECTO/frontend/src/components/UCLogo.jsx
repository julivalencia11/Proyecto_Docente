/**
 * SVG recreation of the official Universidad de Caldas logo.
 * Supports light (white) and dark (wine) color variants.
 */
const UCLogo = ({ size = 64, variant = 'light', className = '' }) => {
  const c = variant === 'light' ? 'white' : '#6C1530';

  // 12 radiating petals: each drawn as a vertical ellipse at the top,
  // then rotated around the center (100,100) to fill the circle.
  const petals = Array.from({ length: 12 }, (_, i) => (
    <ellipse
      key={i}
      cx="100"
      cy="51"
      rx="5.5"
      ry="12"
      fill={c}
      transform={`rotate(${i * 30}, 100, 100)`}
    />
  ));

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        {/* Arc paths for circular text */}
        <path id="uc-top-arc"    d="M 15,100 A 85,85 0 0,1 185,100" />
        <path id="uc-bottom-arc" d="M 37,100 A 63,63 0 0,0 163,100" />
      </defs>

      {/* ── Outer ring ───────────────────── */}
      <circle cx="100" cy="100" r="95" stroke={c} strokeWidth="3" fill="none" />
      <circle cx="100" cy="100" r="88" stroke={c} strokeWidth="0.8" fill="none" opacity="0.45" />

      {/* ── "UNIVERSIDAD DE CALDAS" (top arc) ─ */}
      <text
        fontFamily="'Georgia', 'Times New Roman', serif"
        fontSize="12.5"
        letterSpacing="2.8"
        fill={c}
        fontWeight="bold"
      >
        <textPath href="#uc-top-arc" startOffset="50%" textAnchor="middle">
          UNIVERSIDAD DE CALDAS
        </textPath>
      </text>

      {/* ── "LUMINA  SPARGO" (bottom arc) ─── */}
      <text
        fontFamily="'Georgia', 'Times New Roman', serif"
        fontSize="11"
        letterSpacing="3.5"
        fill={c}
      >
        <textPath href="#uc-bottom-arc" startOffset="50%" textAnchor="middle">
          LUMINA  SPARGO
        </textPath>
      </text>

      {/* ® */}
      <text x="159" y="118" fontSize="8" fill={c} fontFamily="serif" opacity="0.8">®</text>

      {/* ── Sun / pre-Columbian spiral motif ─ */}
      {petals}

      {/* Concentric inner rings */}
      <circle cx="100" cy="100" r="31" stroke={c} strokeWidth="2.5" fill="none" />
      <circle cx="100" cy="100" r="21" stroke={c} strokeWidth="2"   fill="none" />
      <circle cx="100" cy="100" r="12" stroke={c} strokeWidth="2"   fill="none" />

      {/* Centre dot */}
      <circle cx="100" cy="100" r="5"  fill={c} />
    </svg>
  );
};

export default UCLogo;
