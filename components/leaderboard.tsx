"use client"

import { Crown, Music2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Player } from "@/lib/types"

const RANK_STYLES = [
  "bg-accent text-accent-foreground",
  "bg-secondary text-secondary-foreground",
  "bg-chart-5 text-background",
]

export function Leaderboard({
  players,
  highlightId,
  compact = false,
}: {
  players: Player[]
  highlightId?: string | null
  compact?: boolean
}) {
  const sorted = [...players].sort((a, b) => b.score - a.score)

  return (
    <ul className="flex flex-col gap-2">
      {sorted.map((p, i) => (
        <li
          key={p.id}
          className={cn(
            "flex items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2.5 transition-colors",
            highlightId === p.id && "border-primary bg-primary/15",
          )}
        >
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full font-heading text-sm font-bold",
              i < 3 ? RANK_STYLES[i] : "bg-muted text-muted-foreground",
            )}
          >
            {i === 0 ? <Crown className="size-4" /> : i + 1}
          </span>
          <span className="flex-1 truncate font-heading font-semibold">
            {p.name}
          </span>
          <span className="flex items-center gap-1.5 font-heading text-lg font-bold tabular-nums">
            {p.score}
            {!compact && <Music2 className="size-4 text-muted-foreground" />}
          </span>
        </li>
      ))}
    </ul>
  )
}
