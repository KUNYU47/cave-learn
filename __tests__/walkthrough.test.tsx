import { act, fireEvent, render, screen, within } from '@testing-library/react'
import WalkthroughPage from '@/app/walkthrough/page'
import { ARROWS } from '@/components/diagram/CADiagram'
import { matchLines } from '@/components/walkthrough/CodePanel'
import { CA_COMPONENTS } from '@/lib/ca-data'
import {
  WALKTHROUGH_EXAMPLES,
  WALKTHROUGH_STEPS,
  findStepForComponent,
  stepDurationMs,
} from '@/lib/walkthrough-data'

// jsdom has no ResizeObserver; CADiagram uses it to scale the canvas.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  ;(globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = ResizeObserverStub
})

beforeEach(() => {
  window.history.replaceState(null, '', '/walkthrough')
})

afterEach(() => {
  jest.useRealTimers()
})

const componentIds = new Set(CA_COMPONENTS.map((component) => component.id))
const arrowIds = new Set(ARROWS.map((arrow) => arrow.id))
const caCycle = WALKTHROUGH_EXAMPLES.find((example) => example.id === 'ca-cycle')!
const bankTransfer = WALKTHROUGH_EXAMPLES.find((example) => example.id === 'bank-transfer')!
const login = WALKTHROUGH_EXAMPLES.find((example) => example.id === 'login')!

function stepHeading() {
  return screen.getByRole('heading', { level: 2, name: (_, element) => element?.tagName === 'H2' && element.closest('aside') !== null })
}

function isNodeActive(componentName: string) {
  const node = screen.getByRole('button', { name: new RegExp(`^${componentName}:`) })
  return node.getAttribute('data-dimmed') === null
}

describe('walkthrough data', () => {
  it('only references components and arrows that exist on the diagram', () => {
    for (const step of WALKTHROUGH_STEPS) {
      expect(componentIds).toContain(step.focus)
      expect(step.components).toContain(step.focus)
      step.components.forEach((id) => expect(componentIds).toContain(id))
      step.arrows.forEach((id) => expect(arrowIds).toContain(id))
      // Data only moves along arrows the step highlights, and every leg says what moves.
      expect(step.flows.length).toBeGreaterThan(0)
      for (const leg of step.flows) {
        expect(step.arrows).toContain(leg.arrow)
        expect(leg.carries ?? leg.text).toBeTruthy()
        if (leg.carries) expect(componentIds).toContain(leg.carries)
      }
    }
  })

  it.each(WALKTHROUGH_EXAMPLES.map((example) => [example.id, example] as const))(
    '%s has text for every step and a name for every component',
    (_, example) => {
      for (const step of WALKTHROUGH_STEPS) {
        const text = example.steps[step.id]
        expect(text?.title).toBeTruthy()
        expect(text?.body).toBeTruthy()
        expect(text?.data).toBeTruthy()
      }
      for (const id of componentIds) expect(example.classNames[id]).toBeTruthy()
    },
  )

  it('has a step for every component on the diagram', () => {
    for (const id of componentIds) expect(findStepForComponent(id)).not.toBe(-1)
  })
})

describe('login example code', () => {
  const files = login.codeFiles ?? []

  it('has one file for every component on the diagram', () => {
    for (const id of componentIds) {
      expect(files.filter((file) => file.component === id)).toHaveLength(1)
    }
  })

  it.each(WALKTHROUGH_STEPS.map((step) => [step.id, step] as const))(
    'step %s only highlights lines that exist, in files used by the step',
    (_, step) => {
      const highlights = login.steps[step.id].code ?? {}
      for (const [componentId, needles] of Object.entries(highlights)) {
        expect(step.components).toContain(componentId)
        const file = files.find((candidate) => candidate.component === componentId)!
        for (const needle of needles ?? []) {
          expect({ needle, found: matchLines(file.code, [needle]).size > 0 }).toEqual({ needle, found: true })
        }
      }
      // The step's main file always has something highlighted.
      expect(highlights[step.focus]?.length ?? 0).toBeGreaterThan(0)
    },
  )
})

function codePanel() {
  return screen.getByRole('region', { name: /the code/i })
}

function highlightedLines() {
  return Array.from(codePanel().querySelectorAll('[data-highlighted]')).map((line) => line.textContent ?? '')
}

describe('WalkthroughPage', () => {
  it('starts on step 1 of the CA cycle with the View and Controller highlighted', () => {
    render(<WalkthroughPage />)

    expect(stepHeading()).toHaveTextContent(caCycle.steps.view.title)
    expect(isNodeActive('View')).toBe(true)
    expect(isNodeActive('Controller')).toBe(true)
    expect(isNodeActive('Presenter')).toBe(false)
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled()
  })

  it('moves between steps with the buttons and the arrow keys', () => {
    render(<WalkthroughPage />)

    fireEvent.click(screen.getByRole('button', { name: /next/i }))
    expect(stepHeading()).toHaveTextContent(caCycle.steps.controller.title)

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(stepHeading()).toHaveTextContent(caCycle.steps['input-boundary'].title)

    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    fireEvent.click(screen.getByRole('button', { name: /previous/i }))
    expect(stepHeading()).toHaveTextContent(caCycle.steps.view.title)

    fireEvent.keyDown(window, { key: 'End' })
    expect(stepHeading()).toHaveTextContent(caCycle.steps['view-update'].title)
    expect(screen.getByRole('button', { name: /^next/i })).toBeDisabled()
  })

  it('switches to the bank transfer example and starts it from step 1', () => {
    render(<WalkthroughPage />)
    fireEvent.click(screen.getByRole('button', { name: /next/i }))

    fireEvent.click(screen.getByRole('button', { name: bankTransfer.label }))

    expect(stepHeading()).toHaveTextContent(bankTransfer.steps.view.title)
    expect(screen.getByRole('button', { name: bankTransfer.label })).toHaveAttribute('aria-pressed', 'true')
    expect(window.location.search).toBe('?example=bank-transfer&step=1')
  })

  it('jumps to the step about a component when it is clicked', () => {
    render(<WalkthroughPage />)

    fireEvent.click(screen.getByRole('button', { name: /^Presenter:/ }))

    expect(stepHeading()).toHaveTextContent(caCycle.steps.presenter.title)
    expect(isNodeActive('OutputBoundary')).toBe(true)
  })

  it('jumps to a step from the step list', () => {
    render(<WalkthroughPage />)
    const stepList = screen.getByRole('navigation', { name: /all steps/i })

    fireEvent.click(within(stepList).getByRole('button', { name: caCycle.steps.logic.title }))

    expect(stepHeading()).toHaveTextContent(caCycle.steps.logic.title)
    expect(isNodeActive('Entities')).toBe(true)
  })

  it('opens the example and step given in the URL', () => {
    window.history.replaceState(null, '', '/walkthrough?example=bank-transfer&step=4')
    render(<WalkthroughPage />)

    expect(stepHeading()).toHaveTextContent(bankTransfer.steps.load.title)
  })

  it('auto-plays to the last step and then stops', () => {
    jest.useFakeTimers()
    render(<WalkthroughPage />)

    fireEvent.click(screen.getByRole('button', { name: 'Play' }))
    act(() => {
      jest.advanceTimersByTime(stepDurationMs(WALKTHROUGH_STEPS[0]))
    })
    expect(stepHeading()).toHaveTextContent(caCycle.steps.controller.title)

    for (const step of WALKTHROUGH_STEPS.slice(1)) {
      act(() => {
        jest.advanceTimersByTime(stepDurationMs(step))
      })
    }
    expect(stepHeading()).toHaveTextContent(caCycle.steps['view-update'].title)
    expect(screen.getByRole('button', { name: /replay from the start/i })).toBeInTheDocument()
  })

  it('stays on a step long enough to watch its whole data flow', () => {
    for (const step of WALKTHROUGH_STEPS) {
      expect(stepDurationMs(step)).toBeGreaterThanOrEqual(step.flows.length * 900 + 1200)
    }
  })

  it('animates the data of the current step along its arrows, labelled in the example\'s words', () => {
    window.history.replaceState(null, '', '/walkthrough?example=login&step=2')
    render(<WalkthroughPage />)

    const flow = screen.getByTestId('data-flow')
    const labels = Array.from(flow.querySelectorAll('[data-label]')).map((leg) => leg.getAttribute('data-label'))
    expect(labels).toEqual(['LoginInputData'])

    fireEvent.click(screen.getByRole('button', { name: /hide the data animation/i }))
    expect(screen.queryByTestId('data-flow')).not.toBeInTheDocument()
  })

  it('shows no code for the CA cycle, but offers the Log in example', () => {
    render(<WalkthroughPage />)
    expect(screen.queryByRole('region', { name: /the code/i })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /show the log in example/i }))

    expect(stepHeading()).toHaveTextContent(login.steps.view.title)
    expect(codePanel()).toBeInTheDocument()
  })

  it('shows the code for each step of the Log in example, main file first', () => {
    window.history.replaceState(null, '', '/walkthrough?example=login&step=5')
    render(<WalkthroughPage />)

    const tabs = within(codePanel()).getAllByRole('tab')
    expect(tabs.map((tab) => tab.textContent)).toEqual(['User.java', 'LoginInteractor.java'])
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    expect(highlightedLines().join('\n')).toMatch(/passwordMatches/)

    fireEvent.click(tabs[1])
    expect(highlightedLines().join('\n')).toMatch(/user\.passwordMatches\(password\)/)

    // The next step starts on its own main file again.
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(within(codePanel()).getByRole('tab', { selected: true })).toHaveTextContent('FileUserDataAccessObject.java')
  })

  it('opens any file from the file tree and from the class chips', () => {
    window.history.replaceState(null, '', '/walkthrough?example=login&step=1')
    render(<WalkthroughPage />)

    fireEvent.click(within(codePanel()).getByRole('button', { name: 'Main.java' }))
    expect(within(codePanel()).getByText(/is not used in step 1/i)).toBeInTheDocument()
    expect(highlightedLines()).toHaveLength(0)

    fireEvent.click(screen.getByRole('button', { name: 'Show the code for LoginController' }))
    expect(within(codePanel()).getByRole('tab', { selected: true })).toHaveTextContent('LoginController.java')
  })
})
