"use client"

import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react"
import { DEFAULT_SONGS } from "./data"
import type {
  Difficulty,
  GameState,
  Player,
  Song,
} from "./types"

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

const initialState: GameState = {
  phase: "home",
  players: [],
  songs: DEFAULT_SONGS,
  difficulties: ["easy", "medium", "hard"],
  timerSeconds: 90,
  totalRounds: 8,
  round: 0,
  currentPerformerId: null,
  currentSongId: null,
  lastResult: null,
  usedSongIds: [],
  performerCounts: {},
}

// The song wheel should always show at least this many segments.
const MIN_WHEEL_SONGS = 5

type Action =
  | { type: "GO"; phase: GameState["phase"] }
  | { type: "ADD_PLAYER"; name: string }
  | { type: "REMOVE_PLAYER"; id: string }
  | { type: "RENAME_PLAYER"; id: string; name: string }
  | { type: "ADD_SONG"; song: Omit<Song, "id"> }
  | { type: "REMOVE_SONG"; id: string }
  | { type: "SET_DIFFICULTIES"; difficulties: Difficulty[] }
  | { type: "SET_TIMER"; seconds: number }
  | { type: "SET_ROUNDS"; rounds: number }
  | { type: "START_GAME" }
  | { type: "SPIN_RESULT"; performerId: string; songId: string }
  | { type: "SKIP_SONG"; songId: string }
  | { type: "RESOLVE_ROUND"; guesserId: string | null }
  | { type: "NEXT" }
  | { type: "RESET" }

function songPool(state: GameState): Song[] {
  const inDifficulty = state.songs.filter((s) =>
    state.difficulties.includes(s.difficulty),
  )
  const fresh = inDifficulty.filter((s) => !state.usedSongIds.includes(s.id))

  // Always keep the wheel filled: when used songs drop the fresh pool below
  // the minimum, top it back up with already-used songs (most-recently-used
  // last) so a played song is replaced by another rather than just removed.
  if (fresh.length >= MIN_WHEEL_SONGS) return fresh

  const usedInDifficulty = inDifficulty.filter((s) =>
    state.usedSongIds.includes(s.id),
  )
  const refill = usedInDifficulty
    .slice()
    .sort(
      (a, b) =>
        state.usedSongIds.indexOf(b.id) - state.usedSongIds.indexOf(a.id),
    )
  const pool = [...fresh]
  for (const s of refill) {
    if (pool.length >= MIN_WHEEL_SONGS) break
    pool.push(s)
  }
  return pool.length ? pool : inDifficulty
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "GO":
      return { ...state, phase: action.phase }

    case "ADD_PLAYER": {
      const name = action.name.trim()
      if (!name) return state
      const player: Player = { id: uid(), name, score: 0, skipUsed: false }
      return { ...state, players: [...state.players, player] }
    }

    case "REMOVE_PLAYER":
      return {
        ...state,
        players: state.players.filter((p) => p.id !== action.id),
      }

    case "RENAME_PLAYER":
      return {
        ...state,
        players: state.players.map((p) =>
          p.id === action.id ? { ...p, name: action.name } : p,
        ),
      }

    case "ADD_SONG":
      return {
        ...state,
        songs: [...state.songs, { ...action.song, id: uid() }],
      }

    case "REMOVE_SONG":
      return { ...state, songs: state.songs.filter((s) => s.id !== action.id) }

    case "SET_DIFFICULTIES":
      return {
        ...state,
        difficulties: action.difficulties.length
          ? action.difficulties
          : state.difficulties,
      }

    case "SET_TIMER":
      return { ...state, timerSeconds: action.seconds }

    case "SET_ROUNDS":
      return { ...state, totalRounds: action.rounds }

    case "START_GAME":
      return {
        ...state,
        phase: "wheel",
        round: 1,
        players: state.players.map((p) => ({
          ...p,
          score: 0,
          skipUsed: false,
        })),
        usedSongIds: [],
        performerCounts: {},
        currentPerformerId: null,
        currentSongId: null,
        lastResult: null,
      }

    case "SPIN_RESULT":
      return {
        ...state,
        currentPerformerId: action.performerId,
        currentSongId: action.songId,
        performerCounts: {
          ...state.performerCounts,
          [action.performerId]:
            (state.performerCounts[action.performerId] ?? 0) + 1,
        },
        phase: "performer",
      }

    case "SKIP_SONG": {
      // mark performer's skip used, swap the song, stay on performer screen
      return {
        ...state,
        currentSongId: action.songId,
        players: state.players.map((p) =>
          p.id === state.currentPerformerId ? { ...p, skipUsed: true } : p,
        ),
      }
    }

    case "RESOLVE_ROUND": {
      const performerId = state.currentPerformerId
      const guesserId = action.guesserId
      const players = state.players.map((p) => {
        let score = p.score
        if (guesserId && p.id === guesserId) score += 1
        if (guesserId && p.id === performerId) score += 1
        return { ...p, score }
      })
      return {
        ...state,
        players,
        phase: "roundResult",
        lastResult: {
          performerId: performerId!,
          songId: state.currentSongId!,
          guesserId,
        },
        usedSongIds: state.currentSongId
          ? [...state.usedSongIds, state.currentSongId]
          : state.usedSongIds,
      }
    }

    case "NEXT": {
      if (state.round >= state.totalRounds) {
        return { ...state, phase: "winner" }
      }
      return {
        ...state,
        round: state.round + 1,
        phase: "wheel",
        currentPerformerId: null,
        currentSongId: null,
      }
    }

    case "RESET":
      return { ...initialState, songs: state.songs }

    default:
      return state
  }
}

interface GameContextValue {
  state: GameState
  dispatch: React.Dispatch<Action>
  availableSongs: Song[]
}

const GameContext = createContext<GameContextValue | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const availableSongs = useMemo(() => songPool(state), [state])
  const value = useMemo(
    () => ({ state, dispatch, availableSongs }),
    [state, availableSongs],
  )
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

export function useGame() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error("useGame must be used within a GameProvider")
  return ctx
}

export { songPool }
