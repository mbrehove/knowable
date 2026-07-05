import React, { useEffect, useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Customized
} from 'recharts'
import {
  FaArrowLeft,
  FaArrowRight,
  FaArrowUp,
  FaArrowDown
} from 'react-icons/fa'
import '../styles/plot.css'

interface ScorePlotProps {
  points: { x: number; y: number }[]
  keyHistory: { key: string; time: number }[]
  xDomain: [number, number]
  accuracy?: boolean[]
  image?: string
  authorName?: string
  authorQuote?: string
}

const ScorePlot: React.FC<ScorePlotProps> = ({
  points,
  keyHistory,
  xDomain,
  accuracy,
  image
}) => {
  const [isMobile, setIsMobile] = useState(false)

  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Custom Dot component
  const CustomDot: React.FC<{
    cx?: number
    cy?: number
    index?: number
  }> = ({ cx, cy, index }) => {
    if (index === undefined || cx === undefined || cy === undefined) {
      return null
    }
    const keyPressed = keyHistory[index - 1] // Get the key pressed at this point

    if (!keyPressed) {
      return null // Do not render for the initial point
    }
    let IconComponent
    switch (keyPressed.key) {
      case 'ArrowLeft':
        IconComponent = FaArrowLeft
        break
      case 'ArrowRight':
        IconComponent = FaArrowRight
        break
      case 'ArrowUp':
        IconComponent = FaArrowUp
        break
      case 'ArrowDown':
        IconComponent = FaArrowDown
        break
      default:
        return null
    }

    // Determine color based on accuracy
    const color =
      accuracy && index > 0 ? (accuracy[index - 1] ? 'green' : 'red') : 'blue'

    return (
      <IconComponent
        x={cx - 5}
        y={cy - 5}
        size={isMobile ? 15 : 20}
        color={color}
      />
    )
  }

  const currentScore = points.length > 0 ? points[points.length - 1].y : 0
  const previousScore = points.length > 1 ? points[points.length - 2].y : 0
  const change = currentScore - previousScore

  const formattedChange = change.toFixed(2)
  const changeColor = change >= 0 ? 'green' : 'red'
  const changeSign = change >= 0 ? '+' : ''

  return (
    <div className='plot-container'>
      <div className='score-display'>
        Current Score: {currentScore.toFixed(2)} ({changeSign}
        <span style={{ color: changeColor }}>{formattedChange}</span>)
      </div>
      <div className='plot-section'>
        <ResponsiveContainer width='100%' height='100%'>
          <LineChart
            data={points}
            margin={
              isMobile
                ? { top: 5, right: 5, left: 10, bottom: 20 }
                : { top: 5, right: 20, left: 20, bottom: 20 }
            }
          >
            {/* Draw the background image inside the SVG using the chart's
                computed plot-area offset, so it always sits exactly between
                the axes regardless of screen size. Rendered first so the
                line and axes paint on top of it. */}
            {image && (
              <Customized
                key={image}
                component={(props: {
                  offset?: {
                    left: number
                    top: number
                    width: number
                    height: number
                  }
                }) => {
                  const { offset } = props
                  if (!offset) return null
                  // Draw as a centered square: the advice images are square
                  // SVG crops of larger montages, and a non-square viewport
                  // would expose the cropped-out parts (e.g. quote text) in
                  // the letterbox gutters.
                  const side = Math.min(offset.width, offset.height)
                  return (
                    <image
                      href={image}
                      x={offset.left + (offset.width - side) / 2}
                      y={offset.top + (offset.height - side) / 2}
                      width={side}
                      height={side}
                      preserveAspectRatio='xMidYMid meet'
                      opacity={0.7}
                      pointerEvents='none'
                    />
                  )
                }}
              />
            )}
            <XAxis
              dataKey='x'
              label={{
                value: 'Turn',
                position: 'bottom',
                offset: 0,
                className: 'axis-label'
              }}
              strokeWidth={isMobile ? 2 : 3}
              domain={xDomain}
              type='number'
              tick={{ className: 'axis-tick' }}
              stroke='#333333'
            />
            <YAxis
              label={{
                value: 'Score',
                angle: -90,
                position: 'left',
                offset: isMobile ? -5 : -10,
                className: 'axis-label'
              }}
              strokeWidth={isMobile ? 2 : 3}
              tick={{ className: 'axis-tick' }}
              stroke='#333333'
            />
            {/* No tooltip on touch devices: there's no hover, so it gets
                stuck on screen after a swipe */}
            {!isMobile && <Tooltip />}
            <Line
              type='monotone'
              dataKey='y'
              strokeWidth={isMobile ? 3 : 4}
              stroke='#8884d8'
              animationDuration={200}
              dot={props => {
                const { key, ...otherProps } = props
                return <CustomDot key={key} {...otherProps} />
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default ScorePlot
