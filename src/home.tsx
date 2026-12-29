import { NativeStudy } from './evidence'
import { useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import PlateStudy from './plate-study'
import type { Project } from './data'
import { Link } from 'react-router-dom'
import { rankProject, usePreview } from './cards'
import { useMediaUrl, useWebsite } from './cms'
import { useProjects } from './repository'
import { LoadState } from './shell'

function Study({ p, index }: { p: Project; index: number }) {
  const image = usePreview(p)
  return (
    <Link className="folio" to={'/projects/' + p.slug}>
      {image && <img className={p.fixture ? 'demo-art' : undefined} loading="lazy" src={image} alt="" />}
      <div>
        <small>
          0{index + 1} / {p.source === 'fixture' ? 'Procedural fixture' : p.software}
        </small>
        <h3>{p.title} ↗</h3>
        <p>{p.summary}</p>
      </div>
    </Link>
  )
}
export default function Home() {
  const { data, isError } = useProjects()

  const { hash } = useLocation()
  const site = useWebsite()
  const ordered = [...(data ?? [])].sort((a, b) => rankProject(b) - rankProject(a))
  const selected = site?.featuredProjects?.flatMap((slug) => ordered.filter((p) => p.slug === slug))
  const featured = (selected?.length ? selected : ordered).slice(0, 3)
  const hero = useMediaUrl(site?.heroImage)
  useEffect(() => {
    const originalTitle = document.title
    const meta = document.querySelector<HTMLMetaElement>('meta[name=description]')
    const originalDescription = meta?.content
    if (site?.seoTitle) document.title = site.seoTitle
    if (meta && site?.seoDescription) meta.content = site.seoDescription
    return () => {
      document.title = originalTitle
      if (meta && originalDescription !== undefined) meta.content = originalDescription
    }
  }, [site?.seoTitle, site?.seoDescription])
  return (
    <>
      <div className="atelier">
        <div className="wrap opening">
          <div className="statement">
            <p className="signature">{site?.heroSubtitle || 'R. Siraddeen   /   Mechanical CAD'}</p>
            <h1>
              {site?.heroTitle || (
                <>
                  Dimensioned drawings to <em>editable 3D.</em>
                </>
              )}
            </h1>
            <p>
              {site?.heroDescription ||
                'I build editable CATIA V5 parts from AutoCAD drawings and check the geometry against your dimensions.'}
            </p>
            <div className="actions">
              <Link className="button primary" to="/contact">
                Request a quote ↗
              </Link>
              <Link className="index-link" to="/projects">
                View projects →
              </Link>
            </div>
          </div>
          <PlateStudy key={hash} />
        </div>
      </div>
      <NativeStudy
        inCatalogue={
          !!data?.some((p) => p.source === 'approved' && p.slug === 'industrial-bearing-housing')
        }
      />{' '}
      <section className="wrap selection" id="featured">
        <header>
          <div>
            <p className="signature">Independent portfolio</p>
            <h2>Selected work</h2>
          </div>
          <Link className="index-link" to="/projects">
            All projects ↗
          </Link>
        </header>
        {hero && (
          <Link to="/projects">
            <img className="published-art" src={hero} alt="Featured engineering work" />
          </Link>
        )}
        {data ? (
          <div className="folios">
            {featured.map((p, index) => (
              <Study p={p} key={p.slug} index={index} />
            ))}
          </div>
        ) : (
          <LoadState error={isError} />
        )}
      </section>
      <section className="wrap method">
        <div>
          <p className="signature">Working together</p>
          <h2>Start with one part.</h2>
          <Link className="index-link" to="/contact">
            Discuss a paid pilot ↗
          </Link>
        </div>
        <ol>
          <li>
            01{' '}
            <div>
              <h3>Review the drawing</h3>
              <p>
                Send a non-confidential example. We’ll clarify units, critical dimensions and any missing
                views.
              </p>
            </div>
          </li>
          <li>
            02{' '}
            <div>
              <h3>Agree on the model</h3>
              <p>
                We’ll define the editable features, output files, fee and revision scope before work
                begins.
              </p>
            </div>
          </li>
          <li>
            03{' '}
            <div>
              <h3>Check the geometry</h3>
              <p>
                I compare the model with your reference dimensions and flag any assumptions for review.
              </p>
            </div>
          </li>
        </ol>
      </section>
      <div className="wrap links-out">
        <Link to="/lab">Engineering Lab ↗</Link>
        <Link to="/sirtrux">CAD automation ↗</Link>
        <Link to="/about">About Siraddeen ↗</Link>
      </div>
    </>
  )
}
