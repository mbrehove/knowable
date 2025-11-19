import React from 'react'
import { LevelConfig, CreateLevelConfigParams } from '../types'
import { getNoise } from '../utils'
import { globalMaxSteps } from '../levelManager'

export const foldAdvice = {
  quote: "You gotta know when to hold 'em, know when to fold 'em",
  author: 'Kenny Rogers',
  rule: 'One key adds 0 points always. The other key adds 2 points each turn except for one turn where it sets the score to zero.',
  image: '/advice_images/square/Kenny_Rogers.svg'
}

export const createFoldConfig = ({
  noiseLevel = 0,
  maxSteps = globalMaxSteps,
  levelInd,
  phase,
  adviceIndices
}: CreateLevelConfigParams): LevelConfig => {
  const zeroKey = Math.random() > 0.5 ? 'ArrowLeft' : 'ArrowRight'
  const twoKey = zeroKey === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft'
  // Reset happens randomly in the second half (turns 7-12, 1-indexed)
  const resetAt = Math.floor(Math.random() * (maxSteps / 2)) + (maxSteps / 2 + 1)
  
  // Optimal strategy: use twoKey for all turns except the reset turn, use zeroKey on reset turn
  // Score before reset: 2 * (resetAt - 1)
  // Score after reset: 0
  // Score after reset: 2 * (maxSteps - resetAt)
  const optimalScore = 2 * (resetAt - 1) + 2 * (maxSteps - resetAt)
  const maxScore = 2 * maxSteps // If no reset happened
  const noise = getNoise(noiseLevel, maxSteps)

  return {
    scoringLogic: (
      currentPoints: { x: number; y: number }[],
      _keyHistory: { key: string; time: number }[],
      eventKey: string,
      _timeInterval: number
    ) => {
      const lastPoint = currentPoints[currentPoints.length - 1]
      const lastY = lastPoint.y
      if (eventKey !== 'ArrowRight' && eventKey !== 'ArrowLeft') {
        return null
      }
      
      const currentTurn = currentPoints.length // 1-indexed turn number
      
      if (eventKey === zeroKey) {
        // Zero key always adds 0
        return lastY + noise[currentPoints.length - 1]
      } else if (eventKey === twoKey) {
        // Two key adds 2, except at the reset turn where it sets score to 0
        if (currentTurn === resetAt) {
          return 0 + noise[currentPoints.length - 1]
        } else {
          return lastY + 2 + noise[currentPoints.length - 1]
        }
      }
      
      return null
    },
    randomValues: { zeroKey, twoKey, resetAt },
    description: (
      _scores: { x: number; y: number }[],
      _keyHistory: { key: string; time: number }[],
      _percentile: number
    ) => {
      return (
        <div>
          <p className='level-description-text'>
            In this level, pressing {zeroKey} always added 0 points, and pressing{' '}
            {twoKey} added 2 points each turn. However, at turn {resetAt}, pressing{' '}
            {twoKey} reset your score to zero. The optimal strategy was to use{' '}
            {twoKey} for all turns except turn {resetAt}, where you should have used{' '}
            {zeroKey} to avoid the reset. This would yield a score of {optimalScore}.
          </p>
        </div>
      )
    },
    maxSteps,
    level_ind: levelInd,
    version: 0,
    optimalScore,
    maxScore,
    phase,
    adviceIndices,
    accuracy: (
      points: { x: number; y: number }[],
      keyHistory: { key: string; time: number }[]
    ) => {
      return keyHistory.map((keyPress, index) => {
        const currentTurn = index + 1 // 1-indexed turn number
        // Optimal choice: use twoKey for all turns except resetAt, use zeroKey at resetAt
        const optimalKey = currentTurn === resetAt ? zeroKey : twoKey
        return keyPress.key === optimalKey
      })
    },
    advice: foldAdvice
  }
}

