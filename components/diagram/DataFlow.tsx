// components/diagram/DataFlow.tsx
// Animated "data packets" that travel along diagram arrows, one leg after
// another, then loop. Used by the walkthrough to show how data moves in a
// step (e.g. the View sending the user's input to the Controller).
//
// Drawn as one SVG over the CADiagram canvas (same 894×553 coordinates) and
// animated with SVG SMIL (<animateMotion>), so no JS runs per frame. Give it a
// new `key` to restart the animation from the first leg.
// Renders nothing when the reader asked the OS to reduce motion.

'use client'

import { useEffect, useState } from 'react'

export interface FlowPoint {
  x: number
  y: number
}

export interface FlowPath {
  /** The points the packet passes through, in travel order. */
  points: FlowPoint[]
  /** Short text shown on the packet. */
  label: string
}

interface DataFlowProps {
  legs: FlowPath[]
  width: number
  height: number
  /** Seconds a packet takes for one leg. */
  legSeconds: number
  /** Seconds of rest after the last leg before it loops. */
  restSeconds: number
}

const PACKET_COLOR = 'var(--color-brand-blue)'

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!query) return
    setReduce(query.matches)
    const onChange = () => setReduce(query.matches)
    query.addEventListener?.('change', onChange)
    return () => query.removeEventListener?.('change', onChange)
  }, [])
  return reduce
}

function toPathData(points: FlowPoint[]) {
  return points.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ')
}

const fraction = (value: number) => value.toFixed(4)

export default function DataFlow({ legs, width, height, legSeconds, restSeconds }: DataFlowProps) {
  const reduceMotion = usePrefersReducedMotion()
  if (legs.length === 0 || reduceMotion) return null

  const cycle = legs.length * legSeconds + restSeconds

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden
      data-testid="data-flow"
      style={{ position: 'absolute', top: 0, left: 0, zIndex: 10001, pointerEvents: 'none', overflow: 'visible' }}
    >
      {legs.map((leg, index) => {
        // This leg is visible (and moving) from `start` to `end` of each cycle.
        const start = (index * legSeconds) / cycle
        const end = ((index + 1) * legSeconds) / cycle
        const labelWidth = leg.label.length * 6.8 + 16
        return (
          <g key={index} opacity={0} data-label={leg.label}>
            <animate
              attributeName="opacity"
              dur={`${cycle}s`}
              repeatCount="indefinite"
              calcMode="discrete"
              keyTimes={`0;${fraction(start)};${fraction(end)}`}
              values="0;1;0"
            />
            <animateMotion
              dur={`${cycle}s`}
              repeatCount="indefinite"
              path={toPathData(leg.points)}
              calcMode="linear"
              keyPoints="0;0;1;1"
              keyTimes={`0;${fraction(start)};${fraction(end)};1`}
            />
            <circle r={9} fill={PACKET_COLOR} opacity={0.25} />
            <circle r={5.5} fill={PACKET_COLOR} stroke="#fff" strokeWidth={2} />
            {leg.label && (
              <g transform="translate(0 -19)">
                <rect
                  x={-labelWidth / 2}
                  y={-10}
                  width={labelWidth}
                  height={20}
                  rx={10}
                  fill="#fff"
                  stroke={PACKET_COLOR}
                  strokeWidth={1.5}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily="var(--font-mono)"
                  fontSize={11.5}
                  fontWeight={700}
                  fill="#1A1A1F"
                >
                  {leg.label}
                </text>
              </g>
            )}
          </g>
        )
      })}
    </svg>
  )
}
