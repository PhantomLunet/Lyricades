"use client"

import { useState } from "react"
import { Ban, CirclePlay, Eye, Hand, Lightbulb, SkipForward } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScreenShell } from "@/components/screen-shell"
import { useGame } from "@/lib/game-store"

const FORBIDDEN = ["No speaking", "No singing or humming", "No mouthing words", "No spelling", "No props"]

export function PerformerScreen() {
  const { state, dispatch, availableSongs } = useGame()
  const [revealed, setRevealed] = useState(false)

  const performer = state.players.find((p) => p.id === state.currentPerformerId)
  const song = state.songs.find((s) => s.id === state.currentSongId)

  if (!performer || !song) return null

  function skip() {
    const others = availableSongs.filter((s) => s.id !== state.currentSongId)
    const pool = others.length ? others : state.songs.filter((s) => s.id !== state.currentSongId)
    if (!pool.length) return
    const next = pool[Math.floor(Math.random() * pool.length)]
    dispatch({ type: "SKIP_SONG", songId: next.id })
    setRevealed(false)
  }

  if (!revealed) {
    return (
      <ScreenShell className="items-center justify-center gap-8 text-center">
        <div className="flex size-24 items-center justify-center rounded-full bg-primary/15 text-primary animate-float-slow">
          <Eye className="size-12" />
        </div>
        <div className="space-y-2">
          <p className="text-muted-foreground">Pass the phone to</p>
          <h1 className="font-heading text-5xl font-bold text-primary text-balance">
            {performer.name}
          </h1>
          <p className="mx-auto max-w-xs text-pretty text-muted-foreground leading-relaxed">
            Everyone else, look away! Only {performer.name} should see the next
            screen.
          </p>
        </div>
        <Button
          size="lg"
          onClick={() => setRevealed(true)}
          className="h-14 w-full rounded-full text-lg font-bold shadow-lg shadow-primary/30"
        >
          {`I'm ${performer.name} — show me`}
        </Button>
      </ScreenShell>
    )
  }

  return (
    <ScreenShell className="gap-5">
      <header className="text-center">
        <p className="font-heading text-xs font-bold uppercase tracking-widest text-secondary">
          Your secret song
        </p>
      </header>

      <div className="animate-pop-in rounded-3xl border border-primary/40 bg-gradient-to-b from-primary/15 to-card p-6 text-center shadow-lg">
        <h1 className="text-balance font-heading text-4xl font-bold leading-tight">
          {song.title}
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">{song.artist}</p>
        <span className="mt-3 inline-block rounded-full bg-background/60 px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent">
          {song.difficulty}
        </span>

        {song.hint && (
          <div className="mt-4 flex items-start gap-2 rounded-2xl bg-background/50 p-3 text-left text-sm">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-accent" />
            <p className="text-pretty leading-relaxed text-muted-foreground">
              {song.hint}
            </p>
          </div>
        )}

        {song.youtubeUrl && (
          <a
            href={song.youtubeUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline"
          >
            <CirclePlay className="size-4" />
            Listen to verify
          </a>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card p-4">
        <p className="flex items-center gap-2 font-heading font-bold">
          <Hand className="size-4 text-primary" />
          Act with gestures only
        </p>
        <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
          {FORBIDDEN.map((r) => (
            <li key={r} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Ban className="size-3 shrink-0 text-destructive" />
              {r}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <Button
          size="lg"
          onClick={() => dispatch({ type: "GO", phase: "guessing" })}
          className="h-14 rounded-full text-lg font-bold shadow-lg shadow-primary/30"
        >
          Start Performing
        </Button>
        <Button
          variant="outline"
          size="lg"
          disabled={performer.skipUsed}
          onClick={skip}
          className="rounded-full"
        >
          <SkipForward className="size-4" />
          {performer.skipUsed ? "Skip already used" : "Skip this song (1 per game)"}
        </Button>
      </div>
    </ScreenShell>
  )
}
