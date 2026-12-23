/** Teaching figure for the empty state. Drawn, not data: the caption says so. */
export function FallFigure() {
  const line = "M40 214 C80 200 96 176 130 168 S178 120 214 98 S262 60 286 56 C312 60 322 126 344 150 S372 206 392 212 C420 214 432 176 462 166 S512 124 540 112 S592 70 628 56 S690 30 720 22";
  return (
    <figure>
      <svg viewBox="0 0 760 268" className="hidden w-full sm:block" role="img" aria-label="A line rises to a peak, falls, then takes much longer to climb back to where it was.">
        <path d="M286 56 H628 L628 56 C592 70 552 106 540 112 S490 156 462 166 S420 214 392 212 S352 174 344 150 S312 60 286 56Z" fill="#E0211E" opacity=".07" />
        <line x1="286" x2="628" y1="56" y2="56" stroke="#85827A" strokeWidth="1.5" strokeDasharray="4 5" />
        <path d={line} fill="none" stroke="#0249B1" strokeWidth="3" strokeLinecap="round" />
        <line x1="392" x2="392" y1="62" y2="204" stroke="#B4231F" strokeWidth="1.5" />
        <g fontSize="16" fontWeight="600" fill="#1A1813">
          <text x="286" y="36" textAnchor="middle">The peak</text>
          <text x="404" y="100" fill="#B4231F">The deepest fall</text>
          <text x="634" y="34" textAnchor="end">Back to where it was</text>
          <text x="457" y="254" textAnchor="middle" fill="#5C5A54">Time spent waiting</text>
        </g>
        <path d="M286 234 H628 M286 228 v12 M628 228 v12" stroke="#5C5A54" strokeWidth="1.5" fill="none" />
        {[[286, 56], [392, 212], [628, 56]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="#fff" stroke="#0249B1" strokeWidth="3" />)}
      </svg>
      <svg viewBox="0 0 340 250" className="w-full sm:hidden" role="img" aria-label="A line rises to a peak, falls, then takes much longer to climb back to where it was.">
        <path d="M90 60 C104 64 112 180 136 184 C176 184 214 90 280 60Z" fill="#E0211E" opacity=".07" />
        <line x1="90" x2="280" y1="60" y2="60" stroke="#85827A" strokeWidth="1.5" strokeDasharray="4 5" />
        <path d="M8 180 C40 150 60 66 90 60 C108 62 112 182 136 184 C176 184 214 90 280 60 S320 40 334 34" fill="none" stroke="#0249B1" strokeWidth="3" strokeLinecap="round" />
        <line x1="136" x2="136" y1="66" y2="176" stroke="#B4231F" strokeWidth="1.5" />
        <g fontSize="14" fontWeight="600" fill="#1A1813">
          <text x="90" y="40" textAnchor="middle">The peak</text>
          <text x="145" y="92" fill="#B4231F">Deepest fall</text>
          <text x="336" y="24" textAnchor="end">Back to where it was</text>
          <text x="185" y="236" textAnchor="middle" fill="#5C5A54">Time spent waiting</text>
        </g>
        <path d="M90 214 H280 M90 208 v12 M280 208 v12" stroke="#5C5A54" strokeWidth="1.5" fill="none" />
        {[[90, 60], [136, 184], [280, 60]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#fff" stroke="#0249B1" strokeWidth="3" />)}
      </svg>
      <figcaption className="mt-2 text-[14px] text-muted-foreground">A drawing to explain the idea, not a real fund.</figcaption>
    </figure>
  );
}
