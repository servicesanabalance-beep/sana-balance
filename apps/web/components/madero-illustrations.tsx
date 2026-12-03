/** Original line illustrations for the Maderotherapie page (no third-party artwork). */

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

export function WoodTools({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 120" role="img" aria-label="Holzinstrumente der Maderotherapie: Rolle und Becher" className={className}>
      {/* roller with grooves */}
      <g {...stroke} transform="rotate(-12 120 60)">
        <rect x={70} y={44} width={100} height={26} rx={13} />
        {[88, 102, 116, 130, 144].map((x) => (
          <path key={x} d={`M${x},44 L${x},70`} />
        ))}
        <path d="M70,57 L40,57 M170,57 L200,57" />
      </g>
      {/* cup */}
      <g {...stroke}>
        <path d="M24,62 C24,50 44,50 44,62 L48,100 C48,108 20,108 20,100 Z" transform="translate(-4 -6)" />
        <path d="M30,52 L30,36 M38,52 L38,36 M26,36 L42,36" transform="translate(-4 -6)" />
      </g>
    </svg>
  )
}

export function BodyFlow({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 320" role="img" aria-label="Stilisierte Körpersilhouette mit Bewegungsrichtungen der Behandlung" className={className}>
      <circle {...stroke} cx={100} cy={30} r={16} />
      <path
        {...stroke}
        d="M92,46 C92,56 88,60 76,66 C64,72 62,90 64,120 C66,140 74,150 78,170 C76,200 78,250 80,300 M108,46 C108,56 112,60 124,66 C136,72 138,90 136,120 C134,140 126,150 122,170 C124,200 122,250 120,300 M78,170 C90,176 110,176 122,170"
      />
      {/* flow arrows */}
      <g {...stroke} strokeWidth={1.6} opacity={0.7}>
        <path d="M92,290 C90,250 92,210 90,180" />
        <path d="M86,186 L90,178 L95,186" />
        <path d="M108,290 C110,250 108,210 110,180" />
        <path d="M105,186 L110,178 L114,186" />
        <path d="M100,170 C100,140 100,110 100,84" />
        <path d="M95,92 L100,83 L105,92" />
      </g>
      {/* sparkles */}
      <g fill="currentColor" opacity={0.6}>
        <path d="M168,90 l3,8 8,3 -8,3 -3,8 -3,-8 -8,-3 8,-3z" />
        <path d="M28,200 l2,6 6,2 -6,2 -2,6 -2,-6 -6,-2 6,-2z" />
      </g>
    </svg>
  )
}
