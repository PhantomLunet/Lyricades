"use client"

import { Crown, Home, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScreenShell } from "@/components/screen-shell"
import { Confetti } from "@/components/confetti"
import { Leaderboard } from "@/components/leaderboard"
import { useGame } from "@/lib/game-store"

export function WinnerScreen() {
  const { state, dispatch } = useGame()
  const sorted = [...state.players].sort((a, b) => b.score - a.score)
  const top = sorted[0]
  const winners = sorted.filter((p) => p.score === top?.score && top?.score > 0)
  const isTie = winners.length > 1
  const hasWinner = top && top.score > 0

  return (
    <ScreenShell className="gap-6">
      {hasWinner && <Confetti />}

      <div className="animate-pop-in flex flex-col items-center gap-3 pt-4 text-center">
        <div className="flex size-24 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-lg shadow-accent/30 animate-float-slow">
          <Crown className="size-12" />
        </div>
        <p className="font-heading text-sm font-bold uppercase tracking-[0.3em] text-secondary">
          {hasWinner ? (isTie ? "It's a tie!" : "Champion") : "Game Over"}
        </p>
        <h1 className="text-balance font-heading text-5xl font-bold leading-none text-primary">
          {hasWinner ? winners.map((w) => w.name).join(" & ") : "No winner"}
        </h1>
        {hasWinner && (
          <p className="text-lg text-muted-foreground">
            with {top.score} {top.score === 1 ? "point" : "points"}
          </p>
        )}
      </div>

      <div className="flex-1">
        <p className="mb-2 text-center text-sm font-semibold text-muted-foreground">
          Final Standings
        </p>
        <Leaderboard players={state.players} highlightId={winners[0]?.id} />
      </div>

      <div className="flex flex-col gap-2">
        <Button
          size="lg"
          onClick={() => dispatch({ type: "START_GAME" })}
          className="h-14 rounded-full text-lg font-bold shadow-lg shadow-primary/30"
        >
          <RotateCcw className="size-5" />
          Play Again
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={() => dispatch({ type: "RESET" })}
          className="rounded-full"
        >
          <Home className="size-4" />
          Back to Home
        </Button>
      </div>
    </ScreenShell>
  )
}
