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
