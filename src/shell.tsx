import { Boxes, Menu, Moon, Sun, X } from 'lucide-react'
import { Boundary } from './boundary'
import { Suspense, useEffect, useState, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useWebsite } from './cms'
import { profile } from './data'

const nav = [
  ['Projects', '/projects'],
  ['Engineering Lab', '/lab'],
  ['Technology', '/sirtrux'],
  ['About', '/about'],
  ['Request a quote', '/contact'],
]
export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Sirtrux home">
      <span>
        <Boxes size={25} strokeWidth={1.4} />
      </span>
      <strong>
        SIRTRUX<small>ENGINEERING PORTFOLIO</small>
      </strong>
    </Link>
  )
}
export function Shell() {
  const site = useWebsite()
  const { pathname } = useLocation()
  const [menuPath, setMenuPath] = useState('')
  const menu = menuPath === pathname
  const setMenu = (open: boolean) => setMenuPath(open ? pathname : '')
  const toggle = useRef<HTMLButtonElement>(null)
  const [theme, setTheme] = useState(() => {
    let value: string | null
    try {
      value = localStorage.getItem('theme')
    } catch {
      return 'system'
    }
    return value === 'light' || value === 'dark' ? value : 'system'
  })
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const update = () => {
      document.documentElement.dataset.theme =
        theme === 'system' ? (media.matches ? 'dark' : 'light') : theme
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [theme])
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  useEffect(() => {
    if (!menu) return
    function close(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuPath('')
        toggle.current?.focus()
      }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [menu])
  const cycle = () => {
    const next =
      theme === 'system'
        ? document.documentElement.dataset.theme === 'dark'
          ? 'light'
          : 'dark'
        : theme === 'light'
          ? 'dark'
          : 'system'
    setTheme(next)
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Privacy settings can restrict persistence. Keep the active tab's preference.
    }
  }
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="mast">
        <div className="wrap mast-inner">
          <Brand />
          <nav id="primary-nav" aria-label="Main navigation" className={menu ? 'nav open' : 'nav'}>
            {nav.map(([label, path]) => (
              <NavLink key={path} to={path} onClick={() => setMenu(false)}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="mast-actions">
            <button
              className="icon"
              onClick={cycle}
              aria-label={'Theme: ' + theme + '. Switch theme'}
              title={'Theme: ' + theme}
            >
              {theme === 'light' ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button
              ref={toggle}
              aria-controls="primary-nav"
              className="icon menu"
              aria-expanded={menu}
              aria-label={menu ? 'Close menu' : 'Open menu'}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {import.meta.env.DEV && (import.meta.env.VITE_DATA_MODE || 'local') === 'local' && (
        <div className="local-notice">Local demonstration · This computer only</div>
      )}
      <main id="content" tabIndex={-1}>
        <Boundary key={pathname}>
          <Suspense
            fallback={
              <p className="wrap page" role="status">
                Loading page...
              </p>
            }
          >
            <Outlet />
          </Suspense>
        </Boundary>
      </main>
      <footer>
        <div className="wrap footer-inner">
          <Brand />
          <div className="footer-links">
            <Link to="/benchmarks">Benchmarks</Link>
            <a href={profile.github}>GitHub</a>
            <a href={profile.linkedin}>LinkedIn</a>
            <a href={profile.website}>Personal website</a>
            <a href={profile.portfolio}>Original portfolio</a>
            <Link to="/contact">Contact</Link>
          </div>
          <small>© {new Date().getFullYear()} R. Siraddeen</small>
        </div>
        {site?.footer && <p className="wrap">{site.footer}</p>}
      </footer>
    </>
  )
}
export function NotFound() {
  return (
    <section className="wrap page">
      <h1>Page not found</h1>
      <p>The requested page could not be found.</p>
      <Link className="button" to="/projects">
        Browse projects
      </Link>
    </section>
  )
}
export function LoadState({ error }: { error: boolean }) {
  return (
    <p className="wrap page" role={error ? 'alert' : 'status'}>
      {error ? 'Projects could not be loaded. Refresh to try again.' : 'Loading projects…'}
    </p>
  )
}
