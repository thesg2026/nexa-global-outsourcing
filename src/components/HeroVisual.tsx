/**
 * Original, abstract illustration of a finance workspace: bars, a trend line, a reconciled check and a calendar tile.
 * It is decorative only and carries no data or claims. Motion is CSS-only and is switched off for reduced-motion visitors.
 */
export default function HeroVisual({ className = '' }: { className?: string }) {
  const bars = [
    { x: 64, h: 58 }, { x: 108, h: 84 }, { x: 152, h: 70 }, { x: 196, h: 112 }, { x: 240, h: 96 }, { x: 284, h: 138 },
  ];
  return (
    <svg viewBox="0 0 480 380" role="img" aria-label="Illustration of a finance dashboard with a bar chart, a trend line and a completed checklist" className={className}>
      <defs>
        <linearGradient id="hv-card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#13305A" /><stop offset="1" stopColor="#0B1F3B" />
        </linearGradient>
        <linearGradient id="hv-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E6C75A" /><stop offset="1" stopColor="#B8942A" />
        </linearGradient>
      </defs>

      {/* soft background glow */}
      <circle cx="380" cy="80" r="110" fill="#D4AF37" opacity="0.10" />
      <circle cx="90" cy="320" r="90" fill="#FAF7F0" opacity="0.06" />

      {/* main dashboard card */}
      <g className="hv-float">
        <rect x="28" y="40" width="360" height="270" rx="22" fill="url(#hv-card)" stroke="#FAF7F0" strokeOpacity="0.14" />
        <rect x="52" y="64" width="90" height="10" rx="5" fill="#FAF7F0" opacity="0.5" />
        <rect x="52" y="82" width="56" height="8" rx="4" fill="#FAF7F0" opacity="0.22" />
        {/* gridlines */}
        {[150, 190, 230, 270].map((y) => <line key={y} x1="52" x2="364" y1={y} y2={y} stroke="#FAF7F0" strokeOpacity="0.1" />)}
        {/* bars */}
        {bars.map((b, i) => (
          <rect key={b.x} x={b.x} y={270 - b.h} width="26" height={b.h} rx="6" fill="url(#hv-bar)" className="hv-bar" style={{ animationDelay: `${i * 90}ms` }} />
        ))}
        {/* trend line */}
        <path d="M70 232 C 110 200, 140 214, 175 178 S 250 150, 292 122 S 340 100, 358 92" fill="none" stroke="#FAF7F0" strokeWidth="3" strokeLinecap="round" className="hv-line" pathLength={1} />
        <circle cx="358" cy="92" r="6" fill="#FAF7F0" className="hv-dot" />
      </g>

      {/* checklist chip */}
      <g className="hv-float hv-float-2">
        <rect x="262" y="236" width="190" height="104" rx="18" fill="#FAF7F0" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(0 ${i * 28})`}>
            <rect x="282" y="256" width="18" height="18" rx="5" fill={i < 2 ? '#D4AF37' : 'none'} stroke="#D4AF37" strokeWidth="2" />
            {i < 2 && <path d="M286 265 l4 4 l7 -8" fill="none" stroke="#0B1F3B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
            <rect x="310" y="261" width={i === 0 ? 110 : i === 1 ? 86 : 98} height="8" rx="4" fill="#0B1F3B" opacity={i < 2 ? 0.7 : 0.3} />
          </g>
        ))}
      </g>

      {/* calendar tile */}
      <g className="hv-float hv-float-3">
        <rect x="330" y="26" width="104" height="92" rx="16" fill="#FAF7F0" />
        <rect x="330" y="26" width="104" height="26" rx="16" fill="#D4AF37" />
        <rect x="330" y="40" width="104" height="12" fill="#D4AF37" />
        {Array.from({ length: 12 }).map((_, i) => (
          <circle key={i} cx={350 + (i % 4) * 22} cy={72 + Math.floor(i / 4) * 16} r="4.5" fill={i === 6 ? '#0B1F3B' : '#0B1F3B'} opacity={i === 6 ? 1 : 0.18} />
        ))}
      </g>
    </svg>
  );
}
