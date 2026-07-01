"use client"

import { useMemo } from "react"

const COLORS = [
  "var(--primary)",
  "var(--secondary)",
  "var(--accent)",
  "var(--chart-4)",
  "var(--chart-5)",
]

export function Confetti({ pieces = 80 }: { pieces?: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 3,
        duration: 2.6 + Math.random() * 2.4,
        size: 6 + Math.random() * 8,
        color: COLORS[i % COLORS.length],
        round: Math.random() > 0.5,
      })),
    [pieces],
  )

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {bits.map((b) => (
        <span
          key={b.id}
          className="absolute top-0 block"
          style={{
            left: `${b.left}%`,
            width: b.size,
            height: b.size,
            backgroundColor: b.color,
            borderRadius: b.round ? "9999px" : "2px",
            animation: `confetti-fall ${b.duration}s linear ${b.delay}s infinite`,
          }}
        />
      ))}
    </div>
  )
}
