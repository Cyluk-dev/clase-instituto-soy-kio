import { palette } from './palette'

export function SvgDefs() {
  return (
    <defs>
      <marker id="arrow-solid" markerWidth="13" markerHeight="10" refX="11" refY="5" orient="auto">
        <path d="M 0 0 L 12 5 L 0 10 z" fill={palette.line} />
      </marker>
      <marker id="arrow-return" markerWidth="13" markerHeight="10" refX="11" refY="5" orient="auto">
        <path d="M 0 0 L 12 5 L 0 10 z" fill={palette.skyDark} />
      </marker>
      <filter id="soft-shadow" x="-12%" y="-12%" width="124%" height="124%">
        <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#1e5873" floodOpacity="0.16" />
      </filter>
    </defs>
  )
}
