import { useMemo, useState, type ReactNode } from 'react'
import { useSize } from '../lib/format'

export interface Series {
  key: string
  name: string
  color: string
  values: (number | null)[]
}

function niceStep(range: number, count: number) {
  const raw = range / count
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const n = raw / mag
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10
  return step * mag
}

export function niceTicks(max: number, count = 4, min = 0): number[] {
  if (max <= min) max = min + 1
  const step = niceStep(max - min, count)
  const top = Math.ceil(max / step) * step
  const out: number[] = []
  for (let v = min; v <= top + step / 2; v += step) out.push(Math.round(v * 1000) / 1000)
  return out
}

interface LineProps {
  labels: string[]
  series: Series[]
  height?: number
  stacked?: boolean
  yTicks?: number[]
  yFormat?: (n: number) => string
  valueFormat?: (n: number) => string
  tooltipTitle?: (i: number) => ReactNode
  tooltipBody?: (i: number) => ReactNode
  left?: number
}

export function LineChart({ labels, series, height = 230, stacked, yTicks, yFormat = (n) => String(n), valueFormat, tooltipTitle, tooltipBody, left = 44 }: LineProps) {
  const [ref, width] = useSize<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const m = { l: left, r: 14, t: 10, b: 28 }
  const n = labels.length
  const w = Math.max(100, width)
  const iw = w - m.l - m.r
  const ih = height - m.t - m.b

  const stackedVals = useMemo(() => {
    if (!stacked) return null
    const acc: number[] = new Array(n).fill(0)
    return series.map((s) =>
      s.values.map((v, i) => {
        const lo = acc[i]
        acc[i] += v ?? 0
        return [lo, acc[i]] as [number, number]
      }),
    )
  }, [series, stacked, n])

  const maxV = useMemo(() => {
    if (stackedVals && stackedVals.length) return Math.max(...stackedVals[stackedVals.length - 1].map((p) => p[1]), 1)
    return Math.max(1, ...series.flatMap((s) => s.values.filter((v): v is number => v != null)))
  }, [series, stackedVals])
  const ticks = yTicks ?? niceTicks(maxV, 4)
  const yMin = ticks[0]
  const yMax = ticks[ticks.length - 1]
  const x = (i: number) => m.l + (n <= 1 ? iw / 2 : (i * iw) / (n - 1))
  const y = (v: number) => m.t + ih - ((v - yMin) / (yMax - yMin || 1)) * ih

  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(iw / 76))))

  function linePaths(vals: (number | null)[]) {
    const solid: string[] = []
    const dashed: string[] = []
    let seg = ''
    let lastIdx = -1
    vals.forEach((v, i) => {
      if (v == null) {
        if (seg) solid.push(seg)
        seg = ''
        return
      }
      if (lastIdx >= 0 && lastIdx < i - 1) dashed.push(`M${x(lastIdx)},${y(vals[lastIdx]!)}L${x(i)},${y(v)}`)
      seg += `${seg ? 'L' : 'M'}${x(i)},${y(v)}`
      lastIdx = i
    })
    if (seg) solid.push(seg)
    return { solid, dashed }
  }

  const onMove = (e: React.MouseEvent<SVGRectElement>) => {
    const rect = (e.currentTarget as SVGRectElement).getBoundingClientRect()
    const px = e.clientX - rect.left
    const i = Math.round((px / rect.width) * (n - 1))
    setHover(Math.max(0, Math.min(n - 1, i)))
  }

  const fmt = valueFormat ?? yFormat
  const tipLeft = hover != null ? Math.min(x(hover) + 14, w - 200) : 0

  return (
    <div className="chart" ref={ref} style={{ height }}>
      {width > 0 && (
        <svg width={w} height={height} role="img" aria-label={series.map((s) => s.name).join(', ')}>
          <g className="grid">
            {ticks.map((t) => (
              <line key={t} x1={m.l} x2={w - m.r} y1={y(t)} y2={y(t)} />
            ))}
          </g>
          <g className="axis">
            {ticks.map((t) => (
              <text key={t} x={m.l - 8} y={y(t) + 4} textAnchor="end">
                {yFormat(t)}
              </text>
            ))}
            {labels.map((l, i) =>
              i % every === 0 || i === n - 1 ? (
                <text key={i} x={x(i)} y={height - 8} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}>
                  {l}
                </text>
              ) : null,
            )}
          </g>
          {stackedVals
            ? series.map((s, si) => {
                const pts = stackedVals[si]
                const top = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p[1])}`).join('')
                const bottom = pts
                  .map((p, i) => [i, p[0]] as const)
                  .reverse()
                  .map(([i, v]) => `L${x(i)},${y(v)}`)
                  .join('')
                return (
                  <g key={s.key}>
                    <path d={top + bottom + 'Z'} fill={s.color} fillOpacity={0.28} />
                    <path d={top} fill="none" stroke={s.color} strokeWidth={1.6} strokeLinejoin="round" />
                  </g>
                )
              })
            : series.map((s) => {
                const { solid, dashed } = linePaths(s.values)
                return (
                  <g key={s.key}>
                    {dashed.map((d, i) => (
                      <path key={'d' + i} d={d} fill="none" stroke={s.color} strokeWidth={2} strokeDasharray="4 4" />
                    ))}
                    {solid.map((d, i) => (
                      <path key={i} d={d} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                    ))}
                  </g>
                )
              })}
          {hover != null && (
            <g pointerEvents="none">
              <line x1={x(hover)} x2={x(hover)} y1={m.t} y2={m.t + ih} stroke="var(--border-strong)" />
              {series.map((s, si) => {
                const v = stackedVals ? stackedVals[si][hover][1] : s.values[hover]
                return v == null ? null : <circle key={s.key} cx={x(hover)} cy={y(v)} r={4.5} fill={s.color} stroke="#fff" strokeWidth={2} />
              })}
            </g>
          )}
          <rect x={m.l} y={m.t} width={iw} height={ih} fill="transparent" onMouseMove={onMove} onMouseLeave={() => setHover(null)} />
        </svg>
      )}
      {hover != null && (
        <div className="tooltip" style={{ left: tipLeft, top: 18 }}>
          <div className="t-head">{tooltipTitle ? tooltipTitle(hover) : labels[hover]}</div>
          {tooltipBody
            ? tooltipBody(hover)
            : [...series].reverse().map((s) => (
                <div className="t-row" key={s.key}>
                  <span className="sw" style={{ background: s.color }} />
                  {s.name}
                  <b>{s.values[hover] == null ? '—' : fmt(s.values[hover]!)}</b>
                </div>
              ))}
        </div>
      )}
    </div>
  )
}

export interface Point {
  label: string
  x: number
  y: number
  color: string
}

export function ScatterChart({ points, xLabel, yLabel, xFormat, yFormat, height = 380 }: { points: Point[]; xLabel: string; yLabel: string; xFormat: (n: number) => string; yFormat: (n: number) => string; height?: number }) {
  const [ref, width] = useSize<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const m = { l: 64, r: 24, t: 16, b: 40 }
  const w = Math.max(200, width)
  const iw = w - m.l - m.r
  const ih = height - m.t - m.b
  const xs = points.map((p) => p.x)
  const ys = points.map((p) => p.y)
  const xMax = Math.max(...xs) * 1.12
  const xTicks = niceTicks(xMax, 4).filter((t) => t > 0)
  const yLo = Math.min(...ys)
  const yHi = Math.max(...ys)
  const pad = (yHi - yLo) * 0.35 || 0.02
  const y0 = yLo - pad
  const y1 = yHi + pad
  const yTicks = Array.from({ length: 6 }, (_, i) => y0 + ((y1 - y0) * i) / 5)
  const X = (v: number) => m.l + (v / (xTicks[xTicks.length - 1] * 1.05)) * iw
  const Y = (v: number) => m.t + ih - ((v - y0) / (y1 - y0)) * ih
  return (
    <div className="chart" ref={ref} style={{ height }}>
      {width > 0 && (
        <svg width={w} height={height} role="img" aria-label={`${yLabel} versus ${xLabel}`}>
          <rect x={m.l} y={m.t} width={iw} height={ih} fill="none" stroke="var(--border)" />
          <g className="grid">
            {yTicks.map((t, i) => (
              <line key={i} x1={m.l} x2={m.l + iw} y1={Y(t)} y2={Y(t)} />
            ))}
            {xTicks.map((t) => (
              <line key={t} x1={X(t)} x2={X(t)} y1={m.t} y2={m.t + ih} />
            ))}
          </g>
          <g className="axis">
            {yTicks.map((t, i) => (
              <text key={i} x={m.l - 10} y={Y(t) + 4} textAnchor="end">
                {yFormat(t)}
              </text>
            ))}
            {xTicks.map((t) => (
              <text key={t} x={X(t)} y={height - 14} textAnchor="middle">
                {xFormat(t)}
              </text>
            ))}
          </g>
          {hover != null && (
            <g pointerEvents="none" stroke="var(--border-strong)">
              <line x1={X(points[hover].x)} x2={X(points[hover].x)} y1={m.t} y2={m.t + ih} />
              <line x1={m.l} x2={m.l + iw} y1={Y(points[hover].y)} y2={Y(points[hover].y)} />
            </g>
          )}
          {points.map((p, i) => (
            <g key={p.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} style={{ cursor: 'default' }}>
              <circle cx={X(p.x)} cy={Y(p.y)} r={16} fill="transparent" />
              <circle cx={X(p.x)} cy={Y(p.y)} r={6} fill={p.color} stroke="#fff" strokeWidth={2} />
              <text x={X(p.x)} y={Y(p.y) - 14} textAnchor="middle" fontSize="0.78rem" fill="var(--ink)">
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      )}
      {hover != null && (
        <div className="tooltip" style={{ left: Math.min(X(points[hover].x) + 16, w - 220), top: Y(points[hover].y) + 14 }}>
          <div className="t-row" style={{ fontWeight: 600 }}>
            <span className="sw" style={{ background: points[hover].color, borderRadius: '50%' }} />
            {points[hover].label}
          </div>
          <div className="t-row">
            {xLabel}: <b>{xFormat(points[hover].x)}</b>
          </div>
          <div className="t-row">
            {yLabel}: <b>{yFormat(points[hover].y)}</b>
          </div>
        </div>
      )}
    </div>
  )
}
