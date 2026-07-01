"use client"

import { cn } from "@/lib/utils"

const SEGMENT_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

export interface WheelItem {
  id: string
  label: string
}

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const a = ((angleDeg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
}

function segmentPath(cx: number, cy: number, r: number, start: number, end: number) {
  const s = polar(cx, cy, r, end)
  const e = polar(cx, cy, r, start)
  const largeArc = end - start <= 180 ? 0 : 1
  return `M ${cx} ${cy} L ${s.x} ${s.y} A ${r} ${r} 0 ${largeArc} 0 ${e.x} ${e.y} Z`
}

export function SpinningWheel({
  items,
  rotation,
  spinning,
  onSpinEnd,
  className,
  masked = false,
}: {
  items: WheelItem[]
  rotation: number
  spinning: boolean
  onSpinEnd?: () => void
  className?: string
  masked?: boolean
}) {
  const size = 300
  const cx = size / 2
  const cy = size / 2
  const r = size / 2 - 4
  const n = Math.max(items.length, 1)
  const seg = 360 / n

  return (
    <div className={cn("relative mx-auto aspect-square w-full max-w-[300px]", className)}>
      {/* Pointer */}
      <div className="absolute -top-1 left-1/2 z-20 -translate-x-1/2">
        <div className="h-0 w-0 border-x-[14px] border-t-[24px] border-x-transparent border-t-accent drop-shadow-md" />
      </div>

      {/* Hub */}
      <div className="absolute left-1/2 top-1/2 z-10 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-background bg-foreground/90 shadow-lg" />

      <div className="h-full w-full rounded-full border-4 border-foreground/15 p-1 shadow-[0_0_40px_-8px_var(--primary)]">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="h-full w-full rounded-full"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning
              ? "transform 4.2s cubic-bezier(0.16, 1, 0.3, 1)"
              : "none",
          }}
          onTransitionEnd={() => {
            if (spinning) onSpinEnd?.()
          }}
        >
          {items.map((item, i) => {
            const start = i * seg
            const end = start + seg
            const mid = start + seg / 2
            const color = SEGMENT_COLORS[i % SEGMENT_COLORS.length]
            const labelPos = polar(cx, cy, r * 0.62, mid)
            const label = masked
              ? "♪"
              : item.label.length > 14
                ? item.label.slice(0, 13) + "…"
                : item.label
            return (
              <g key={item.id}>
                <path
                  d={segmentPath(cx, cy, r, start, end)}
                  fill={color}
                  stroke="var(--background)"
                  strokeWidth={2}
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  fill="var(--background)"
                  fontSize={masked ? 18 : n > 8 ? 12 : 15}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${mid} ${labelPos.x} ${labelPos.y})`}
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  {label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

// Compute a rotation (degrees) that lands the given index under the top pointer.
export function rotationForIndex(
  index: number,
  count: number,
  previousRotation: number,
) {
  const seg = 360 / Math.max(count, 1)
  const center = index * seg + seg / 2
  const spins = 5 * 360
  // current normalized offset, then add spins and align center to 0 (top)
  const base = previousRotation - (previousRotation % 360)
  return base + spins + (360 - center)
}
