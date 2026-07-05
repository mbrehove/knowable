// LocalStorage-based score storage
// This replicates the database functionality using browser localStorage
import { winFraction } from './levelManager'

interface StoredScore {
  level_ind: number
  level: number
  score: number
  version: number
  user_id: string
  percent: number
  phase: number
  accuracy: number
  timestamp: string
}

interface StoredPhaseScore {
  phase: number
  score: number
  user_id: string
  version: number
  accuracy?: number
  timestamp: string
}

const SCORES_KEY = 'knowable_scores'
const PHASE_SCORES_KEY = 'knowable_phase_scores'

// Get all stored scores
const getStoredScores = (): StoredScore[] => {
  if (typeof window === 'undefined') return []
  const stored = localStorage.getItem(SCORES_KEY)
  return stored ? JSON.parse(stored) : []
}

// Save a score
export const saveScore = (scoreData: {
  level_ind: number
  level: number
  score: number
  version: number
  user_id: string
  percentScore: number
  phase: number
  accuracy: number
}): void => {
  if (typeof window === 'undefined') return

  const scores = getStoredScores()
  const newScore: StoredScore = {
    ...scoreData,
    percent: scoreData.percentScore,
    timestamp: new Date().toISOString()
  }

  // Add new score (keep history)
  scores.push(newScore)

  localStorage.setItem(SCORES_KEY, JSON.stringify(scores))
}

// Get user's scores for a specific phase
export const getUserPhaseScores = (
  user_id: string,
  phase: number
): { totalScore: number; levelsWon: number } => {
  const scores = getStoredScores()

  // Filter by user and phase
  const userScores = scores.filter(
    s => s.user_id === user_id && s.phase === phase
  )

  // Get only the most recent score for each level
  const latestScores = new Map<number, StoredScore>()
  userScores
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .forEach(score => {
      if (!latestScores.has(score.level)) {
        latestScores.set(score.level, score)
      }
    })

  const latest = Array.from(latestScores.values())
  const totalScore = latest.reduce((sum, score) => sum + score.score, 0)
  const levelsWon = latest.filter(
    score => score.percent >= winFraction * 100
  ).length

  return { totalScore, levelsWon }
}

// Get all scores for a specific level_ind and version
export const getLevelScores = (
  level_ind: number,
  version: number
): number[] => {
  const scores = getStoredScores()

  return scores
    .filter(s => s.level_ind === level_ind && s.version === version)
    .map(s => s.score)
}

// Save a phase score
export const savePhaseScore = (phaseScoreData: {
  phase: number
  score: number
  user_id: string
  version: number
  accuracy?: number
}): void => {
  if (typeof window === 'undefined') return

  const stored = localStorage.getItem(PHASE_SCORES_KEY)
  const phaseScores: StoredPhaseScore[] = stored ? JSON.parse(stored) : []

  const newPhaseScore: StoredPhaseScore = {
    ...phaseScoreData,
    timestamp: new Date().toISOString()
  }

  phaseScores.push(newPhaseScore)
  localStorage.setItem(PHASE_SCORES_KEY, JSON.stringify(phaseScores))
}

// Get all phase scores for a specific phase and version
export const getPhaseScores = (phase: number, version: number): number[] => {
  if (typeof window === 'undefined') return []

  const stored = localStorage.getItem(PHASE_SCORES_KEY)
  const phaseScores: StoredPhaseScore[] = stored ? JSON.parse(stored) : []

  return phaseScores
    .filter(s => s.phase === phase && s.version === version)
    .map(s => s.score)
}

