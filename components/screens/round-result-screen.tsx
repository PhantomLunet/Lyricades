"use client"

import { CirclePlay, PartyPopper, Plus, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScreenShell } from "@/components/screen-shell"
import { useGame } from "@/lib/game-store"

export function RoundResultScreen() {
  const { state, dispatch } = useGame()
  const result = state.lastResult
  if (!result) return null

  const song = state.songs.find((s) => s.id === result.songId)
  const performer = state.players.find((p) => p.id === result.performerId)
  const guesser = result.guesserId
    ? state.players.find((p) => p.id === result.guesserId)
    : null

  return (
    <ScreenShell className="items-center justify-center gap-6 text-center">
      <div className="animate-pop-in flex flex-col items-center gap-4">
        {guesser ? (
          <div className="flex size-20 items-center justify-center rounded-full bg-accent/20 text-accent">
            <PartyPopper className="size-10" />
          </div>
        ) : (
          <div className="flex size-20 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <XCircle className="size-10" />
          </div>
        )}
        <h1 className="font-heading text-3xl font-bold text-balance">
          {guesser ? "Nailed it!" : "Nobody got it!"}
        </h1>
      </div>

      <div className="w-full rounded-3xl border border-border bg-card p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          The song was
        </p>
        <p className="mt-1 text-balance font-heading text-2xl font-bold">
          {song?.title}
        </p>
        <p className="text-muted-foreground">{song?.artist}</p>
        {song?.youtubeUrl && (
          <a
            href={song.youtubeUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline"
          >
            <CirclePlay className="size-4" />
            Play it
          </a>
        )}
      </div>

      <div className="w-full space-y-2">
        {guesser ? (
          <>
            <ScoreRow name={guesser.name} note="guessed first" />
            <ScoreRow name={performer?.name ?? ""} note="great performance" />
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            No points this round — better luck next time!
          </p>
        )}
      </div>

      <Button
        size="lg"
        onClick={() => dispatch({ type: "GO", phase: "leaderboard" })}
        className="h-14 w-full rounded-full text-lg font-bold shadow-lg shadow-primary/30"
      >
        View Leaderboard
      </Button>
    </ScreenShell>
  )
}

function ScoreRow({ name, note }: { name: string; note: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3">
      <div className="text-left">
        <p className="font-heading font-bold">{name}</p>
        <p className="text-xs text-muted-foreground">{note}</p>
      </div>
      <span className="flex items-center gap-1 font-heading text-lg font-bold text-primary">
        <Plus className="size-4" />1
      </span>
    </div>
  )
}
