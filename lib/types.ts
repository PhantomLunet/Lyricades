export type Difficulty = "easy" | "medium" | "hard"

export interface Player {
  id: string
  name: string
  score: number
  skipUsed: boolean
}

export interface Song {
  id: string
  title: string
  artist: string
  difficulty: Difficulty
  youtubeUrl?: string
  hint?: string
}

export type Phase =
  | "home"
  | "setup"
  | "wheel"
  | "performer"
  | "guessing"
  | "roundResult"
  | "leaderboard"
  | "winner"

export interface RoundResult {
  performerId: string
  songId: string
  guesserId: string | null // null means nobody guessed
}

export interface GameState {
  phase: Phase
  players: Player[]
  songs: Song[]
  difficulties: Difficulty[]
  timerSeconds: number
  totalRounds: number
  round: number
  currentPerformerId: string | null
  currentSongId: string | null
  lastResult: RoundResult | null
  usedSongIds: string[]
  // How many times each player has been the performer (for fair rotation).
  performerCounts: Record<string, number>
}
