'use client'

import { useEffect, useRef, useState } from 'react'
import { CA_COMPONENTS } from '@/lib/ca-data'
import { asset } from '@/lib/asset'
import { DiagramNode } from './DiagramNode'
import ManhattanArrow from './ManhattanArrow'
import DataFlow from './DataFlow'
import type { FlowPath, FlowPoint } from './DataFlow'

interface CADiagramProps {
  selectedId: string | null
  onSelect: (id: string | null) => void
  /**
   * Optional guided mode (used by the walkthrough). When set, these
   * components are highlighted and every other component is dimmed.
   */
  activeIds?: ReadonlySet<string>
  /** Optional guided mode: arrow ids (`source->target`) to highlight. Others are dimmed. */
  activeArrowIds?: ReadonlySet<string>
  /** Optional accessible name for each node, keyed by component id. */
  nodeLabels?: Record<string, string>
  /**
   * Optional data-flow animation: packets travel along these arrows one
   * after another, then loop. `reverse` sends the packet against the arrow.
   */
  flows?: { arrowId: string; reverse?: boolean; label: string }[]
  /** Change this to restart the flow animation (e.g. on every new step). */
  flowKey?: string
  /** Seconds per leg and rest between loops for the flow animation. */
  flowTiming?: { legSeconds: number; restSeconds: number }
}

// Diagram canvas dimensions — must match the SVG viewBox
const CANVAS_WIDTH = 894
const CANVAS_HEIGHT = 553
/**
 * Below this scale the node labels (12 canvas px) are too small to read.
 * When the container is narrower than that, the diagram keeps this scale
 * and scrolls sideways instead of shrinking further (phones).
 */
export const MIN_READABLE_SCALE = 0.8

// Center (x, y) for each node in the 894x553 coordinate space
const POSITIONS: Record<string, { x: number; y: number }> = {
  'controller':            { x: 137, y: 129},
  'presenter':             { x: 137, y: 230 },
  'view-model':            { x: 137, y: 342 },
  'input-data':            { x: 360, y: 105 },
  'input-boundary':        { x: 360, y: 165 },
  'use-case-interactor':   { x: 520, y: 198 },
  'output-boundary':       { x: 360, y: 235},
  'output-data':           { x: 360, y: 305 },
  'entities':              { x: 740, y: 131},
  'data-access-interface': { x: 755, y: 317 },
  'view':                  { x: 137, y: 469 },
  'data-access':           { x: 540, y: 469 },
  'database':              { x: 754, y: 469 },
}

const NODE_W = 150
const NODE_H = 33
const PAD = 8

// Arrows derived from CA_COMPONENTS connections — each path ends at the arrowhead
// Each arrow's id is `<source>-><target>` (component ids from ca-data).
export const ARROWS = [
  // view → view-model (depends)
  { id: 'view->view-model', start: { x: 160, y: 466 }, path: [{ direction: 'up' as const, length: 100 }], type: 'dependency' as const, rotation: 270 as const },
  // view → controller (depends, goes left side of green region)
  { id: 'view->controller', start: { x: 71, y: 485 }, path: [{ direction: 'left' as const, length: 19 },{ direction: 'up' as const, length: 382 }, { direction: 'right' as const, length: 13}], type: 'dependency' as const, rotation: 0 as const },
  // controller → input-data (depends)
  { id: 'controller->input-data', start: { x: 160, y: 85 }, path: [{ direction: 'up' as const, length: 10 }, { direction: 'right' as const, length: 154 }], type: 'dependency' as const, rotation: 0 as const },
  // controller → input-boundary (depends)
  { id: 'controller->input-boundary', start: { x: 160, y: 120 }, path: [{ direction: 'down' as const, length: 23 }, { direction: 'right' as const, length: 154}], type: 'dependency' as const, rotation: 0 as const },
  // presenter → view-model (depends)
  { id: 'presenter->view-model', start: { x: 160, y: 233 }, path: [{ direction: 'down' as const, length: 85 }], type: 'dependency' as const, rotation: 90 as const },
  // presenter → output-data (depends)
  { id: 'presenter->output-data', start: { x: 160, y: 300 }, path: [{ direction: 'right' as const, length: 28 }, { direction: 'right' as const, length: 126 }], type: 'dependency' as const, rotation: 0 as const },
  // presenter → output-boundary (implements)
  { id: 'presenter->output-boundary', start: { x: 246, y: 217 }, path: [{ direction: 'right' as const, length: 31 }, { direction: 'down' as const, length: 3 }, { direction: 'right' as const, length: 40}], type: 'implements' as const, rotation: 0 as const },
  // use-case-interactor → input-boundary (implements)
  { id: 'use-case-interactor->input-boundary', start: { x: 600, y: 144 }, path: [{ direction: 'left' as const, length: 97 }], type: 'implements' as const, rotation: 180 as const },
  // use-case-interactor → output-boundary (depends)
  { id: 'use-case-interactor->output-boundary', start: { x: 600, y: 198 }, path: [{ direction: 'down' as const, length: 25 }, { direction: 'left' as const, length: 97 }], type: 'dependency' as const, rotation: 180 as const },
  // use-case-interactor → input-data (depends, goes through top)
  { id: 'use-case-interactor->input-data', start: { x: 600, y: 162 }, path: [{ direction: 'up' as const, length: 87 }, { direction: 'left' as const, length: 98 }], type: 'dependency' as const, rotation: 180 as const },
  // use-case-interactor → output-data (depends, goes through bottom)
  { id: 'use-case-interactor->output-data', start: { x: 600, y: 198 }, path: [{ direction: 'down' as const, length: 105 }, { direction: 'left' as const, length: 98}], type: 'dependency' as const, rotation: 180 as const },
  // use-case-interactor → entities (depends)
  { id: 'use-case-interactor->entities', start: { x: 677, y: 180 }, path: [{ direction: 'right' as const, length: 165 }, { direction: 'up' as const, length: 52}], type: 'dependency' as const, rotation: 270 as const },
  // use-case-interactor → data-access-interface (depends)
  { id: 'use-case-interactor->data-access-interface', start: { x: 600, y: 255 }, path: [{ direction: 'right' as const, length: 250 }, { direction: 'down' as const, length: 35 }], type: 'dependency' as const, rotation: 90 as const },
  // data-access → database (depends)
  { id: 'data-access->database', start: { x: 699, y: 482 }, path: [{ direction: 'right' as const, length: 57 }], type: 'dependency' as const, rotation: 0 as const },
  // data-access → data-access-interface (implements)
  { id: 'data-access->data-access-interface', start: { x: 600, y: 464 }, path: [{direction: 'up' as const, length: 12 }, { direction: 'right' as const, length: 250 }, { direction: 'up' as const, length: 116 }], type: 'implements' as const, rotation: 270 as const },
]

/** The corner points of an arrow, from its start to its arrowhead. */
export function arrowPoints({ start, path }: (typeof ARROWS)[number]): FlowPoint[] {
  const points = [{ ...start }]
  let { x, y } = start
  for (const { direction, length } of path) {
    if (direction === 'left') x -= length
    else if (direction === 'right') x += length
    else if (direction === 'up') y -= length
    else y += length
    points.push({ x, y })
  }
  return points
}

const DEFAULT_FLOW_TIMING = { legSeconds: 0.9, restSeconds: 1.2 }

export default function CADiagram({
  selectedId,
  onSelect,
  activeIds,
  activeArrowIds,
  nodeLabels,
  flows,
  flowKey,
  flowTiming = DEFAULT_FLOW_TIMING,
}: CADiagramProps) {
  const isGuided = activeIds !== undefined || activeArrowIds !== undefined
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const updateScaleToFit = () => {
      const availableWidth = container.clientWidth
      const availableHeight = container.clientHeight
      if (availableWidth > 0 && availableHeight > 0) {
        const fit = Math.min(availableWidth / CANVAS_WIDTH, availableHeight / CANVAS_HEIGHT)
        const isNarrow = availableWidth < CANVAS_WIDTH * MIN_READABLE_SCALE
        setScale(isNarrow ? Math.max(fit, MIN_READABLE_SCALE) : fit)
      }
    }

    updateScaleToFit()
    const resizeObserver = new ResizeObserver(updateScaleToFit)
    resizeObserver.observe(container)
    return () => resizeObserver.disconnect()
  }, [])

  const flowPaths: FlowPath[] = (flows ?? []).flatMap(({ arrowId, reverse, label }) => {
    const arrow = ARROWS.find((candidate) => candidate.id === arrowId)
    if (!arrow) return []
    const points = arrowPoints(arrow)
    return [{ points: reverse ? points.reverse() : points, label }]
  })

  return (
    <div
      ref={containerRef}
      // overflow: auto + margin: auto centres the canvas when it fits and
      // lets it scroll (without clipping its left edge) when it doesn't.
      style={{ width: '100%', height: '100%', overflow: 'auto', display: 'flex' }}
    >
      <div style={{ width: CANVAS_WIDTH * scale, height: CANVAS_HEIGHT * scale, flexShrink: 0, overflow: 'hidden', margin: 'auto' }}>
        <div style={{ position: 'relative', width: CANVAS_WIDTH, height: CANVAS_HEIGHT, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
          <img
            src={asset('/diagrambackground.svg')}
            alt=""
            style={{ position: 'absolute', top: 0, left: 0, width: CANVAS_WIDTH, height: CANVAS_HEIGHT, pointerEvents: 'none' }}
          />

          {[
            { label: 'Interface Adapters',  x: 55,  y: 40,  color: '#236334' },
            { label: 'Application Business Rules', x: 280, y: 40,  color: '#941B45' },
            { label: 'Enterprise Business Rules',  x: 640, y: 40,  color: '#8B6A00' },
            { label: 'Frameworks & Drivers',       x: 265,  y: 458, color: '#1F4E8A' },
          ].map(({ label, x, y, color }) => (
            <span key={label} style={{
              position: 'absolute', left: x, top: y,
              fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 700,
              color, pointerEvents: 'none',
            }}>{label}</span>
          ))}

          {ARROWS.map(({ id, ...arrow }) => (
            <ManhattanArrow
              key={id}
              {...arrow}
              emphasis={isGuided ? (activeArrowIds?.has(id) ? 'active' : 'dimmed') : undefined}
            />
          ))}

          {Object.entries(POSITIONS).map(([id, { x, y }]) => {
            const component = CA_COMPONENTS.find(c => c.id === id)
            if (!component) return null
            return (
              <div
                key={id}
                style={{
                  position: 'absolute',
                  left: x - NODE_W / 2 - PAD,
                  top: y - NODE_H / 2 - PAD,
                }}
              >
                <DiagramNode
                  label={component!.name}
                  isSelected={isGuided ? activeIds?.has(id) ?? false : selectedId === id}
                  isDimmed={isGuided && !activeIds?.has(id)}
                  ariaLabel={nodeLabels?.[id]}
                  onClick={() => onSelect(selectedId === id ? null : id)}
                />
              </div>
            )
          })}

          <DataFlow
            key={flowKey}
            legs={flowPaths}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            legSeconds={flowTiming.legSeconds}
            restSeconds={flowTiming.restSeconds}
          />
        </div>
      </div>
    </div>
  )
}
