import { Component, lazy, Suspense, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Shell, NotFound } from './shell'
import '@fontsource-variable/inter'
import '@fontsource/ibm-plex-mono/400.css'
import './style.css'
import './experience.css'
import './direction-d.css'
import './portfolio.css'
import './atelier.css'
import './review.css'

const Home = lazy(() => import('./home'))
const Gallery = lazy(() => import('./gallery'))
const Detail = lazy(() => import('./detail'))
const Workspace = lazy(() => import('./workspace'))
const LabEntry = lazy(() => import('./independent-lab'))
const Info = lazy(() => import('./info'))
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 60_000 } } })

if (import.meta.env.DEV && import.meta.hot && (import.meta.env.VITE_DATA_MODE || 'local') === 'local') {
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['published-projects'] })
  import.meta.hot.on('sirtrux:published', refresh)
  import.meta.hot.dispose(() => import.meta.hot?.off('sirtrux:published', refresh))
}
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
          <section className="wrap page">
            <h1>Something went wrong</h1>
            <Link to="/">Return home</Link>
          </section>
        ))
      : this.props.children
  }
}
function App() {
  const { pathname } = useLocation()
  return (
    <Boundary key={pathname}>
      <Suspense
        fallback={
          <p className="wrap page" role="status">
            Loading page…
          </p>
        }
      >
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<Home />} />
            <Route path="projects" element={<Gallery />} />
            <Route path="projects/:slug" element={<Detail />} />
            <Route path="lab" element={<Gallery lab />} />
            <Route path="lab/entries/:slug" element={<LabEntry />} />
            <Route path="lab/:slug" element={<Workspace lab />} />
            <Route path="workspace/:slug" element={<Workspace />} />
            {['sirtrux', 'benchmarks', 'about', 'contact', 'unauthorized'].map((path) => (
              <Route key={path} path={path} element={<Info page={path} />} />
            ))}

            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </Boundary>
  )
}
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </QueryClientProvider>,
)
