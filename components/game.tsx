"use client"

import { GameProvider, useGame } from "@/lib/game-store"
import { HomeScreen } from "@/components/screens/home-screen"
import { SetupScreen } from "@/components/screens/setup-screen"
import { WheelScreen } from "@/components/screens/wheel-screen"
import { PerformerScreen } from "@/components/screens/performer-screen"
import { GuessingScreen } from "@/components/screens/guessing-screen"
import { RoundResultScreen } from "@/components/screens/round-result-screen"
import { LeaderboardScreen } from "@/components/screens/leaderboard-screen"
import { WinnerScreen } from "@/components/screens/winner-screen"

function CurrentScreen() {
  const { state } = useGame()
  switch (state.phase) {
    case "home":
      return <HomeScreen />
    case "setup":
      return <SetupScreen />
    case "wheel":
      return <WheelScreen />
    case "performer":
      return <PerformerScreen />
    case "guessing":
      return <GuessingScreen />
    case "roundResult":
      return <RoundResultScreen />
    case "leaderboard":
      return <LeaderboardScreen />
    case "winner":
      return <WinnerScreen />
    default:
      return <HomeScreen />
  }
}

export function Game() {
  return (
    <GameProvider>
      <CurrentScreen />
    </GameProvider>
  )
}
