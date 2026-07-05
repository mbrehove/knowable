import { USE_DATABASE } from './dbConfig'
import { saveScore, getLevelScores } from './localStorageScores'

export function getNoise (level: number, length: number = 12) {
  if (length <= 0) return []
  if (level === 0) return new Array(length).fill(0)

  // Each pattern sums to zero so the total noise cancels out.
  const patterns: Record<number, number[]> = {
    1: [-1, 0, 1],
    3: [-3, -2, -1, 1, 2, 3]
  }
  const pattern = patterns[level]
  if (!pattern) {
    throw new Error(`getNoise only supports levels 0, 1, or 3, got ${level}`)
  }
  if (length % pattern.length !== 0) {
    throw new Error(
      `Length ${length} is not divisible by the noise pattern length ${pattern.length} for level ${level}`
    )
  }

  const result: number[] = []
  for (let i = 0; i < length / pattern.length; i++) {
    result.push(...pattern)
  }
  return shuffleArray(result)
}

// Add this utility function to handle array shuffling
export const shuffleArray = (array: number[]): number[] => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[array[i], array[j]] = [array[j], array[i]]
  }
  return array
}

interface ScoreSubmission {
  level_ind: number
  level: number
  score: number
  version: number
  user_id: string
  percentScore: number
  accuracy: number
  phase: number
}

export const calculatePercentile = (
  currentScore: number,
  scores: number[]
): number => {
  if (scores.length === 0) return 100

  const sortedScores = [...scores].sort((a, b) => a - b)
  // Find the position where the current score would fit
  // Add 1 to handle the case where the score is higher than all others
  const rank = sortedScores.filter(score => score < currentScore).length + 1
  return (rank / (sortedScores.length + 1)) * 100
}

export const fetchScores = async (
  level_ind: number,
  version: number
): Promise<number[]> => {
  if (!USE_DATABASE) {
    // Use localStorage instead
    return getLevelScores(level_ind, version)
  }

  const response = await fetch(
    `/api/scores?type=level_scores&level_ind=${level_ind}&version=${version}`
  )
  if (!response.ok) {
    throw new Error('Network response was not ok')
  }
  return response.json()
}

export const submitScore = async (data: ScoreSubmission): Promise<void> => {
  if (!USE_DATABASE) {
    // Use localStorage instead
    saveScore(data)
    console.log('Score saved to localStorage successfully')
    return
  }

  const response = await fetch('/api/scores', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  })

  if (!response.ok) {
    throw new Error('Network response was not ok')
  }

  const result = await response.json()
  console.log('Score submitted successfully:', result)
}
