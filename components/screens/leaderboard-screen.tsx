"use client"

import { Flag, Trophy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScreenShell } from "@/components/screen-shell"
import { Leaderboard } from "@/components/leaderboard"
import { useGame } from "@/lib/game-store"

export function LeaderboardScreen() {
  const { state, dispatch } = useGame()
  const isLastRound = state.round >= state.totalRounds

  return (
    <ScreenShell className="gap-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-accent/20 text-accent">
          <Trophy className="size-7" />
        </div>
        <h1 className="font-heading text-3xl font-bold">Leaderboard</h1>
        <p className="text-sm text-muted-foreground">
          After round {state.round} of {state.totalRounds}
        </p>
      </header>

      <div className="flex-1">
        <Leaderboard
          players={state.players}
          highlightId={state.lastResult?.guesserId}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Button
          size="lg"
          onClick={() => dispatch({ type: "NEXT" })}
          className="h-14 rounded-full text-lg font-bold shadow-lg shadow-primary/30"
        >
          {isLastRound ? "See Final Results" : "Next Round"}
        </Button>
        {!isLastRound && (
          <Button
            variant="outline"
            size="lg"
            onClick={() => dispatch({ type: "GO", phase: "winner" })}
            className="rounded-full"
          >
            <Flag className="size-4" />
            End Game Early
          </Button>
        )}
      </div>
    </ScreenShell>
  )
}
