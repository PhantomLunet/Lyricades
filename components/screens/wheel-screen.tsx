"use client"

import { useMemo, useRef, useState } from "react"
import { RefreshCw, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScreenShell } from "@/components/screen-shell"
import {
  SpinningWheel,
  rotationForIndex,
  type WheelItem,
} from "@/components/spinning-wheel"
import { useGame } from "@/lib/game-store"

type Stage = "idle" | "player" | "song" | "done"

export function WheelScreen() {
  const { state, dispatch, availableSongs } = useGame()

  const playerItems: WheelItem[] = useMemo(
    () => state.players.map((p) => ({ id: p.id, label: p.name })),
    [state.players],
  )
  const songItems: WheelItem[] = useMemo(
    () => availableSongs.map((s) => ({ id: s.id, label: s.title })),
    [availableSongs],
  )

  const [stage, setStage] = useState<Stage>("idle")
  const [pRot, setPRot] = useState(0)
  const [sRot, setSRot] = useState(0)
  const [pSpin, setPSpin] = useState(false)
  const [sSpin, setSSpin] = useState(false)

  const picked = useRef<{ performerId: string; songId: string } | null>(null)
  const songIndex = useRef(0)
  const respinning = useRef(false)

  const performer = state.players.find((p) => p.id === picked.current?.performerId)
  const song = availableSongs.find((s) => s.id === picked.current?.songId)

  // Pick a performer fairly: bias toward players who have performed least so
  // the wheel doesn't keep landing on the same person, and avoid an immediate
  // repeat when there's more than one player.
  function pickPerformerIndex(excludeId?: string): number {
    const counts = state.performerCounts
    let candidates = playerItems.map((it, i) => ({ it, i }))
    const avoidId = excludeId ?? state.lastResult?.performerId ?? undefined
    if (avoidId && candidates.length > 1) {
      const filtered = candidates.filter((c) => c.it.id !== avoidId)
      if (filtered.length) candidates = filtered
    }
    const min = Math.min(...candidates.map((c) => counts[c.it.id] ?? 0))
    const leastUsed = candidates.filter((c) => (counts[c.it.id] ?? 0) === min)
    const pool = leastUsed.length ? leastUsed : candidates
    return pool[Math.floor(Math.random() * pool.length)].i
  }

  function spin() {
    const pIndex = pickPerformerIndex()
    const sIndex = Math.floor(Math.random() * songItems.length)
    songIndex.current = sIndex
    picked.current = {
      performerId: playerItems[pIndex].id,
      songId: songItems[sIndex].id,
    }
    setPRot((prev) => rotationForIndex(pIndex, playerItems.length, prev))
    setStage("player")
    setPSpin(true)
  }

  function respinPerformer() {
    if (!picked.current) return
    respinning.current = true
    const pIndex = pickPerformerIndex(picked.current.performerId)
    picked.current = {
      ...picked.current,
      performerId: playerItems[pIndex].id,
    }
    setPRot((prev) => rotationForIndex(pIndex, playerItems.length, prev))
    setStage("player")
    setPSpin(true)
  }

  function onPlayerDone() {
    setPSpin(false)
    // A performer-only respin skips re-rolling the song.
    if (respinning.current) {
      respinning.current = false
      setStage("done")
      return
    }
    setStage("song")
    // Set the song rotation only now so the value change triggers the transition.
    setSRot((prev) => rotationForIndex(songIndex.current, songItems.length, prev))
    setSSpin(true)
  }

  function onSongDone() {
    setSSpin(false)
    setStage("done")
  }

  function reveal() {
    if (picked.current) {
      dispatch({
        type: "SPIN_RESULT",
        performerId: picked.current.performerId,
        songId: picked.current.songId,
      })
    }
  }

  return (
    <ScreenShell className="gap-5">
      <header className="flex items-center justify-between">
        <div>
          <p className="font-heading text-xs font-bold uppercase tracking-widest text-secondary">
            Round {state.round} of {state.totalRounds}
          </p>
          <h1 className="font-heading text-2xl font-bold">Spin the Wheels</h1>
        </div>
        <span className="rounded-full bg-card px-3 py-1.5 text-sm font-semibold text-muted-foreground">
          {state.players.length} players
        </span>
      </header>

      <div className="flex flex-1 flex-col justify-center gap-8">
        <div className="space-y-2">
          <p className="text-center font-heading text-sm font-bold uppercase tracking-widest text-primary">
            Performer
          </p>
          <SpinningWheel
            items={playerItems}
            rotation={pRot}
            spinning={pSpin}
            onSpinEnd={onPlayerDone}
            className="max-w-[240px]"
          />
        </div>

        <div className="space-y-2">
          <p className="text-center font-heading text-sm font-bold uppercase tracking-widest text-secondary">
            Mystery Song
          </p>
          <SpinningWheel
            items={songItems}
            rotation={sRot}
            spinning={sSpin}
            onSpinEnd={onSongDone}
            masked
            className="max-w-[240px]"
          />
        </div>
      </div>

      <div className="min-h-[4rem]">
        {stage === "idle" && (
          <Button
            size="lg"
            onClick={spin}
            className="h-14 w-full rounded-full text-lg font-bold shadow-lg shadow-primary/30"
          >
            <Sparkles className="size-5" />
            Spin!
          </Button>
        )}
        {(stage === "player" || stage === "song") && (
          <p className="animate-pulse text-center font-heading text-lg font-semibold text-muted-foreground">
            Spinning…
          </p>
        )}
        {stage === "done" && performer && song && (
          <div className="animate-pop-in space-y-3 text-center">
            <p className="text-pretty">
              <span className="font-heading text-xl font-bold text-primary">
                {performer.name}
              </span>{" "}
              <span className="text-muted-foreground">is up next!</span>
            </p>
            <Button
              size="lg"
              onClick={reveal}
              className="h-14 w-full rounded-full text-lg font-bold shadow-lg shadow-primary/30"
            >
              Reveal song to {performer.name}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={respinPerformer}
              className="h-12 w-full rounded-full text-base font-semibold"
            >
              <RefreshCw className="size-4" />
              Respin performer
            </Button>
          </div>
        )}
      </div>
    </ScreenShell>
  )
}
