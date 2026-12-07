// components/walkthrough/WalkthroughSidebar.tsx
// Right panel of the walkthrough page. Explains the current step and
// lists every step so the reader can jump around.
// Styled after ComponentSidebar: the panel is tinted with the layer
// colour of the component the step is about.

import { CA_COMPONENTS, CA_LAYERS } from '@/lib/ca-data'
import type { LayerId } from '@/lib/ca-data'
import { WALKTHROUGH_STEPS } from '@/lib/walkthrough-data'
import type { WalkthroughExample } from '@/lib/walkthrough-data'
import styles from './WalkthroughSidebar.module.css'

const LAYER_COLOR_LIGHT: Record<LayerId, string> = {
  'frameworks-drivers':         'var(--color-layer-blue-light)',
  'interface-adapters':         'var(--color-layer-green-light)',
  'application-business-rules': 'var(--color-layer-pink-light)',
  'enterprise-business-rules':  'var(--color-layer-yellow-light)',
}

function layerOf(componentId: string): LayerId {
  return CA_COMPONENTS.find((c) => c.id === componentId)?.layer ?? 'application-business-rules'
}

function ClassChip({ componentId, name, onOpen }: { componentId: string; name: string; onOpen?: () => void }) {
  const layer = layerOf(componentId)
  const color = layer === 'enterprise-business-rules' ? '#1A1A1F' : '#fff'
  const style = { backgroundColor: CA_LAYERS[layer].colorHex, color }
  if (!onOpen) {
    return (
      <span className={styles.chip} style={style}>
        {name}
      </span>
    )
  }
  return (
    <button type="button" className={`${styles.chip} ${styles.chipButton}`} style={style} onClick={onOpen} title={`Show the code for ${name}`} aria-label={`Show the code for ${name}`}>
      {name}
      <span aria-hidden className={styles.chipIcon}>{'</>'}</span>
    </button>
  )
}

interface WalkthroughSidebarProps {
  example: WalkthroughExample
  stepIndex: number
  onStepSelect: (index: number) => void
  /** When the example has code: open a component's file in the code panel. */
  onOpenCode?: (componentId: string) => void
}

export default function WalkthroughSidebar({ example, stepIndex, onStepSelect, onOpenCode }: WalkthroughSidebarProps) {
  const step = WALKTHROUGH_STEPS[stepIndex]
  const text = example.steps[step.id]
  const layer = CA_LAYERS[layerOf(step.focus)]

  return (
    <aside
      className={styles.sidebar}
      style={
        {
          backgroundColor: LAYER_COLOR_LIGHT[layer.id],
          '--layer-color': layer.colorHex,
          // Text on the layer colour: dark on yellow, white on the others.
          '--on-layer-color': layer.id === 'enterprise-business-rules' ? '#1A1A1F' : '#fff',
        } as React.CSSProperties
      }
    >
      <div className={styles.layerBadge}>
        <span className={styles.layerDot} style={{ backgroundColor: layer.colorHex }} />
        <span className={styles.layerName} style={{ color: layer.textHex }}>
          Step {stepIndex + 1} of {WALKTHROUGH_STEPS.length} · {layer.name}
        </span>
      </div>

      {/* aria-live so screen readers announce the new step */}
      <div aria-live="polite">
        <h2 className={styles.stepTitle}>{text.title}</h2>

        <div className={styles.useSection}>
          <span className={styles.useLabel}>what happens</span>
          <p className={styles.useDescription}>{text.body}</p>
        </div>

        <div className={styles.detail}>
          <span className={styles.detailLabel}>data on the move</span>
          <code className={styles.dataChip}>{text.data}</code>
        </div>

        <div className={styles.detail}>
          <span className={styles.detailLabel}>in this step{onOpenCode ? ' · click to see the code' : ''}</span>
          <div className={styles.chipRow}>
            {step.components.map((id) => (
              <ClassChip
                key={id}
                componentId={id}
                name={example.classNames[id] ?? id}
                onOpen={onOpenCode ? () => onOpenCode(id) : undefined}
              />
            ))}
          </div>
        </div>
      </div>

      <nav aria-label="All steps" className={styles.stepNav}>
        <span className={styles.detailLabel}>all steps</span>
        <ol className={styles.stepList}>
          {WALKTHROUGH_STEPS.map((candidate, index) => {
            const state = index === stepIndex ? 'current' : index < stepIndex ? 'done' : 'todo'
            return (
              <li key={candidate.id}>
                <button
                  type="button"
                  className={`${styles.stepButton} ${styles[state]}`}
                  aria-current={state === 'current' ? 'step' : undefined}
                  onClick={() => onStepSelect(index)}
                >
                  <span className={styles.stepNumber} aria-hidden>
                    {state === 'done' ? '✓' : index + 1}
                  </span>
                  <span>{example.steps[candidate.id].title}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>
    </aside>
  )
}
