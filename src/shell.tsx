import { Boxes, Menu, Moon, Sun, X } from 'lucide-react'
import { useEffect, useState } from 'react'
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
  const [menu, setMenu] = useState(false)
  const [theme, setTheme] = useState(() => {
    const value = localStorage.getItem('theme')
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
    window.scrollTo(0, 0)
  }, [pathname])
  const cycle = () => {
    const next =
      theme === 'system'
        ? document.documentElement.dataset.theme === 'dark'
          ? 'light'
          : 'dark'
        : theme === 'light'
          ? 'dark'
          : 'system'
    if (theme === 'system' && next === 'dark') {
      setTheme('dark')
      localStorage.setItem('theme', 'dark')
      return
    }
    setTheme(next)
    localStorage.setItem('theme', next)
  }
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="mast">
        <div className="wrap mast-inner">
          <Brand />
          <nav aria-label="Main navigation" className={menu ? 'nav open' : 'nav'}>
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
        <div
          style={{
            textAlign: 'center',
            font: '12px/26px var(--mono)',
            color: 'var(--cyan)',
            borderBottom: '1px solid var(--line)',
          }}
        >
          Local demonstration · This computer only
        </div>
      )}
      <main id="content">
        <Outlet />
      </main>
      <footer>
        <div className="wrap footer-inner">
          <Brand />
          <div className="footer-links">
            <Link to="/benchmarks">Benchmarks</Link>
            <a href={profile.github}>GitHub</a>
            <a href={profile.linkedin}>LinkedIn</a>
            <a href={profile.website}>Website</a>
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
