import { useEffect } from 'react'
import { Box, Braces, DraftingCompass, Layers, Move3d, ScanLine } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ProjectCard } from './cards'
import { useMediaUrl, useWebsite } from './cms'
import { useProjects } from './repository'
import { LoadState } from './shell'

const capabilities = [
  [DraftingCompass, 'Technical drafting'],
  [Box, 'Solid modeling'],
  [Layers, 'Mechanical assemblies'],
  [Braces, 'CAD automation'],
  [Move3d, 'Kinematic visualization'],
  [ScanLine, 'Engineering verification'],
] as const
export default function Home() {
  const { data, isError } = useProjects()
  const reduced = useReducedMotion()
  const site = useWebsite()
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
      <section className="hero">
        <div className="wrap hero-grid">
          <motion.div
            className="hero-copy"
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="eyebrow identity">
              <span /> R. Siraddeen · Mechanical & software engineering
            </p>
            {site?.heroSubtitle && <p className="eyebrow">{site.heroSubtitle}</p>}
            {site?.heroTitle ? (
              <h1>{site.heroTitle}</h1>
            ) : (
              <h1>
                Engineering beyond
                <br className="hero-break" /> conventional <em>design.</em>
              </h1>
            )}
            <p className="lead">
              {site?.heroDescription ?? (
                <>
                  Mechanical design, intelligent CAD automation, and interactive 3D. Explore the parts,
                  assemblies, and mechanisms behind SIRTRUX.
                </>
              )}
            </p>
            <div className="actions">
              <Link className="button primary" to="/projects">
                Explore Engineering Projects
              </Link>
              <Link className="button" to="/sirtrux">
                Discover SIRTRUX
              </Link>
            </div>
          </motion.div>
          {hero ? (
            <figure className="hero-figure">
              <img src={hero} alt="SIRTRUX engineering highlight" />
            </figure>
          ) : (
            <figure className="hero-figure">
              <div className="figure-top">
                <span>
                  <span className="live-dot" /> MODEL PREVIEW
                </span>
                <span>ISOMETRIC</span>
              </div>
              <Link className="hero-model" to="/workspace/slider-crank">
                <img
                  src="/renders/slider-crank.webp"
                  alt="Procedural slider-crank assembly with a copper crank, steel rod, and cylindrical piston"
                  fetchPriority="high"
                />
              </Link>
              <figcaption>
                <span>Slider-crank mechanism</span>
                <small>Procedural fixture</small>
              </figcaption>
            </figure>
          )}
        </div>
      </section>
      <div className="cap-strip">
        <div className="wrap cap-inner">
          {capabilities.map(([Icon, label]) => (
            <span key={label}>
              <Icon size={17} />
              {label}
            </span>
          ))}
        </div>
      </div>
      <section className="wrap section" id="featured">
        <div className="section-head">
          <div>
            <p className="eyebrow">Project gallery</p>
            <h2>Featured engineering work</h2>
          </div>
          <Link className="button" to="/projects">
            View all projects
          </Link>
        </div>
        {data ? (
          <div className="cards">
            {(site?.featuredProjects
              ? site.featuredProjects.flatMap((slug) => data.filter((p) => p.slug === slug))
              : data.filter((p) => p.featured)
            )
              .slice(0, 3)
              .map((p) => (
                <ProjectCard key={p.slug} project={p} />
              ))}
          </div>
        ) : (
          <LoadState error={isError} />
        )}
      </section>
      <section className="wrap section feature-band">
        <div>
          <p className="eyebrow">Interactive engineering</p>
          <h2>Get inside the assembly.</h2>
          <p className="lead">
            Select parts in the assembly tree, separate components with an exploded view, or scrub
            through the motion of the crank and piston.
          </p>
          <Link className="button primary" to="/lab">
            Open Engineering Lab
          </Link>
        </div>
        <img src="/renders/fastener.webp" alt="Fastener fixture preview" loading="lazy" />
      </section>
      <section className="wrap section feature-band plain">
        <div>
          <p className="eyebrow">CAD automation</p>
          <h2>From intent to geometry.</h2>
          <p className="lead">
            SIRTRUX CAD Agents connects AI-assisted workflows with controlled geometry creation in
            desktop CAD.
          </p>
          <Link className="button" to="/sirtrux">
            Explore the technology
          </Link>
        </div>
        <div>
          <h2>R. Siraddeen</h2>
          <p className="lead">
            Mechanical engineering and full-stack development, brought together through interactive tools
            and technical case studies.
          </p>
          <Link className="button" to="/about">
            About Siraddeen
          </Link>
        </div>
      </section>
    </>
  )
}
