"use client"

import Image from "next/image"
import { Brain, Hand, Music4, Timer, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScreenShell } from "@/components/screen-shell"
import { useGame } from "@/lib/game-store"

const RULES = [
  { icon: Music4, text: "Spin for a player and a secret song" },
  { icon: Hand, text: "Act out the lyrics! Gestures only, no sounds" },
  { icon: Timer, text: "Everyone races to guess before time runs out" },
  { icon: User, text: "May the best man win!" },
]

export function HomeScreen() {
  const { dispatch } = useGame()

  return (
    <ScreenShell className="justify-center gap-8 text-center">
      <div className="flex flex-col items-center gap-6 animate-pop-in">
        <div className="relative h-56 w-56 animate-float-slow">
          <Image
            src="/lyricades-dancer.png"
            alt="3D figure dancing toward a musical note, acting out song lyrics"
            fill
            priority
            className="object-contain drop-shadow-2xl"
          />
        </div>

        <div className="space-y-2">
          <p className="font-heading text-sm font-semibold uppercase tracking-[0.3em] text-secondary">
            Party Game
          </p>
          <h1 className="font-heading text-6xl font-bold leading-none tracking-tight text-balance">
            Lyric<span className="text-primary">ades</span>
          </h1>
          <p className="mx-auto max-w-xs text-pretty text-muted-foreground leading-relaxed">
            Charades meets music trivia. Act out the lyrics, guess the song, and
            climb the leaderboard.
          </p>
        </div>
      </div>

      <ul className="flex flex-col gap-3 text-left">
        {RULES.map(({ icon: Icon, text }) => (
          <li
            key={text}
            className="flex items-center gap-3 rounded-2xl border border-border bg-card/70 px-4 py-3"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Icon className="size-5" />
            </span>
            <span className="text-sm font-medium leading-snug">{text}</span>
          </li>
        ))}
      </ul>

      <Button
        size="lg"
        onClick={() => dispatch({ type: "GO", phase: "setup" })}
        className="h-14 rounded-full text-lg font-bold shadow-lg shadow-primary/30 hover:bg-primary/90"
      >
        Create Game
      </Button>
    </ScreenShell>
  )
}
