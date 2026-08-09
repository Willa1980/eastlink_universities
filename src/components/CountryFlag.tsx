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

const FLAGS: Record<string, { body: React.ReactNode }> = {
  Uganda: {
    body: (
      <>
        {[0, 3].map((i) => (
          <g key={i}>
            <rect x="0" y={i * 6.667} width="60" height="6.667" fill="#000000" />
            <rect x="0" y={(i + 1) * 6.667} width="60" height="6.667" fill="#FCD116" />
            <rect x="0" y={(i + 2) * 6.667} width="60" height="6.667" fill="#CE1126" />
          </g>
        ))}
        <circle cx="30" cy="20" r="11" fill="#FFFFFF" stroke="#D8D8D8" strokeWidth="0.9" />
        <g fill="#8A8A8A">
          <ellipse cx="28.5" cy="24.5" rx="4.6" ry="3.2" />
          <polygon points="24.6,22.8 20.8,24.5 24.6,26.6" />
          <circle cx="31" cy="13.2" r="1.7" />
          <path d="M32.7 13.2 L36.2 12.5 L32.7 14.2 Z" />
        </g>
        <path
          d="M30 22 Q33 18.5 31 14"
          fill="none"
          stroke="#8A8A8A"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path d="M26.5 27.5 L26 30.2" stroke="#8A8A8A" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M30 27.5 L30.3 30.2" stroke="#8A8A8A" strokeWidth="1.5" strokeLinecap="round" />
        <g stroke="#FCD116" strokeWidth="1.4" strokeLinecap="round" fill="none">
          <path d="M30.2 11.8 Q30 10 30 9" />
          <path d="M31.2 11.4 Q31.6 9.6 31.8 8.6" />
          <path d="M32.4 11.9 Q33.4 10.4 34.2 9.6" />
        </g>
      </>
    ),
  },
  Kenya: {
    body: (
      <>
        <rect x="0" y="0" width="60" height="40" fill="#FFFFFF" />
        <rect x="0" y="0" width="60" height="13.33" fill="#000000" />
        <rect x="0" y="13.33" width="60" height="1.67" fill="#FFFFFF" />
        <rect x="0" y="15" width="60" height="10" fill="#BB0000" />
        <rect x="0" y="25" width="60" height="1.67" fill="#FFFFFF" />
        <rect x="0" y="26.67" width="60" height="13.33" fill="#006600" />
        <line x1="16" y1="31" x2="44" y2="9" stroke="#FFFFFF" strokeWidth="2.1" />
        <line x1="16" y1="9" x2="44" y2="31" stroke="#FFFFFF" strokeWidth="2.1" />
        <path d="M22 8.5 L38 8.5 L38 25 Q30 33 22 25 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="1.8" />
        <path d="M23 9.6 L37 9.6 L37 24.5 Q30 31.6 23 24.5 Z" fill="none" stroke="#BB0000" strokeWidth="1" />
        <rect x="23" y="16" width="14" height="2.6" fill="#FFFFFF" />
        <rect x="23" y="12.4" width="14" height="1.8" fill="#BB0000" />
        <rect x="23" y="20.4" width="14" height="1.8" fill="#BB0000" />
      </>
    ),
  },
  Tanzania: {
    body: (
      <>
        <rect x="0" y="0" width="60" height="20" fill="#00A650" />
        <rect x="0" y="20" width="60" height="20" fill="#00A3DD" />
        <polygon points="3.9,45.8 63.9,5.8 56.1,-5.8 -3.9,34.2" fill="#FFE000" />
        <polygon points="2.2,43.3 62.2,3.3 57.8,-3.3 -2.2,36.7" fill="#000000" />
      </>
    ),
  },
  Rwanda: {
    body: (
      <>
        <rect x="0" y="0" width="60" height="20" fill="#00A1DE" />
        <rect x="0" y="20" width="60" height="10" fill="#FFD100" />
        <rect x="0" y="30" width="60" height="10" fill="#00A651" />
        <g fill="#FFD100">
          <circle cx="45" cy="12" r="3.4" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <rect key={a} x="44.35" y="4.4" width="1.3" height="3.4" transform={`rotate(${a} 45 12)`} />
          ))}
        </g>
      </>
    ),
  },
  Burundi: {
    body: (
      <>
        <polygon points="0,0 30,20 0,40" fill="#009346" />
        <polygon points="0,0 60,0 30,20" fill="#CE1126" />
        <polygon points="0,40 60,40 30,20" fill="#CE1126" />
        <polygon points="60,0 60,40 30,20" fill="#009346" />
        <circle cx="30" cy="20" r="7" fill="#FFFFFF" stroke="#009346" strokeWidth="1.4" />
        <circle cx="30" cy="16.8" r="1.3" fill="#CE1126" />
        <circle cx="27.2" cy="21.8" r="1.3" fill="#CE1126" />
        <circle cx="32.8" cy="21.8" r="1.3" fill="#CE1126" />
      </>
    ),
  },
  'S. Sudan': {
    body: (
      <>
        <rect x="0" y="0" width="60" height="13.33" fill="#000000" />
        <rect x="0" y="13.33" width="60" height="1.67" fill="#FFFFFF" />
        <rect x="0" y="15" width="60" height="10" fill="#D21034" />
        <rect x="0" y="25" width="60" height="1.67" fill="#FFFFFF" />
        <rect x="0" y="26.67" width="60" height="13.33" fill="#007229" />
        <polygon points="0,0 24,20 0,40" fill="#0F47AF" />
        <polygon points={STAR5(12, 20, 5.2)} fill="#FCD116" />
      </>
    ),
  },
  'South Sudan': {
    body: (
      <>
        <rect x="0" y="0" width="60" height="13.33" fill="#000000" />
        <rect x="0" y="13.33" width="60" height="1.67" fill="#FFFFFF" />
        <rect x="0" y="15" width="60" height="10" fill="#D21034" />
        <rect x="0" y="25" width="60" height="1.67" fill="#FFFFFF" />
        <rect x="0" y="26.67" width="60" height="13.33" fill="#007229" />
        <polygon points="0,0 24,20 0,40" fill="#0F47AF" />
        <polygon points={STAR5(12, 20, 5.2)} fill="#FCD116" />
      </>
    ),
  },
  'DR Congo': {
    body: (
      <>
        <rect x="0" y="0" width="60" height="40" fill="#007FFF" />
        <polygon points="3.9,45.8 63.9,5.8 56.1,-5.8 -3.9,34.2" fill="#F7D618" />
        <polygon points="2.2,43.3 62.2,3.3 57.8,-3.3 -2.2,36.7" fill="#CE1021" />
        <polygon points={STAR5(14, 13, 5.4)} fill="#F7D618" />
      </>
    ),
  },
  'DRC': {
    body: (
      <>
        <rect x="0" y="0" width="60" height="40" fill="#007FFF" />
        <polygon points="3.9,45.8 63.9,5.8 56.1,-5.8 -3.9,34.2" fill="#F7D618" />
        <polygon points="2.2,43.3 62.2,3.3 57.8,-3.3 -2.2,36.7" fill="#CE1021" />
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
