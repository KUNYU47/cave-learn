// components/walkthrough/WalkthroughControls.tsx
// Previous / Play / Next bar shown under the diagram on the walkthrough page.
// Uses the global .btn classes from globals.css.

import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import PauseIcon from '@mui/icons-material/Pause'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import ReplayIcon from '@mui/icons-material/Replay'
import styles from './WalkthroughControls.module.css'

interface WalkthroughControlsProps {
  stepIndex: number
  stepCount: number
  isPlaying: boolean
  onPrevious: () => void
  onNext: () => void
  onTogglePlay: () => void
  onStepSelect: (index: number) => void
}

export default function WalkthroughControls({
  stepIndex,
  stepCount,
  isPlaying,
  onPrevious,
  onNext,
  onTogglePlay,
  onStepSelect,
}: WalkthroughControlsProps) {
  const isFirst = stepIndex === 0
  const isLast = stepIndex === stepCount - 1
  const playLabel = isPlaying ? 'Pause' : isLast ? 'Replay from the start' : 'Play'

  return (
    <div className={styles.bar}>
      <button
        type="button"
        className="btn btn--secondary btn--sm"
        onClick={onPrevious}
        disabled={isFirst}
      >
        <NavigateBeforeIcon fontSize="small" /> Previous
      </button>

      <div className={styles.center}>
        <button
          type="button"
          className={`btn btn--ghost btn--sm ${styles.playButton}`}
          onClick={onTogglePlay}
          aria-label={playLabel}
          title={playLabel}
        >
          {isPlaying ? <PauseIcon fontSize="small" /> : isLast ? <ReplayIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
        </button>

        <div className={styles.dots} role="group" aria-label="Go to step">
          {Array.from({ length: stepCount }, (_, index) => (
            <button
              key={index}
              type="button"
              className={`${styles.dot} ${index === stepIndex ? styles.dotCurrent : ''} ${index < stepIndex ? styles.dotDone : ''}`}
              aria-label={`Step ${index + 1}`}
              aria-current={index === stepIndex ? 'step' : undefined}
              onClick={() => onStepSelect(index)}
            />
          ))}
        </div>

        <span className={`text-mono ${styles.counter}`}>
          {stepIndex + 1}/{stepCount}
        </span>
      </div>

      <button
        type="button"
        className="btn btn--primary btn--sm"
        onClick={onNext}
        disabled={isLast}
      >
        Next <NavigateNextIcon fontSize="small" />
      </button>
    </div>
  )
}
