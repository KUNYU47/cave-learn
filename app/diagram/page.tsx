// app/diagram/page.tsx — Diagram page (route: /diagram)
// Two-column layout: CADiagram + DiagramLegend on the left, ComponentSidebar on the right.
// Owns selectedId state and passes it down to both children.

'use client'

import { useRef, useState } from 'react'
import CADiagram from '@/components/diagram/CADiagram'
import ComponentSidebar from '@/components/diagram/ComponentSidebar'
import Paper from '@mui/material/Paper'
import { asset } from '@/lib/asset'
import styles from './page.module.css'

export default function DiagramPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const sidebarRef = useRef<HTMLDivElement>(null)

  // On narrow screens the sidebar sits below the diagram, so bring it into
  // view when a component is picked; otherwise the tap seems to do nothing.
  const selectComponent = (id: string | null) => {
    setSelectedId(id)
    if (!id || !window.matchMedia?.('(max-width: 899px)').matches) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    sidebarRef.current?.scrollIntoView?.({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }

  return <main className={`page-shell ${styles.container}`}>
      {/* Left: diagram + legend */}
      <div className={styles.leftCol}>
        <p className={`text-eyebrow ${styles.eyebrow}`}>DIAGRAM · COMPONENTS & LAYERS</p>
        <h1 className={`text-h1 ${styles.heading}`}>Click any component to learn what it does.</h1>
        <p className={`text-body ${styles.scrollHint}`}>Swipe sideways to see the whole diagram.</p>
        <Paper elevation={4} className={styles.diagramPaper}>
          <div className={styles.diagramWrap}>
            <CADiagram selectedId={selectedId} onSelect={selectComponent} />
          </div>
          <img src={asset('/Legend.svg')} alt="Diagram legend" className={styles.legend} />
        </Paper>
      </div>

      {/* Right: component sidebar */}
      <div className={styles.sidebar} ref={sidebarRef}>
        <Paper elevation={0} className={styles.sidebarPaper}>
          <ComponentSidebar selectedId={selectedId} />
        </Paper>
      </div>
  </main>
}
