// Each ridge is printed in one colour, then cut with parallel gouge marks.
const ridges = [
  { edge: 'M-25 220 Q60 203 116 164 T218 143 Q255 125 304 151 T427 154 Q483 119 548 135 T755 101', ink: '#e2e4dc', cut: '#f6f4e8' },
  { edge: 'M-25 244 Q49 201 116 208 T241 191 Q291 184 347 143 T437 120 Q476 97 512 117 T603 131 Q668 82 755 92', ink: '#c2cfcb', cut: '#edf0e7' },
  { edge: 'M-25 294 Q32 264 97 272 T202 241 Q234 214 275 223 T368 198 Q400 170 467 184 T601 155 Q659 136 755 147', ink: '#839e9e', cut: '#ccd7ce' },
  { edge: 'M-25 314 Q34 288 100 305 T242 294 Q290 281 345 289 T488 256 Q544 218 608 233 T755 205', ink: '#416872', cut: '#b1c4bf' },
  { edge: 'M-25 351 Q70 323 139 345 T303 343 Q366 318 442 330 T592 302 Q658 268 755 282', ink: '#274c59', cut: '#94aeac' },
]

export function Instrument() {
  return (
    <svg className="instrument" viewBox="0 0 720 410" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <filter id="paper-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".68 .43" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <pattern id="sun-cuts" width="95" height="9" patternUnits="userSpaceOnUse">
          <path d="M2 3l24 -.4m9 .4 12 -.2m30 1 13 -.6" fill="none" stroke="#f2d4b4" strokeWidth=".9" />
        </pattern>
      </defs>
      <rect width="720" height="410" fill="#f1eddf" />
      <circle cx="487" cy="97" r="47" fill="#b5563e" />
      <circle cx="487" cy="97" r="47" fill="url(#sun-cuts)" />
      {ridges.map(({ edge, ink, cut }) => (
        <g key={ink}>
          <path d={edge + ' V420 H-25 Z'} fill={ink} />
          {Array.from({ length: 26 }, (_, i) => (
            <path key={i} d={edge} transform={`translate(${Math.sin(i * .46) * 8} ${4 + i * 4.7})`}
              fill="none" stroke={cut} opacity={i % 4 === 0 ? .92 : .56}
              strokeWidth={i % 3 === 0 ? 1.6 : .8} strokeDasharray={i % 3 === 0 ? '62 3 14 1' : undefined} />
          ))}
        </g>
      ))}
      <rect width="720" height="410" filter="url(#paper-grain)" opacity=".19" style={{ mixBlendMode: 'multiply' }} />
    </svg>
  )
}
