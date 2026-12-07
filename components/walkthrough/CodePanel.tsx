// components/walkthrough/CodePanel.tsx
// Shows the source code of a walkthrough example (only "Log in" has code).
//
// Left: the project's files, grouped by folder, so students see how a CA
//       project is organized (one folder per layer, then per use case).
// Right: one tab per file used in the current step, with the lines that
//        run in that step highlighted in the colour of the file's layer.
//
// The open file is owned by the page so the sidebar's class chips can open
// a file too. The page resets it to the step's main file on every step.

'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Paper from '@mui/material/Paper'
import { CA_COMPONENTS, CA_LAYERS } from '@/lib/ca-data'
import type { LayerId } from '@/lib/ca-data'
import type { CodeFile } from '@/lib/walkthrough-data'
import styles from './CodePanel.module.css'

const LAYER_COLOR_LIGHT: Record<LayerId, string> = {
  'frameworks-drivers':         'var(--color-layer-blue-light)',
  'interface-adapters':         'var(--color-layer-green-light)',
  'application-business-rules': 'var(--color-layer-pink-light)',
  'enterprise-business-rules':  'var(--color-layer-yellow-light)',
}

const NEUTRAL = { color: 'var(--color-text-faint)', text: 'var(--color-text-mute)', light: 'var(--color-surface2)', name: 'Wiring' }

/** Layer colours and name for a file; wiring code (no component) is neutral. */
function layerStyle(file: CodeFile) {
  const layerId = CA_COMPONENTS.find((c) => c.id === file.component)?.layer
  if (!layerId) return NEUTRAL
  const layer = CA_LAYERS[layerId]
  return { color: layer.colorHex, text: layer.textHex, light: LAYER_COLOR_LIGHT[layerId], name: layer.name }
}

function fileName(path: string) {
  return path.slice(path.lastIndexOf('/') + 1)
}

function folderOf(path: string) {
  const slash = path.lastIndexOf('/')
  return slash === -1 ? '' : path.slice(0, slash + 1)
}

/** Java source root, shown once above the packages instead of on every folder. */
const SOURCE_ROOT = 'src/main/java/'

function folderLabel(folder: string) {
  if (folder === '') return 'project root'
  return folder.startsWith(SOURCE_ROOT) ? folder.slice(SOURCE_ROOT.length) : folder
}

// ── Tiny syntax highlighter ─────────────────────────────────────
// Good enough for the short Java files we show; not a full lexer.
const JAVA_TOKEN =
  /(\/\/.*$|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*")|(@\w+)|\b(package|import|public|private|protected|class|interface|implements|extends|final|static|void|new|return|if|else|for|throws|boolean|int|this|null|true|false)\b|\b([A-Z]\w*)\b/g

const TOKEN_CLASS = [styles.comment, styles.string, styles.annotation, styles.keyword, styles.type]

function highlightJava(line: string) {
  const parts: React.ReactNode[] = []
  let last = 0
  for (const match of line.matchAll(JAVA_TOKEN)) {
    const index = match.index ?? 0
    if (index > last) parts.push(line.slice(last, index))
    const group = match.slice(1).findIndex((value) => value !== undefined)
    parts.push(
      <span key={index} className={TOKEN_CLASS[group]}>
        {match[0]}
      </span>,
    )
    last = index + match[0].length
  }
  if (last < line.length) parts.push(line.slice(last))
  return parts
}

function renderLine(file: CodeFile, line: string, lineIndex: number) {
  if (file.language === 'csv') return lineIndex === 0 ? <span className={styles.keyword}>{line}</span> : line
  return highlightJava(line)
}

/** Indexes of the lines that contain one of `needles`. */
export function matchLines(code: string, needles: readonly string[] = []) {
  const lines = code.replace(/\n$/, '').split('\n')
  return new Set(lines.flatMap((line, index) => (needles.some((needle) => line.includes(needle)) ? [index] : [])))
}

interface CodePanelProps {
  /** Every file of the example (the file tree). */
  files: CodeFile[]
  /** Files used in the current step, main file first (the tabs). */
  stepFiles: CodeFile[]
  openPath: string
  onOpen: (path: string) => void
  /** Lines to highlight, per component id. */
  highlights: Partial<Record<string, string[]>>
  stepNumber: number
}

export default function CodePanel({ files, stepFiles, openPath, onOpen, highlights, stepNumber }: CodePanelProps) {
  const openFile = files.find((file) => file.path === openPath) ?? stepFiles[0] ?? files[0]
  const lines = useMemo(() => openFile.code.replace(/\n$/, '').split('\n'), [openFile])
  const highlighted = useMemo(
    () => matchLines(openFile.code, openFile.component ? highlights[openFile.component] : []),
    [openFile, highlights],
  )
  const stepPaths = new Set(stepFiles.map((file) => file.path))
  const isOutsideStep = !stepPaths.has(openFile.path)
  const layer = layerStyle(openFile)

  // Files grouped by folder, folders sorted, root files (users.csv) last.
  const folders = useMemo(() => {
    const groups = new Map<string, CodeFile[]>()
    for (const file of [...files].sort((a, b) => a.path.localeCompare(b.path))) {
      const folder = folderOf(file.path)
      groups.set(folder, [...(groups.get(folder) ?? []), file])
    }
    return [...groups.entries()].sort(([a], [b]) => (a === '' ? 1 : b === '' ? -1 : a.localeCompare(b)))
  }, [files])

  // Scroll the code so the first highlighted line is in view.
  const codeRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const container = codeRef.current
    if (!container) return
    const first = container.querySelector<HTMLElement>('[data-highlighted]')
    container.scrollTop = first ? Math.max(first.offsetTop - 48, 0) : 0
  }, [openFile, highlighted])

  // The file tree sits beside the code on wide screens. On narrow ones it
  // would push the code far down, so it starts collapsed there.
  const [isTreeOpen, setIsTreeOpen] = useState(true)
  useEffect(() => {
    if (window.matchMedia && !window.matchMedia('(min-width: 1200px)').matches) setIsTreeOpen(false)
  }, [])

  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(timer)
  }, [copied])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(openFile.code)
      setCopied(true)
    } catch {
      // Clipboard can be blocked (e.g. insecure context); nothing else to do.
    }
  }

  return (
    <Paper component="section" id="code" elevation={4} className={styles.panel} aria-labelledby="code-panel-title">
      <header className={styles.header}>
        <p id="code-panel-title" className="text-eyebrow">THE CODE · STEP {stepNumber}</p>
        <p className={styles.headerHint}>
          Tabs are the files used in this step. Highlighted lines are the ones that run.
        </p>
      </header>

      <div className={styles.body}>
        {/* File tree: how the project is organized */}
        <details
          className={styles.tree}
          open={isTreeOpen}
          onToggle={(event) => setIsTreeOpen((event.currentTarget as HTMLDetailsElement).open)}
        >
          <summary className={styles.treeSummary}>Project files ({files.length})</summary>
          {files.some((file) => file.path.startsWith(SOURCE_ROOT)) && (
            <p className={styles.sourceRoot}>{SOURCE_ROOT}</p>
          )}
          <ul className={styles.folderList}>
            {folders.map(([folder, folderFiles]) => (
              <li key={folder || 'root'}>
                <span className={styles.folderName}>{folderLabel(folder)}</span>
                <ul className={styles.fileList}>
                  {folderFiles.map((file) => {
                    const fileLayer = layerStyle(file)
                    const state =
                      file.path === openFile.path ? styles.fileOpen : stepPaths.has(file.path) ? styles.fileInStep : ''
                    return (
                      <li key={file.path}>
                        <button
                          type="button"
                          className={`${styles.fileButton} ${state}`}
                          onClick={() => onOpen(file.path)}
                          aria-current={file.path === openFile.path ? 'true' : undefined}
                          title={`${fileLayer.name}${stepPaths.has(file.path) ? ' · used in this step' : ''}`}
                        >
                          <span className={styles.fileDot} style={{ backgroundColor: fileLayer.color }} aria-hidden />
                          {fileName(file.path)}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </li>
            ))}
          </ul>
        </details>

        <div className={styles.editor}>
          <div className={styles.tabs} role="tablist" aria-label="Files used in this step">
            {stepFiles.map((file) => (
              <button
                key={file.path}
                type="button"
                role="tab"
                aria-selected={file.path === openFile.path}
                aria-controls="code-panel-code"
                className={`${styles.tab} ${file.path === openFile.path ? styles.tabActive : ''}`}
                style={{ '--layer-color': layerStyle(file).color } as React.CSSProperties}
                onClick={() => onOpen(file.path)}
              >
                <span className={styles.fileDot} style={{ backgroundColor: layerStyle(file).color }} aria-hidden />
                {fileName(file.path)}
              </button>
            ))}
          </div>

          <div className={styles.pathBar}>
            <span className={styles.path}>
              <span className={styles.pathFolder}>{folderOf(openFile.path)}</span>
              <span className={styles.pathFile}>{fileName(openFile.path)}</span>
            </span>
            <span className={styles.layerTag} style={{ color: layer.text }}>
              {layer.name}
            </span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={copy}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          {isOutsideStep && (
            <p className={styles.outsideNote}>This file is not used in step {stepNumber}. Nothing is highlighted.</p>
          )}

          <div
            id="code-panel-code"
            ref={codeRef}
            role="tabpanel"
            tabIndex={0}
            aria-label={`${fileName(openFile.path)} source`}
            className={styles.code}
            style={{ '--layer-color': layer.color, '--layer-light': layer.light } as React.CSSProperties}
          >
            <pre>
              {lines.map((line, index) => (
                <div
                  key={index}
                  className={`${styles.line} ${highlighted.has(index) ? styles.lineHighlighted : ''}`}
                  data-highlighted={highlighted.has(index) ? '' : undefined}
                >
                  <span className={styles.lineNumber} aria-hidden>
                    {index + 1}
                  </span>
                  <code>{renderLine(openFile, line, index)}</code>
                </div>
              ))}
            </pre>
          </div>
        </div>
      </div>
    </Paper>
  )
}
