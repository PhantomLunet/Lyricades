"use client"

import { useState } from "react"
import {
  ArrowLeft,
  Check,
  Minus,
  Music2,
  Pencil,
  Plus,
  Timer,
  Trash2,
  Users,
  X,
  CirclePlay,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScreenShell } from "@/components/screen-shell"
import { useGame } from "@/lib/game-store"
import { cn } from "@/lib/utils"
import type { Difficulty } from "@/lib/types"

const inputCls =
  "w-full rounded-xl border border-input bg-background/60 px-4 py-2.5 text-sm outline-none placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
]

function SectionTitle({ icon: Icon, children }: { icon: typeof Users; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 font-heading text-lg font-bold">
      <Icon className="size-5 text-primary" />
      {children}
    </h2>
  )
}

export function SetupScreen() {
  const { state, dispatch, availableSongs } = useGame()
  const [playerName, setPlayerName] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")

  // custom song form
  const [showSongForm, setShowSongForm] = useState(false)
  const [songTitle, setSongTitle] = useState("")
  const [songArtist, setSongArtist] = useState("")
  const [songUrl, setSongUrl] = useState("")
  const [songDiff, setSongDiff] = useState<Difficulty>("medium")

  const canStart = state.players.length >= 2 && availableSongs.length >= 1

  function addPlayer() {
    const name = playerName.trim()
    if (!name) return
    dispatch({ type: "ADD_PLAYER", name })
    setPlayerName("")
  }

  function saveEdit(id: string) {
    if (editName.trim()) dispatch({ type: "RENAME_PLAYER", id, name: editName.trim() })
    setEditingId(null)
  }

  function toggleDifficulty(d: Difficulty) {
    const next = state.difficulties.includes(d)
      ? state.difficulties.filter((x) => x !== d)
      : [...state.difficulties, d]
    dispatch({ type: "SET_DIFFICULTIES", difficulties: next })
  }

  function addSong() {
    if (!songTitle.trim()) return
    dispatch({
      type: "ADD_SONG",
      song: {
        title: songTitle.trim(),
        artist: songArtist.trim() || "Unknown",
        difficulty: songDiff,
        youtubeUrl: songUrl.trim() || undefined,
      },
    })
    setSongTitle("")
    setSongArtist("")
    setSongUrl("")
    setSongDiff("medium")
    setShowSongForm(false)
  }

  return (
    <ScreenShell className="gap-6 pb-28">
      <header className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => dispatch({ type: "GO", phase: "home" })}
          aria-label="Back to home"
        >
          <ArrowLeft className="size-5" />
        </Button>
        <h1 className="font-heading text-2xl font-bold">Game Setup</h1>
      </header>

      {/* Players */}
      <section className="space-y-3">
        <SectionTitle icon={Users}>
          Players{" "}
          <span className="text-sm font-normal text-muted-foreground">
            ({state.players.length})
          </span>
        </SectionTitle>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            addPlayer()
          }}
          className="flex gap-2"
        >
          <input
            className={inputCls}
            placeholder="Enter a player name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            maxLength={16}
          />
          <Button type="submit" size="icon-lg" aria-label="Add player" className="shrink-0 rounded-xl">
            <Plus className="size-5" />
          </Button>
        </form>

        <ul className="flex flex-col gap-2">
          {state.players.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2"
            >
              {editingId === p.id ? (
                <>
                  <input
                    className={cn(inputCls, "py-1.5")}
                    value={editName}
                    autoFocus
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.nativeEvent.isComposing) saveEdit(p.id)
                    }}
                    maxLength={16}
                  />
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={() => saveEdit(p.id)}
                    aria-label="Save name"
                  >
                    <Check className="size-4" />
                  </Button>
                </>
              ) : (
                <>
                  <span className="flex-1 truncate font-heading font-semibold">
                    {p.name}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit ${p.name}`}
                    onClick={() => {
                      setEditingId(p.id)
                      setEditName(p.name)
                    }}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${p.name}`}
                    onClick={() => dispatch({ type: "REMOVE_PLAYER", id: p.id })}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </>
              )}
            </li>
          ))}
          {state.players.length === 0 && (
            <li className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
              Add at least 2 players to start.
            </li>
          )}
        </ul>
      </section>

      {/* Settings */}
      <section className="space-y-4">
        <SectionTitle icon={Timer}>Round Settings</SectionTitle>

        <div className="rounded-2xl border border-border bg-card p-4 space-y-4">
          <Stepper
            label="Timer per round"
            value={state.timerSeconds}
            suffix="sec"
            min={30}
            max={180}
            step={15}
            onChange={(v) => dispatch({ type: "SET_TIMER", seconds: v })}
          />
          <div className="h-px bg-border" />
          <Stepper
            label="Total rounds"
            value={state.totalRounds}
            min={2}
            max={30}
            step={1}
            onChange={(v) => dispatch({ type: "SET_ROUNDS", rounds: v })}
          />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            Song difficulty <span className="opacity-70">(tap to include)</span>
          </p>
          <div className="flex gap-2">
            {DIFFICULTIES.map((d) => {
              const active = state.difficulties.includes(d.value)
              return (
                <button
                  key={d.value}
                  onClick={() => toggleDifficulty(d.value)}
                  aria-pressed={active}
                  className={cn(
                    "flex-1 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground",
                  )}
                >
                  {d.label}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Songs */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <SectionTitle icon={Music2}>
            Songs{" "}
            <span className="text-sm font-normal text-muted-foreground">
              ({availableSongs.length} in play)
            </span>
          </SectionTitle>
          <Button
            variant="secondary"
            size="sm"
            className="rounded-full"
            onClick={() => setShowSongForm((v) => !v)}
          >
            {showSongForm ? <X className="size-4" /> : <Plus className="size-4" />}
            {showSongForm ? "Close" : "Add"}
          </Button>
        </div>

        {showSongForm && (
          <div className="space-y-2 rounded-2xl border border-border bg-card p-4 animate-pop-in">
            <input
              className={inputCls}
              placeholder="Song title"
              value={songTitle}
              onChange={(e) => setSongTitle(e.target.value)}
            />
            <input
              className={inputCls}
              placeholder="Artist (optional)"
              value={songArtist}
              onChange={(e) => setSongArtist(e.target.value)}
            />
            <div className="relative">
              <CirclePlay className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                className={cn(inputCls, "pl-9")}
                placeholder="YouTube link (optional)"
                value={songUrl}
                onChange={(e) => setSongUrl(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.value}
                  onClick={() => setSongDiff(d.value)}
                  className={cn(
                    "flex-1 rounded-xl border px-2 py-2 text-xs font-semibold transition-colors",
                    songDiff === d.value
                      ? "border-secondary bg-secondary text-secondary-foreground"
                      : "border-border text-muted-foreground",
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <Button onClick={addSong} className="w-full rounded-xl">
              Add Song
            </Button>
          </div>
        )}

        <ul className="flex max-h-64 flex-col gap-2 overflow-y-auto pr-1">
          {state.songs.map((s) => {
            const inPlay = state.difficulties.includes(s.difficulty)
            return (
              <li
                key={s.id}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2",
                  !inPlay && "opacity-40",
                )}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading font-semibold leading-tight">
                    {s.title}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {s.artist}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                    s.difficulty === "easy" && "bg-chart-4/20 text-chart-4",
                    s.difficulty === "medium" && "bg-accent/20 text-accent",
                    s.difficulty === "hard" && "bg-primary/20 text-primary",
                  )}
                >
                  {s.difficulty}
                </span>
                {s.youtubeUrl && (
                  <a
                    href={s.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${s.title} on YouTube`}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <CirclePlay className="size-4" />
                  </a>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${s.title}`}
                  onClick={() => dispatch({ type: "REMOVE_SONG", id: s.id })}
                >
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Sticky start bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex justify-center border-t border-border bg-background/90 px-5 py-4 backdrop-blur">
        <div className="flex w-full max-w-md flex-col gap-1">
          {!canStart && (
            <p className="text-center text-xs text-muted-foreground">
              Need at least 2 players and 1 song in play.
            </p>
          )}
          <Button
            size="lg"
            disabled={!canStart}
            onClick={() => dispatch({ type: "START_GAME" })}
            className="h-13 rounded-full text-lg font-bold shadow-lg shadow-primary/30"
          >
            Start Game
          </Button>
        </div>
      </div>
    </ScreenShell>
  )
}

function Stepper({
  label,
  value,
  onChange,
  min,
  max,
  step,
  suffix,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  step: number
  suffix?: string
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="rounded-full"
          aria-label={`Decrease ${label}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
        >
          <Minus className="size-4" />
        </Button>
        <span className="w-16 text-center font-heading text-lg font-bold tabular-nums">
          {value}
          {suffix ? ` ${suffix}` : ""}
        </span>
        <Button
          variant="outline"
          size="icon"
          className="rounded-full"
          aria-label={`Increase ${label}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + step))}
        >
          <Plus className="size-4" />
        </Button>
      </div>
    </div>
  )
}
