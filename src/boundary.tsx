import { Component, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
export class Boundary extends Component<
  { children: ReactNode; fallback?: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed
      ? (this.props.fallback ?? (
          <section role="alert" className="wrap page recovery">
            <h1>This page could not open</h1>
            <p>Reload this address to try again, or use the navigation to continue browsing.</p>
            <div className="actions">
              <button className="button primary" onClick={() => window.location.reload()}>
                Reload this page
              </button>
              <Link to="/projects">Browse projects</Link>
            </div>
          </section>
        ))
      : this.props.children
  }
}
