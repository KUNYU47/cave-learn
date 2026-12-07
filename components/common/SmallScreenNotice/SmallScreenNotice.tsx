// components/common/SmallScreenNotice/SmallScreenNotice.tsx
// A banner shown only on narrow screens (CSS media query), for pages that
// need room to work, like the drag-and-drop exercises.

import Link from 'next/link'
import styles from './SmallScreenNotice.module.css'

export default function SmallScreenNotice({ children }: { children: React.ReactNode }) {
  return (
    <aside className={styles.notice} role="note">
      <p>{children}</p>
      <Link href="/walkthrough" className={styles.link}>
        Try the walkthrough instead <span aria-hidden>›</span>
      </Link>
    </aside>
  )
}
