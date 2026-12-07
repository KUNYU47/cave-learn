// app/walkthrough/page.tsx — Step-by-step walkthrough (route: /walkthrough)
// ─────────────────────────────────────────────────────────────
// Follows one user interaction through the CA engine, one step at a time.
// Same two-column layout as /diagram: the diagram (with the step's
// components and arrows highlighted) on the left, an explanation of the
// step on the right.
//
// Owns the example + step state. Content lives in lib/walkthrough-data.ts.
//
// Quality-of-life:
//   - ← / → keys move between steps, Home / End jump to the first / last.
//   - Play advances automatically and stops at the last step.
//   - Clicking a component jumps to the first step about it.
//   - The example and step are kept in the URL (?example=…&step=…) so a
//     specific step can be shared, e.g. in a tutorial.
//   - Blue packets move along the arrows to show how the data travels in
//     the step (can be turned off; off anyway with "reduce motion").
//   - Examples with code ("Log in") show a code panel under the diagram:
//     the project's files, and the lines that run in the current step.
// ─────────────────────────────────────────────────────────────

'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Paper from '@mui/material/Paper'
import CADiagram from '@/components/diagram/CADiagram'
import CodePanel from '@/components/walkthrough/CodePanel'
import WalkthroughControls from '@/components/walkthrough/WalkthroughControls'
import WalkthroughSidebar from '@/components/walkthrough/WalkthroughSidebar'
import { asset } from '@/lib/asset'
import {
  DEFAULT_EXAMPLE_ID,
  FLOW_LEG_MS,
  FLOW_REST_MS,
  WALKTHROUGH_EXAMPLES,
  WALKTHROUGH_STEPS,
  findStepForComponent,
  flowLabel,
  getExample,
  stepDurationMs,
} from '@/lib/walkthrough-data'
import type { CodeFile, ExampleId } from '@/lib/walkthrough-data'
import styles from './page.module.css'

const LAST_STEP = WALKTHROUGH_STEPS.length - 1

function clampStep(index: number) {
  return Math.min(Math.max(index, 0), LAST_STEP)
}

export default function WalkthroughPage() {
  const [exampleId, setExampleId] = useState<ExampleId>(DEFAULT_EXAMPLE_ID)
  const [stepIndex, setStepIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showFlow, setShowFlow] = useState(true)
  /** File open in the code panel; null means the step's main file. */
  const [openPath, setOpenPath] = useState<string | null>(null)

  const example = getExample(exampleId)
  const step = WALKTHROUGH_STEPS[stepIndex]
  const activeIds = useMemo(() => new Set(step.components), [step])
  const activeArrowIds = useMemo(() => new Set<string>(step.arrows), [step])
  const flows = useMemo(
    () => step.flows.map((leg) => ({ arrowId: leg.arrow, reverse: leg.reverse, label: flowLabel(leg, example) })),
    [step, example],
  )
  const codeExample = WALKTHROUGH_EXAMPLES.find((candidate) => candidate.codeFiles)

  // Files used in this step, main (focus) file first.
  const stepFiles = useMemo(() => {
    const files = example.codeFiles ?? []
    const ordered = [step.focus, ...step.components.filter((id) => id !== step.focus)]
    return ordered.flatMap((id) => files.filter((file) => file.component === id))
  }, [example, step])

  // Every new step (or example) starts on its main file.
  useEffect(() => setOpenPath(null), [exampleId, stepIndex])

  const openComponentCode = (componentId: string) => {
    const file = example.codeFiles?.find((candidate: CodeFile) => candidate.component === componentId)
    if (!file) return
    setOpenPath(file.path)
    document.getElementById('code')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }

  // Read ?example=&step= once on load (step in the URL is 1-based).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setExampleId(getExample(params.get('example')).id)
    const fromUrl = Number.parseInt(params.get('step') ?? '', 10)
    if (!Number.isNaN(fromUrl)) setStepIndex(clampStep(fromUrl - 1))
  }, [])

  // Keep the URL in sync without adding history entries.
  useEffect(() => {
    const url = new URL(window.location.href)
    url.searchParams.set('example', exampleId)
    url.searchParams.set('step', String(stepIndex + 1))
    window.history.replaceState(null, '', url)
  }, [exampleId, stepIndex])

  const goTo = useCallback((index: number) => {
    setIsPlaying(false)
    setStepIndex(clampStep(index))
  }, [])

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false)
      return
    }
    // Playing from the last step starts over.
    if (stepIndex === LAST_STEP) setStepIndex(0)
    setIsPlaying(true)
  }

  // Auto-play: one step per interval, stop at the end.
  useEffect(() => {
    if (!isPlaying) return
    if (stepIndex === LAST_STEP) {
      setIsPlaying(false)
      return
    }
    // Each step stays up long enough to watch its data flow once.
    const timer = window.setTimeout(
      () => setStepIndex((index) => clampStep(index + 1)),
      stepDurationMs(WALKTHROUGH_STEPS[stepIndex]),
    )
    return () => window.clearTimeout(timer)
  }, [isPlaying, stepIndex])

  // Keyboard navigation, unless the user is typing somewhere.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const target = event.target as HTMLElement | null
      if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return

      const keyToStep: Record<string, number> = {
        ArrowRight: stepIndex + 1,
        ArrowLeft: stepIndex - 1,
        Home: 0,
        End: LAST_STEP,
      }
      if (!(event.key in keyToStep)) return
      event.preventDefault()
      goTo(keyToStep[event.key])
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goTo, stepIndex])

  const changeExample = (id: ExampleId) => {
    if (id === exampleId) return
    setExampleId(id)
    goTo(0)
  }

  const selectComponent = (id: string | null) => {
    if (!id) return
    const index = findStepForComponent(id)
    if (index !== -1) goTo(index)
  }

  return (
    <main className={`page-shell ${styles.container}`}>
      {/* Left: heading, example switcher, diagram + controls */}
      <div className={styles.leftCol}>
        <p className={`text-eyebrow ${styles.eyebrow}`}>WALKTHROUGH · ONE USER INTERACTION</p>
        <h1 className={`text-h1 ${styles.heading}`}>Follow a request through the diagram, step by step.</h1>

        <div className={styles.exampleRow}>
          <div className={styles.exampleSwitcher} role="group" aria-label="Example">
            {WALKTHROUGH_EXAMPLES.map((candidate) => (
              <button
                key={candidate.id}
                type="button"
                className={`btn btn--sm ${candidate.id === exampleId ? 'btn--primary' : 'btn--ghost'}`}
                aria-pressed={candidate.id === exampleId}
                onClick={() => changeExample(candidate.id)}
              >
                {candidate.label}
              </button>
            ))}
          </div>
          <p className={`text-body ${styles.summary}`}>{example.summary}</p>
        </div>

        <p className={`text-body ${styles.scrollHint}`}>Swipe sideways to see the whole diagram.</p>
        <Paper elevation={4} className={styles.diagramPaper}>
          <div className={styles.diagramWrap}>
            <CADiagram
              selectedId={null}
              onSelect={selectComponent}
              activeIds={activeIds}
              activeArrowIds={activeArrowIds}
              nodeLabels={Object.fromEntries(
                Object.entries(example.classNames).map(([id, name]) => [id, `${name}: jump to its step`]),
              )}
              flows={showFlow ? flows : undefined}
              flowKey={`${exampleId}-${step.id}`}
              flowTiming={{ legSeconds: FLOW_LEG_MS / 1000, restSeconds: FLOW_REST_MS / 1000 }}
            />
          </div>
          <div className={styles.legendRow}>
            <img src={asset('/Legend.svg')} alt="Diagram legend" className={styles.legend} />
            <div className={styles.flowLegend}>
              <span className={styles.flowDot} aria-hidden />
              <span>Data moving in this step</span>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                aria-label={showFlow ? 'Hide the data animation' : 'Show the data animation'}
                onClick={() => setShowFlow((on) => !on)}
              >
                {showFlow ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          <WalkthroughControls
            stepIndex={stepIndex}
            stepCount={WALKTHROUGH_STEPS.length}
            isPlaying={isPlaying}
            onPrevious={() => goTo(stepIndex - 1)}
            onNext={() => goTo(stepIndex + 1)}
            onTogglePlay={togglePlay}
            onStepSelect={goTo}
          />
        </Paper>
        <p className={styles.hint}>
          Tip: use ← and → to move between steps, or click a component to jump to it.
          Blue arrows are the dependencies used in the step; they point from the code that
          depends to the code it depends on. The moving dots show which way the data
          actually travels, which is sometimes against the arrow.
        </p>

        {example.codeFiles ? (
          <CodePanel
            files={example.codeFiles}
            stepFiles={stepFiles}
            openPath={openPath ?? stepFiles[0]?.path ?? example.codeFiles[0].path}
            onOpen={setOpenPath}
            highlights={example.steps[step.id].code ?? {}}
            stepNumber={stepIndex + 1}
          />
        ) : (
          codeExample && (
            <div className={styles.codeTeaser}>
              <p className="text-body">
                Want to see the code? The <strong>{codeExample.label}</strong> example shows the Java
                for every component, and highlights the lines that run in each step.
              </p>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => changeExample(codeExample.id)}>
                Show the {codeExample.label} example
              </button>
            </div>
          )
        )}
      </div>

      {/* Right: explanation of the current step */}
      <div className={styles.sidebar}>
        <Paper elevation={0} className={styles.sidebarPaper}>
          <WalkthroughSidebar
            example={example}
            stepIndex={stepIndex}
            onStepSelect={goTo}
            onOpenCode={example.codeFiles ? openComponentCode : undefined}
          />
        </Paper>
      </div>
    </main>
  )
}
