'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  totalOptimalScore,
  phaseEnds,
  phaseNames,
  winFraction
} from '../utils/levelManager'
import { USE_DATABASE } from '../utils/dbConfig'
import {
  getUserPhaseScores,
  savePhaseScore,
  getPhaseScores
} from '../utils/localStorageScores'

interface WelcomeScreenProps {
  onStart: () => void
  onSkip?: () => void
  level: number
}

interface PhaseScore {
  totalScore: number
  percentile: number | undefined | null
  levelsWon?: number
}

// New component for phase content
const PhaseContent: React.FC<{
  phase: number
  score?: PhaseScore
}> = ({ phase, score }) => {
  if (phase === 0) {
    return (
      <>
        <h1>
          Knowable Strategy<br />
          Part 1: Innocence
        </h1>
        <div className='welcome-content'>
          <p>
            Life is confusing. In this game, like life, you'll make choices
            without knowing the rules and try to figure it out as you go along.
            You'll get advice, but like life advice, it's not always clear how
            to apply it. But don't worry you'll be ok.
          </p>
        </div>
      </>
    )
  }

  if (!score && phase > 0) {
    return (
      <>
        <h1>Knowable Strategy</h1>
        <p>Loading...</p>
      </>
    )
  }

  const { totalScore, percentile, levelsWon } = score || {
    totalScore: 0,
    percentile: undefined,
    levelsWon: undefined
  }
  const percentileElement = percentile !== null && percentile !== undefined && (
    <p className='percentile'>
      You scored better than <strong>{Math.round(percentile)}%</strong> of
      players, but comparison is the thief of joy. You did your best and that's
      what counts.
    </p>
  )

  // The completed phase is `phase`; how many levels did it have?
  const levelsInPhase = phaseEnds[phase - 1] - (phase >= 2 ? phaseEnds[phase - 2] : 0)
  const levelsNeeded = Math.ceil(levelsInPhase * winFraction - 1e-9)
  const wonPhase = levelsWon !== undefined && levelsWon >= levelsNeeded

  if (phase === 1) {
    return (
      <>
        <h1>
          Knowable Strategy
          <br />
          Part 2: Training
        </h1>
        <div className='welcome-content'>
          <p>
            You completed <strong>Part 1: Innocence</strong> with a total score
            of <strong>{totalScore}</strong> out of a possible{' '}
            <strong>{totalOptimalScore}</strong>.{' '}
            {levelsWon !== undefined &&
              (wonPhase ? (
                <span className='phase-win'>
                  Congratulations! You won <strong>{levelsWon}</strong>{' '}
                  of the {levelsInPhase} levels and we'll call that a <strong>success!</strong>
                </span>
              ) : (
                <span className='phase-win'>
                  You won <strong>{levelsWon}</strong> of the{' '}
                  {levelsInPhase} levels. You can't live your life again, but you can play this game again and try to win {levelsNeeded}/{levelsInPhase} to make this part a success. 
                </span>
              ))}
          </p>
          {percentileElement}
          <p>
            You've played all the levels and heard all the advice. But in life
            it's not always clear which advice to follow. Even good advice in
            the wrong situation is bad advice. In this next part you'll have to
            figure out which of the levels you're playing and what advice to
            use. Don't worry, we'll start you off with just{' '}
            {phaseEnds[1] - phaseEnds[0]} bits of advice to choose from. Good
            luck!
          </p>
        </div>
      </>
    )
  }
  if (phase === 2) {
    return (
      <>
        <h1>
          Knowable Strategy
          <br />
          Part 2: Experience
        </h1>
        <div className='welcome-content'>
          <p>
            {levelsWon !== undefined &&
              (wonPhase ? (
                <span className='phase-win'>
                  Congratulations! You won <strong>{levelsWon}</strong>{' '}
                  of the {levelsInPhase} training levels. You're off to a strong start! Now for the real challenge. 
                </span>
              ) : (
                <span className='phase-win'>
                  You won <strong>{levelsWon}</strong> of the{' '}
                  {levelsInPhase} training levels. 
                </span>
              ))}{' '}
            You're starting to get how this works now. It takes some time to
            figure out what advice to use. We all need to figure out what works
            for us by sorting through the noise. But the training wheels are off
            now and you'll have all the levels to choose from. Good luck!
          </p>
        </div>
      </>
    )
  }
  if (phase === 3) {
    return (
      <>
        <h1>
          Knowable Strategy
          <br />
          Part 3: Wisdom
        </h1>
        <div className='welcome-content'>
          <p>
            You completed <strong>Part 2: Experience</strong> with a total score
            of <strong>{totalScore}</strong> out of a possible{' '}
            <strong>{totalOptimalScore}</strong>.{' '}
            {levelsWon !== undefined &&
              (wonPhase ? (
                <span className='phase-win'>
                  Congratulations! You won <strong>{levelsWon}</strong>{' '}
                  of the {levelsInPhase} levels and we'll call that a <strong>success!</strong>
                </span>
              ) : (
                <span className='phase-win'>
                  You won <strong>{levelsWon}</strong> of the{' '}
                  {levelsInPhase} levels. You can't live your life again, but you can play this game again and try to win {levelsNeeded}/{levelsInPhase} to make this part a success. 
                </span>
              ))}
          </p>
          {percentileElement}
          <p>
            So far you've been able to see the results of your choices pretty
            clearly. But life is messy, and it's hard to see how good the
            choices you've made really are. In this final part you might get a
            point added or subtracted from your score every turn. Don't worry,
            it all evens out in the end. Good luck!
          </p>
        </div>
      </>
    )
  }

  return (
    <>
      <h1>
        Knowable Strategy
        <br />
        The End
      </h1>
      <div className='welcome-content'>
        <p>
          Congratulations! You completed <strong>Part 3: Wisdom</strong> with a
          score of <strong>{totalScore}</strong> out of a possible{' '}
          <strong>{totalOptimalScore}</strong>.{' '}
          {levelsWon !== undefined &&
            (wonPhase ? (
              <span className='phase-win'>
                You won <strong>{levelsWon}</strong> of the{' '}
                {levelsInPhase} levels, even with{' '} life&apos;s chao thrown in! That takes some doing. May you be as wise in life as you have been here. 
              </span>
            ) : (
              <span className='phase-win'>
                You succeeded at <strong>{levelsWon}</strong> of the{' '}
                {levelsInPhase} levels. You can't live your life again, but you can play this game again and try to win {levelsNeeded}/{levelsInPhase} to make this part a success. 
              </span>
            ))}
        </p>
        {percentileElement}
        <p>I hope you enjoyed playing. Keep making good choices.</p>
      </div>
    </>
  )
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onStart,
  onSkip,
  level
}) => {
  const [phaseScore, setPhaseScore] = useState<PhaseScore | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  const mountTimeRef = useRef(Date.now())

  // Ignore activations right after mount so a held/repeated Enter key from
  // the previous screen can't skip past the welcome screen.
  const handleStart = () => {
    if (Date.now() - mountTimeRef.current < 300) return
    onStart()
  }
  const foundPhase = phaseEnds.findIndex(endLevel => level <= endLevel)
  const phase = foundPhase === -1 ? phaseEnds.length : foundPhase // phaseEnds.length is the game end

  const isGameEnd = phase === phaseEnds.length

  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => {
    const fetchPhaseScores = async () => {
      if (phase === 0) return

      const user_id = localStorage.getItem('user_id')
      if (!user_id) {
        console.error('No user_id found in localStorage')
        return
      }

      const previousPhase = phase - 1

      try {
        let data: { totalScore: number; levelsWon?: number }
        let scores: number[] = []

        if (!USE_DATABASE) {
          // Use localStorage instead
          data = getUserPhaseScores(user_id, phase)
          console.log('Received score data from localStorage:', data)

          // Save this score to phase_scores in localStorage
          savePhaseScore({
            phase: phase,
            score: data.totalScore,
            user_id,
            version: 0
          })

          // Get phase scores for percentile calculation (from localStorage)
          // Note: percentile will be null since we only have one user's scores locally
          scores = getPhaseScores(previousPhase, 0)
        } else {
          // Use database (original logic)
          const response = await fetch(
            `/api/scores?type=user_phase_scores&phase=${phase}&user_id=${user_id}`
          )

          if (!response.ok) {
            const errorData = await response.json()
            console.error('API Error:', {
              status: response.status,
              statusText: response.statusText,
              error: errorData
            })
            throw new Error(`Failed to fetch user scores: ${response.statusText}`)
          }

          data = await response.json()
          console.log('Received score data:', data)

          // Submit this score to phase_scores
          await fetch('/api/scores', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              phase: phase,
              score: data.totalScore,
              user_id,
              version: 0
            })
          })

          // Get all phase scores to calculate percentile
          const phaseResponse = await fetch(
            `/api/scores?type=phase_scores&phase=${previousPhase}&version=0`
          )
          if (!phaseResponse.ok) {
            console.error('Failed to fetch phase scores')
            setPhaseScore({ totalScore: data.totalScore, percentile: null })
            return
          }
          scores = await phaseResponse.json()
        }

        // Calculate percentile (only works if we have multiple scores)
        const rank = scores.filter(score => score < data.totalScore).length
        const percentile =
          scores.length > 1 ? (rank / scores.length) * 100 : null
        console.log('phaseScore', {
          totalScore: data.totalScore,
          percentile,
          rank,
          scores
        })

        setPhaseScore({
          totalScore: data.totalScore,
          percentile,
          levelsWon: data.levelsWon
        })
      } catch (error) {
        console.error('Error:', error)
      }
    }

    fetchPhaseScores()
  }, [phase])

  // Add background color effect
  useEffect(() => {
    const root = document.documentElement
    if (phase == 0) {
      root.style.setProperty(
        '--background-color',
        'var(--background-color-phase-0)'
      )
    } else if (phase <= 2) {
      root.style.setProperty(
        '--background-color',
        'var(--background-color-phase-2)'
      )
    } else {
      root.style.setProperty(
        '--background-color',
        'var(--background-color-phase-4)'
      )
    }
  }, [phase])

  return (
    <div className='game-layout welcome-screen'>
      <div className='welcome-container'>
        <PhaseContent phase={phase} score={phaseScore || undefined} />
        <div className='button-container'>
          {!isGameEnd && (
            <>
              <button onClick={handleStart} autoFocus>
                {isMobile ? 'Tap to start' : 'Press Enter to Continue'}
              </button>
              {onSkip && phase < phaseEnds.length - 1 && (
                <button onClick={onSkip}>
                  Skip to {phaseNames[phase + 2]}{' '}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default WelcomeScreen
