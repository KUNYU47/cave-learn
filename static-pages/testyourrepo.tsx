// static-pages/testyourrepo.tsx
// Replaces app/testyourrepo/page.tsx in the GitHub Pages build only
// (see .github/workflows/deploy.yml). Pages serves static files, and
// "Test Your Repository" needs a server to run the CAVE analysis, so the
// static site explains how to use it locally instead.

export default function TestYourRepoPage() {
  return (
    <main className="page-shell">
      <section className="content-area">
        <h1 className="text-display">Test Your Repository</h1>
        <p className="text-body">
          Checking a repository needs a server to run the CAVE analysis, so it is not available on this
          static version of the site.
        </p>
        <p className="text-body">
          To try it, clone{' '}
          <a href="https://github.com/CA-Visualizer-for-Education/cave-learn">cave-learn</a>, run{' '}
          <code className="text-mono">npm install</code> and <code className="text-mono">npm run dev</code>, then open{' '}
          <code className="text-mono">http://localhost:3000/testyourrepo</code>.
        </p>
      </section>
    </main>
  )
}
