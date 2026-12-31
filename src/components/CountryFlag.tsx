import type { CSSProperties } from 'react'

interface CountryFlagProps {
  country: string
  className?: string
  style?: CSSProperties
  fill?: boolean
}

const STAR5 = (cx: number, cy: number, r: number, ir = r * 0.42): string => {
  const pts: string[] = []
  for (let k = 0; k < 5; k++) {
    const ao = (-90 + k * 72) * (Math.PI / 180)
    const ai = (-90 + 36 + k * 72) * (Math.PI / 180)
    pts.push(`${(cx + r * Math.cos(ao)).toFixed(2)},${(cy + r * Math.sin(ao)).toFixed(2)}`)
    pts.push(`${(cx + ir * Math.cos(ai)).toFixed(2)},${(cy + ir * Math.sin(ai)).toFixed(2)}`)
  }
  return pts.join(' ')
}

const STAR6 = (cx: number, cy: number, r: number, ir = r * 0.5): string => {
  const pts: string[] = []
  for (let k = 0; k < 6; k++) {
    const ao = (-90 + k * 60) * (Math.PI / 180)
    const ai = (-90 + 30 + k * 60) * (Math.PI / 180)
    pts.push(`${(cx + r * Math.cos(ao)).toFixed(2)},${(cy + r * Math.sin(ao)).toFixed(2)}`)
    pts.push(`${(cx + ir * Math.cos(ai)).toFixed(2)},${(cy + ir * Math.sin(ai)).toFixed(2)}`)
  }
  return pts.join(' ')
}

const FLAGS: Record<string, { body: React.ReactNode }> = {
  Uganda: {
    body: (
      <>
        <rect x="0" y="0" width="60" height="6.667" fill="#000000" />
        <rect x="0" y="6.667" width="60" height="6.667" fill="#fcdc04" />
        <rect x="0" y="13.334" width="60" height="6.667" fill="#d90000" />
        <rect x="0" y="20" width="60" height="6.667" fill="#000000" />
        <rect x="0" y="26.667" width="60" height="6.667" fill="#fcdc04" />
        <rect x="0" y="33.334" width="60" height="6.667" fill="#d90000" />
        <circle cx="30" cy="20" r="6.23" fill="#fff" />
        <g transform="translate(30,20)" shapeRendering="geometricPrecision">
          <path fill="#9ca69c" d="M -0.89,5.87 C -0.89,5.87 -0.12,4.99 1.38,5.18 C 1.16,4.81 0.43,4.85 0.43,4.85 C 0.43,4.85 0.20,3.13 0.38,3.04 C 0.55,2.96 1.31,3.05 1.31,3.05 C 1.40,3.05 1.58,2.78 1.44,2.61 C 1.31,2.44 0.91,1.79 1.07,1.66 C 1.23,1.53 2.12,1.73 2.12,1.73 L -0.38,-1.48 C -0.38,-1.48 -0.64,-2.68 -0.13,-3.26 C 0.49,-3.77 0.43,-4.33 0.40,-4.32 C 0.32,-4.88 -0.53,-5.28 -1.11,-4.77 C -1.45,-4.36 -1.22,-4.04 -1.22,-4.04 C -1.22,-4.04 -2.11,-3.80 -2.15,-3.65 C -2.18,-3.49 -1.14,-3.67 -1.14,-3.67 L -1.24,-2.96 C -1.24,-2.96 -3.27,-1.11 -1.72,0.48 C -1.70,0.47 -1.67,0.41 -1.67,0.41 C -1.67,0.41 -1.12,1.08 -0.55,1.23 C -0.01,1.79 -0.06,1.70 -0.06,1.70 C -0.06,1.70 0.05,2.57 -0.05,2.74 C -0.18,2.70 -1.56,2.65 -1.77,2.73 C -1.95,2.79 -2.66,2.75 -2.48,3.91 C -2.35,3.60 -2.23,3.32 -2.23,3.32 C -2.23,3.32 -2.25,3.74 -2.08,3.89 C -2.11,3.45 -1.91,3.15 -1.91,3.15 C -1.91,3.15 -1.88,3.63 -1.77,3.70 C -1.67,3.77 -1.67,2.92 -1.08,2.99 C -0.49,3.06 -0.06,3.04 -0.06,3.04 C -0.06,3.04 0.14,4.71 0.07,4.86 C -0.35,4.77 -1.37,4.91 -1.43,5.16 C -0.84,5.13 -0.56,5.20 -0.56,5.20 C -0.56,5.20 -1.04,5.62 -0.89,5.87 z M -0.65,-3.22 C -0.65,-3.22 -2.13,-1.60 -1.49,-0.35 C -1.46,-0.52 -1.47,-0.63 -1.45,-0.63 C -1.49,-0.65 -1.27,-0.48 -1.29,-0.51 C -1.28,-0.60 -1.35,-0.79 -1.35,-0.79 C -1.29,-0.78 -1.22,-0.76 -1.15,-0.74 C -1.19,-0.82 -1.23,-0.89 -1.27,-0.96 C -1.18,-0.95 -1.08,-0.94 -0.99,-0.93 C -0.99,-0.93 -1.09,-1.19 -1.05,-1.19 C -1.02,-1.19 -0.82,-1.18 -0.82,-1.18 C -1.24,-1.93 -0.84,-2.55 -0.65,-3.22 z M -0.14,-4.62 C -0.14,-4.62 -0.06,-4.06 -0.37,-3.89 C -0.42,-3.86 -0.61,-3.80 -0.58,-3.68 C -0.55,-3.53 -0.46,-3.55 -0.34,-3.58 C -0.02,-3.64 0.35,-4.32 -0.14,-4.62 z M -0.27,0.35 C -0.29,0.45 -0.38,0.79 -0.25,1.05 C 0.10,0.90 0.26,0.94 0.38,1.02 C 0.09,0.79 -0.02,0.69 -0.27,0.35 z M 2.35,2.06 C 2.35,2.06 1.84,0.83 0.53,0.52 C -0.77,0.20 -0.60,-1.19 -0.50,-1.27 C -0.44,-1.39 -0.40,-1.58 -0.02,-1.40 C 0.36,-1.22 2.09,-0.35 2.33,-0.31 C 2.58,-0.26 2.37,2.09 2.35,2.06 z"/>
          <path fill="#d90000" d="M -1.10,-4.77 L -1.50,-5.52 C -1.35,-5.67 -1.08,-5.80 -0.67,-5.80 C -0.67,-5.77 -0.71,-4.98 -0.71,-4.98 z M 0.21,-4.67 L 0.62,-5.31 C 0.89,-5.02 1.01,-4.81 1.05,-4.50 C 1.06,-4.49 0.40,-4.33 0.40,-4.34 C 0.40,-4.35 0.21,-4.66 0.21,-4.67 z M -1.16,-3.67 C -1.24,-3.60 -1.65,-3.18 -1.25,-3.02 C -0.83,-3.14 -0.94,-3.21 -0.85,-3.31 C -0.85,-3.50 -1.06,-3.55 -1.16,-3.67 z M 1.11,0.51 C 1.09,0.52 2.85,1.55 2.32,2.44 C 2.82,2.11 2.66,1.52 2.66,1.52 C 2.66,1.52 3.07,2.60 2.07,3.12 C 2.18,3.21 2.25,3.19 2.25,3.19 L 2.08,3.36 C 2.08,3.36 2.00,3.49 2.67,3.16 C 2.49,3.31 2.48,3.42 2.48,3.42 C 2.48,3.42 2.53,3.56 2.97,3.18 C 2.61,3.56 2.53,3.76 2.53,3.75 C 3.49,3.67 5.58,0.55 1.87,-0.37 C 2.07,-0.16 2.04,-0.19 2.04,-0.19 z"/>
          <path fill="#fcdc04" d="M -0.71,-4.97 L -0.65,-5.80 C -0.65,-5.80 0.19,-5.85 0.64,-5.30 C 0.65,-5.31 0.19,-4.66 0.19,-4.66 z"/>
          <path fill="#fff" d="M 0.34,1.96 L 0.36,2.76 C 0.36,2.76 0.64,2.81 0.77,2.76 C 0.89,2.71 0.76,2.20 0.34,1.96 z M 1.19,0.20 C 1.43,0.38 1.51,0.43 1.54,0.52 C 1.32,0.47 1.12,0.48 1.12,0.48 C 1.12,0.48 0.65,0.03 0.56,-0.01 C 0.50,-0.01 0.13,-0.24 0.13,-0.24 C -0.06,-0.33 -0.23,-0.97 0.45,-0.79 C 1.16,-0.45 1.26,-0.43 1.26,-0.43 C 1.54,-0.34 1.81,-0.25 2.09,-0.16 C 2.25,0.02 2.41,0.20 2.58,0.38 C 2.58,0.38 1.72,-0.05 1.61,-0.06 C 1.84,0.13 1.98,0.40 1.98,0.40 C 1.71,0.32 1.47,0.25 1.19,0.20 z"/>
          <circle cx="-0.8" cy="-4.13" r="0.12" fill="#fff"/>
        </g>
      </>
    ),
  },
  Kenya: {
    body: (
      <>
        <rect x="0" y="0" width="60" height="40" fill="#FFFFFF" />
        <rect x="0" y="0" width="60" height="12" fill="#000000" />
        <rect x="0" y="12" width="60" height="2" fill="#FFFFFF" />
        <rect x="0" y="14" width="60" height="12" fill="#922529" />
        <rect x="0" y="26" width="60" height="2" fill="#FFFFFF" />
        <rect x="0" y="28" width="60" height="12" fill="#008C51" />
        <g transform="translate(30,20)">
          <path d="M-0.25,-13.86 h0.5 V9.5 c0.5,-0.5 0.5,-1.25 0.5,-2 0,-0.5 0,-2.5 -0.75,-4.67 C-0.75,-14 -0.75,-12 -0.75,-11.5 c0,0.75 0,1.5 0.5,2 z" fill="#fff" stroke="#000" strokeWidth="0.15" transform="rotate(30)"/>
          <path d="M-0.25,-13.86 h0.5 V9.5 c0.5,-0.5 0.5,-1.25 0.5,-2 0,-0.5 0,-2.5 -0.75,-4.67 C-0.75,-14 -0.75,-12 -0.75,-11.5 c0,0.75 0,1.5 0.5,2 z" fill="#000" stroke="#000" strokeWidth="0.15" transform="scale(-1,1) rotate(30)"/>
          <path fill="#922529" d="M-30,-6 v12 h25.25 c0.75,2 3.25,6 4.75,6 s4,-4 4.75,-6 h25.25 v-12 H4.75 C4,-8 1.5,-12 0,-12 s-4,4 -4.75,6 z"/>
          <path d="M4.75,6 c0.75,-2 1.25,-4 1.25,-6 s-0.5,-4 -1.25,-6 c-0.75,2 -1.25,4 -1.25,6 s0.5,4 1.25,6" fill="none" stroke="#922529" strokeWidth="0.3"/>
          <path d="M-4.75,6 c-0.75,-2 -1.25,-4 -1.25,-6 s0.5,-4 1.25,-6 c0.75,2 1.25,4 1.25,6 s-0.5,4 -1.25,6" fill="none" stroke="#922529" strokeWidth="0.3"/>
          <g fill="#fff">
            <ellipse rx="1" ry="1.5"/>
            <path d="M0.25,1.46 s1,2 1,5.25 -1,5.25 -1,5.25z" fill="#fff"/>
            <path d="M-0.25,1.46 s-1,2 -1,5.25 1,5.25 1,5.25z" fill="#fff"/>
            <path d="M0.25,-1.46 s1,-2 1,-5.25 -1,-5.25 -1,-5.25z" fill="#fff"/>
            <path d="M-0.25,-1.46 s-1,-2 -1,-5.25 1,-5.25 1,-5.25z" fill="#fff"/>
          </g>
        </g>
      </>
    ),
  },
  Tanzania: {
    body: (
      <>
        <rect x="0" y="0" width="60" height="40" fill="#1EB53A" />
        <rect x="0" y="0" width="60" height="40" fill="#00A3DD" clipPath="url(#tanz-clip)" />
        <defs>
          <clipPath id="tanz-clip">
            <polygon points="0,40 60,0 60,40" />
          </clipPath>
        </defs>
        <polygon points="-4,44 64,-4 64,0 0,44" fill="#FCD116" />
        <polygon points="-4,44 64,-4 64,-4.5 0,43.5" fill="#000000" />
        <polygon points="0,44 64,0 64,-0.5 0,43.5" fill="#000000" />
        <polygon points="-4,44 64,-4 60,0 -4,40" fill="#FCD116" />
        <polygon points="-3,43 63,-3 59.5,0.5 -3,39.5" fill="#000000" />
      </>
    ),
  },
  Rwanda: {
    body: (
      <>
        <rect x="0" y="0" width="60" height="40" fill="#00A1DE" />
        <rect x="0" y="20" width="60" height="10" fill="#FFD100" />
        <rect x="0" y="30" width="60" height="10" fill="#00A651" />
        <g fill="#FFD100">
          <circle cx="45" cy="12" r="3.4" />
          {Array.from({ length: 24 }, (_, i) => i * 15).map((a) => (
            <rect key={a} x="44.35" y="4.4" width="1.3" height="3.4" transform={`rotate(${a} 45 12)`} />
          ))}
        </g>
      </>
    ),
  },
  Burundi: {
    body: (
      <>
        <polygon points="0,0 30,20 0,40" fill="#009A44" />
        <polygon points="0,0 60,0 30,20" fill="#CE1126" />
        <polygon points="0,40 60,40 30,20" fill="#CE1126" />
        <polygon points="60,0 60,40 30,20" fill="#009A44" />
        <circle cx="30" cy="20" r="7" fill="#FFFFFF" stroke="#009A44" strokeWidth="1.4" />
        <polygon points={STAR6(30, 15.5, 3.2)} fill="#CE1126" stroke="#009A44" strokeWidth="0.4" />
        <polygon points={STAR6(26.5, 22, 3.2)} fill="#CE1126" stroke="#009A44" strokeWidth="0.4" />
        <polygon points={STAR6(33.5, 22, 3.2)} fill="#CE1126" stroke="#009A44" strokeWidth="0.4" />
      </>
    ),
  },
  'S. Sudan': {
    body: (
      <>
        <path fill="#FFF" d="M0 0H60V40H0Z" />
        <path d="M0 0H60v10H0Z" />
        <path fill="#E22028" d="M0 11.67H60v10H0Z" />
        <path fill="#00914C" d="M0 23.33H60v10H0Z" />
        <path fill="#00B6F2" d="M0 0 27.42,20 0 40Z" />
        <path fill="#FFE51A" d="M9.14,16.67 12.24,28.16 6.07,22.44H14.16 L8,28.16Z" />
      </>
    ),
  },
  'South Sudan': {
    body: (
      <>
        <path fill="#FFF" d="M0 0H60V40H0Z" />
        <path d="M0 0H60v10H0Z" />
        <path fill="#E22028" d="M0 11.67H60v10H0Z" />
        <path fill="#00914C" d="M0 23.33H60v10H0Z" />
        <path fill="#00B6F2" d="M0 0 27.42,20 0 40Z" />
        <path fill="#FFE51A" d="M9.14,16.67 12.24,28.16 6.07,22.44H14.16 L8,28.16Z" />
      </>
    ),
  },
  'DR Congo': {
    body: (
      <>
        <rect x="0" y="0" width="60" height="40" fill="#007FFF" />
        <polygon points="-4,44 64,-4 64,0 0,44" fill="#F7D618" />
        <polygon points="-4,44 64,-4 60,0 -4,40" fill="#CE1021" />
        <polygon points="-3,43 63,-3 59.5,0.5 -3,39.5" fill="#F7D618" />
        <polygon points={STAR5(14, 13, 5.4)} fill="#F7D618" />
      </>
    ),
  },
  'DRC': {
    body: (
      <>
        <rect x="0" y="0" width="60" height="40" fill="#007FFF" />
        <polygon points="-4,44 64,-4 64,0 0,44" fill="#F7D618" />
        <polygon points="-4,44 64,-4 60,0 -4,40" fill="#CE1021" />
        <polygon points="-3,43 63,-3 59.5,0.5 -3,39.5" fill="#F7D618" />
        <polygon points={STAR5(14, 13, 5.4)} fill="#F7D618" />
      </>
    ),
  },
  Ethiopia: {
    body: (
      <>
        <rect x="0" y="0" width="60" height="13.33" fill="#078930" />
        <rect x="0" y="13.33" width="60" height="13.33" fill="#FCDD09" />
        <rect x="0" y="26.66" width="60" height="13.34" fill="#DA121A" />
        <circle cx="30" cy="20" r="9" fill="#0F47AF" />
        <polygon points={STAR5(30, 20, 5.4)} fill="#FCDD09" />
      </>
    ),
  },
  Somalia: {
    body: (
      <>
        <rect x="0" y="0" width="60" height="40" fill="#4189DD" />
        <polygon points={STAR5(30, 20, 7)} fill="#FFFFFF" />
      </>
    ),
  },
}

const FALLBACK = (
  <>
    <rect x="0" y="0" width="60" height="40" fill="#E8EAF0" />
    <circle cx="30" cy="20" r="7" fill="#B9BFCC" />
  </>
)

export default function CountryFlag({ country, className = '', style, fill = false }: CountryFlagProps) {
  const flag = FLAGS[country]
  return (
    <svg
      viewBox="0 0 60 40"
      preserveAspectRatio={fill ? 'xMidYMid slice' : undefined}
      className={`inline-block shrink-0 ${className}`}
      style={fill ? style : { borderRadius: '4px', boxShadow: '0 0 0 1px rgba(0,0,0,0.12)', ...style }}
      aria-label={`Flag of ${country}`}
      role="img"
    >
      {flag ? flag.body : FALLBACK}
    </svg>
  )
}
