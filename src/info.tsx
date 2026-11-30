import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Github, Linkedin, Mail, Play } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import CmsBenchmarks from './cms-benchmarks'
import { useCms, useWebsite } from './cms'
import { profile } from './data'
import { configError, supabase } from './repository'

export const benchmarkSchema = z.object({
  title: z.string().min(1),
  baseline: z.number().nonnegative(),
  automated: z.number().nonnegative(),
  unit: z.string().min(1),
  methodology: z.string().min(1),
  provenance: z.enum(['illustrative', 'recorded']),
})
const example = benchmarkSchema.parse({
  title: 'Example run comparison',
  baseline: 60,
  automated: 15,
  unit: 'min',
  methodology: 'Illustrative durations for showing how the dashboard compares like-for-like runs.',
  provenance: 'illustrative',
})
export default function Info({ page }: { page: string }) {
  const site = useWebsite()
  if (page === 'benchmarks') return <Benchmarks />
  if (page === 'sirtrux') return <Technology />
  if (page === 'contact')
    return (
      <section className="wrap page narrow">
        <p className="eyebrow">Contact</p>
        <h1>Get in touch</h1>
        <p className="lead">
          {site?.contactDescription ??
            'Contact R. Siraddeen about mechanical engineering, CAD automation, or software projects.'}
        </p>
        <div className="contact-links">
          <a className="button primary" href={'mailto:' + (site?.contactEmail ?? profile.email)}>
            <Mail size={18} />
            {site?.contactEmail ?? profile.email}
          </a>
          <a className="button" href={profile.linkedin}>
            <Linkedin size={18} />
            LinkedIn
          </a>
          <a className="button" href={profile.github}>
            <Github size={18} />
            GitHub
          </a>
        </div>
      </section>
    )
  if (page === 'unauthorized')
    return (
      <section className="wrap page">
        <h1>Access denied</h1>
        <p>An editor account is required.</p>
        <Link className="button" to="/admin/login">
          Sign in
        </Link>
      </section>
    )
  return (
    <section className="wrap page narrow">
      <p className="eyebrow">About</p>
      <h1>R. Siraddeen</h1>
      <p className="lead">
        {site?.about ??
          'I work across mechanical engineering and full-stack software development, with a focus on making CAD workflows easier to automate and engineering geometry easier to inspect.'}
      </p>
      <p>
        This portfolio brings engineering drawings, 3D models, assemblies, and mechanisms into the
        browser. The SIRTRUX CAD Agents demonstration shows the automation workflow in desktop CAD.
      </p>
      <div className="actions">
        <Link className="button primary" to="/projects">
          Browse engineering projects
        </Link>
        <Link className="button" to="/contact">
          Contact
        </Link>
      </div>
    </section>
  )
}
function Technology() {
  const [watch, setWatch] = useState(false)
  const site = useWebsite()
  return (
    <section className="wrap page">
      <div className="page-title">
        <p className="eyebrow">Technology</p>
        <h1>SIRTRUX CAD Agents</h1>
        <p className="lead">
          {site?.technologyDescription ??
            'AI-assisted geometry creation and assembly workflows for desktop CAD.'}
        </p>
      </div>
      <div className="process">
        {[
          ['Engineering intent', 'Start from design requirements and required geometry.'],
          ['Controlled CAD execution', 'Build geometry and assemblies in AutoCAD or CATIA.'],
          [
            'Review and export',
            'Review the CAD result and prepare approved geometry for web inspection.',
          ],
        ].map(([title, text]) => (
          <article key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <section className="section">
        <h2>CATIA assembly demonstration</h2>
        <p>See the public SIRTRUX CAD Automation walkthrough.</p>
        {watch ? (
          <iframe
            className="video"
            src={'https://www.youtube-nocookie.com/embed/' + profile.video + '?autoplay=1'}
            title="SIRTRUX CATIA assembly demonstration"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button className="button primary" onClick={() => setWatch(true)}>
            <Play size={17} /> Load demonstration
          </button>
        )}
        <p>
          <a href={'https://youtu.be/' + profile.video}>Watch on YouTube</a>
        </p>
      </section>
    </section>
  )
}
function Benchmarks() {
  const [illustrations, setIllustrations] = useState(false)
  const cms = useCms('benchmark').data
  const { data, isPending, isError } = useQuery({
    queryKey: ['benchmarks'],
    queryFn: async () => {
      if (configError) throw new Error(configError)
      if (!supabase) return []
      const { data, error } = await supabase
        .from('benchmarks')
        .select('content')
        .eq('status', 'published')
      if (error) throw error
      return benchmarkSchema.array().parse(data.map((row) => row.content))
    },
  })
  const records = [...(data ?? []), ...(illustrations ? [example] : [])]
  return (
    <section className="wrap page">
      <div className="page-title">
        <p className="eyebrow">Engineering performance</p>
        <h1>Benchmarks</h1>
        <p className="lead">
          Compare baseline and automated workflow timings with the measurement method attached.
        </p>
      </div>
      <label className="filter-checks">
        <input
          type="checkbox"
          checked={illustrations}
          onChange={(e) => setIllustrations(e.target.checked)}
        />{' '}
        Include illustrative data
      </label>
      {isError ? (
        <p role="alert">Benchmark records could not be loaded.</p>
      ) : isPending ? (
        <p role="status">Loading benchmarks…</p>
      ) : !data?.length && !cms?.length && !illustrations ? (
        <p className="empty">No recorded benchmark runs have been published.</p>
      ) : null}
      <CmsBenchmarks />
      {records.map((item, i) => (
        <article className="benchmark" key={i}>
          <p className="eyebrow">{item.provenance}</p>
          <h2>{item.title}</h2>
          <p>{item.methodology}</p>
          {[
            ['Baseline', item.baseline],
            ['Automated', item.automated],
          ].map(([label, value]) => (
            <div className="bar" key={label}>
              <span>{label}</span>
              <meter min="0" max={Math.max(1, item.baseline, item.automated)} value={Number(value)} />
              <strong>
                {value} {item.unit}
              </strong>
            </div>
          ))}
        </article>
      ))}
    </section>
  )
}
