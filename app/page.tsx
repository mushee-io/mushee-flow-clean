import Link from "next/link";

export default function HomePage() {
  return (
    <main className="shell">
      <div className="container">
        <nav className="nav">
          <div className="brand">Mushee <span>Flow</span></div>
          <div className="navLinks">
            <a href="https://x.com/mushee_io" target="_blank">X</a>
            <a href="https://mushee.xyz/" target="_blank">Website</a>
          </div>
        </nav>

        <section className="hero">
          <h1>Pay per AI action with a clean Yellow-native dashboard.</h1>
          <p>
            Mushee Flow lets users fund once, run AI actions instantly, and inspect settlement-style feedback in one clear,
            reviewer-friendly experience.
          </p>
          <div className="actions">
            <Link className="button primary" href="/demo">Launch demo</Link>
            <a className="button secondary" href="https://yellow.org/build" target="_blank">Yellow builder flow</a>
          </div>
        </section>

        <section className="grid3">
          <div className="card stat">
            <div className="label">Use case</div>
            <div className="value">AI</div>
            <div className="sub">Summarize, rewrite, and generate instantly.</div>
          </div>
          <div className="card stat">
            <div className="label">Asset</div>
            <div className="value">USDC</div>
            <div className="sub">Simple, stable pricing for user actions.</div>
          </div>
          <div className="card stat">
            <div className="label">Mode</div>
            <div className="value">Demo</div>
            <div className="sub">Ready to swap into real payment wiring later.</div>
          </div>
        </section>

        <div className="footer">Built for quick testing, clean deployment, and a straightforward Yellow accelerator story.</div>
      </div>
    </main>
  );
}
