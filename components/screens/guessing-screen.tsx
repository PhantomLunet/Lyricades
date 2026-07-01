"use client"

import { useEffect, useRef, useState } from "react"
import { Pause, Play, UserX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScreenShell } from "@/components/screen-shell"
import { useGame } from "@/lib/game-store"
import { cn } from "@/lib/utils"

export function GuessingScreen() {
  const { state, dispatch } = useGame()
  const [remaining, setRemaining] = useState(state.timerSeconds)
  const [paused, setPaused] = useState(false)
  const startRef = useRef(Date.now())
  const elapsedBefore = useRef(0)

  const performer = state.players.find((p) => p.id === state.currentPerformerId)
  const guessers = state.players.filter((p) => p.id !== state.currentPerformerId)

  useEffect(() => {
    if (paused) return
    startRef.current = Date.now()
    const id = setInterval(() => {
      const elapsed = elapsedBefore.current + (Date.now() - startRef.current) / 1000
      const left = Math.max(0, state.timerSeconds - elapsed)
      setRemaining(left)
      if (left <= 0) clearInterval(id)
    }, 100)
    return () => {
      elapsedBefore.current += (Date.now() - startRef.current) / 1000
      clearInterval(id)
    }
  }, [paused, state.timerSeconds])

  const timeUp = remaining <= 0
  const pct = Math.max(0, remaining / state.timerSeconds)
  const secs = Math.ceil(remaining)
  const mm = Math.floor(secs / 60)
  const ss = secs % 60

  const R = 52
  const CIRC = 2 * Math.PI * R
  const danger = remaining <= 10 && !timeUp

  return (
    <ScreenShell className="gap-5">
      <header className="text-center">
        <p className="font-heading text-xs font-bold uppercase tracking-widest text-secondary">
          Round {state.round} of {state.totalRounds}
        </p>
        <h1 className="font-heading text-2xl font-bold">
          {performer?.name} is performing
        </h1>
      </header>

      {/* Timer */}
      <div className="relative mx-auto grid size-52 place-items-center">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90">
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--muted)" strokeWidth="10" />
          <circle
            cx="60"
            cy="60"
            r={R}
            fill="none"
            stroke={danger ? "var(--destructive)" : timeUp ? "var(--muted-foreground)" : "var(--primary)"}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC * (1 - pct)}
            style={{ transition: "stroke-dashoffset 0.1s linear" }}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span
            className={cn(
              "font-heading text-5xl font-bold tabular-nums",
              danger && "animate-pulse text-destructive",
              timeUp && "text-muted-foreground",
            )}
          >
            {timeUp ? "0:00" : `${mm}:${ss.toString().padStart(2, "0")}`}
          </span>
          <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {timeUp ? "Time's up!" : "remaining"}
          </span>
        </div>
      </div>

      <div className="flex justify-center">
        <Button
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={() => setPaused((p) => !p)}
          disabled={timeUp}
        >
          {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          {paused ? "Resume" : "Pause"}
        </Button>
      </div>

      {/* Who guessed */}
      <div className="mt-auto space-y-3">
        <p className="text-center text-sm font-semibold text-muted-foreground">
          {timeUp ? "Did anyone shout it in time?" : "Who guessed the song first?"}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {guessers.map((g) => (
            <Button
              key={g.id}
              variant="secondary"
              size="lg"
              onClick={() => dispatch({ type: "RESOLVE_ROUND", guesserId: g.id })}
              className="h-14 rounded-2xl font-heading text-base font-bold"
            >
              {g.name}
            </Button>
          ))}
        </div>
        <Button
          variant="outline"
          size="lg"
          onClick={() => dispatch({ type: "RESOLVE_ROUND", guesserId: null })}
          className="w-full rounded-full"
        >
          <UserX className="size-4" />
          Nobody guessed it
        </Button>
      </div>
    </ScreenShell>
  )
}
