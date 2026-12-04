// Hand-drawn SVG illustrations (no stock photos needed).
// Swap for real photos of your team and work later — real photos build the most trust.

export function HomeScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 440" className={className} role="img" aria-label="Illustration of a bright, freshly cleaned living room">
      <defs>
        <linearGradient id="wall" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d6efe5" /><stop offset="1" stopColor="#bfe5d6" /></linearGradient>
        <linearGradient id="win" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fff8d6" /><stop offset="1" stopColor="#bfe8ff" /></linearGradient>
        <linearGradient id="floor" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e9c99a" /><stop offset="1" stopColor="#d9b27c" /></linearGradient>
      </defs>
      <rect width="560" height="440" rx="28" fill="url(#wall)" />
      {/* window */}
      <rect x="300" y="48" width="200" height="180" rx="10" fill="#fff" />
      <rect x="312" y="60" width="176" height="156" rx="6" fill="url(#win)" />
      <path d="M400 60v156M312 138h176" stroke="#fff" strokeWidth="8" />
      <circle cx="450" cy="96" r="18" fill="#f5d547" />
      <path d="M312 190c40-26 80-30 120-14s40 14 56 8v32H312z" fill="#9fd7bd" />
      {/* light rays */}
      <path d="M312 216L220 380h140l40-164z" fill="#fff8d6" opacity=".45" />
      {/* floor */}
      <path d="M0 330h560v82a28 28 0 0 1-28 28H28A28 28 0 0 1 0 412z" fill="url(#floor)" />
      {Array.from({ length: 7 }).map((_, i) => (<path key={i} d={`M${i * 90 - 20} 440L${i * 90 + 40} 330`} stroke="#cfa66c" strokeWidth="2" opacity=".5" />))}
      <ellipse cx="200" cy="392" rx="150" ry="22" fill="#fff" opacity=".35" />
      {/* sofa */}
      <rect x="54" y="232" width="250" height="70" rx="22" fill="#0d5c46" />
      <rect x="40" y="262" width="278" height="64" rx="20" fill="#1f8a68" />
      <rect x="40" y="262" width="278" height="14" rx="7" fill="#2ea57e" />
      <rect x="62" y="326" width="12" height="24" rx="4" fill="#083d2f" />
      <rect x="284" y="326" width="12" height="24" rx="4" fill="#083d2f" />
      <rect x="84" y="222" width="70" height="52" rx="14" fill="#f5d547" />
      <rect x="196" y="226" width="64" height="48" rx="14" fill="#fff" />
      {/* side table + plant */}
      <rect x="350" y="290" width="80" height="10" rx="4" fill="#0f1f1a" />
      <path d="M360 300l-8 52M420 300l8 52" stroke="#0f1f1a" strokeWidth="6" strokeLinecap="round" />
      <path d="M372 290h36l-5-30h-26z" fill="#fff" />
      <path d="M390 262c-20-30-36-34-44-30 10 2 24 14 40 32zM390 262c4-36 18-50 28-50-6 8-14 26-22 52zM390 262c18-22 36-26 46-20-12 0-28 8-42 22z" fill="#1f8a68" />
      {/* spray bottle */}
      <g transform="translate(456 266)">
        <rect x="6" y="30" width="44" height="64" rx="10" fill="#f5d547" />
        <rect x="14" y="16" width="26" height="18" rx="4" fill="#0d5c46" />
        <path d="M14 18h-14v-8h30" stroke="#0d5c46" strokeWidth="8" strokeLinejoin="round" fill="none" />
        <rect x="16" y="50" width="24" height="22" rx="4" fill="#fff" />
      </g>
      {/* sparkles */}
      {[[120, 120, 1], [210, 80, 0.7], [520, 300, 0.8], [250, 186, 0.6], [70, 170, 0.5]].map(([x, y, s], i) => (
        <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M0-22C3-6 6-3 22 0 6 3 3 6 0 22-3 6-6 3-22 0-6-3-3-6 0-22z" fill={i % 2 ? "#fff" : "#f5d547"} />
      ))}
    </svg>
  );
}

export function OfficeScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 400" className={className} role="img" aria-label="Illustration of a clean, bright office">
      <rect width="560" height="400" rx="28" fill="#0d5c46" />
      {/* windows grid */}
      {Array.from({ length: 4 }).map((_, i) => (
        <rect key={i} x={40 + i * 124} y="36" width="108" height="150" rx="6" fill="#1f8a68" />
      ))}
      {Array.from({ length: 4 }).map((_, i) => (
        <path key={i} d={`M${60 + i * 124} 170l40-110`} stroke="#4fbf98" strokeWidth="10" opacity=".5" />
      ))}
      <rect x="0" y="300" width="560" height="100" fill="#083d2f" />
      <path d="M0 300h560" stroke="#f5d547" strokeWidth="4" />
      {/* desks */}
      {[60, 300].map((x) => (
        <g key={x}>
          <rect x={x} y="246" width="200" height="12" rx="4" fill="#f4f1ea" />
          <rect x={x + 10} y="258" width="8" height="52" fill="#f4f1ea" />
          <rect x={x + 182} y="258" width="8" height="52" fill="#f4f1ea" />
          <rect x={x + 60} y="186" width="84" height="56" rx="6" fill="#0f1f1a" />
          <rect x={x + 66} y="192" width="72" height="44" rx="3" fill="#bfe8ff" />
          <rect x={x + 96} y="242" width="12" height="6" fill="#0f1f1a" />
          <rect x={x + 150} y="226" width="20" height="20" rx="4" fill="#f5d547" />
        </g>
      ))}
      {/* shine streaks on floor */}
      <path d="M90 360h120M330 380h160M220 340h80" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".35" />
      {[[500, 70, 1], [270, 120, 0.7], [40, 330, 0.6]].map(([x, y, s], i) => (
        <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M0-22C3-6 6-3 22 0 6 3 3 6 0 22-3 6-6 3-22 0-6-3-3-6 0-22z" fill="#f5d547" />
      ))}
    </svg>
  );
}
