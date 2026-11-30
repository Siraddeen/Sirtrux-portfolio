import Markdown from 'react-markdown'
import { useState } from 'react'
import { useCms, useMediaUrl } from './cms'
import type { CmsValue } from '@sirtrux/contracts/cms'

function Document({ value }: { value: CmsValue<'document'> }) {
  const pdf = useMediaUrl(value.pdf)
  return (
    <article className="prose">
      <h3>{value.title}</h3>
      <Markdown skipHtml>{value.markdown}</Markdown>
      {pdf && <a href={pdf}>Open technical PDF</a>}
    </article>
  )
}
function Video({ value }: { value: CmsValue<'video'> }) {
  const [show, setShow] = useState(false)
  return (
    <article>
      <h3>{value.title}</h3>
      {value.description && <p>{value.description}</p>}
      {show ? (
        <iframe
          className="video"
          src={'https://www.youtube-nocookie.com/embed/' + value.youtube}
          title={value.title}
          allowFullScreen
        />
      ) : (
        <button className="button" onClick={() => setShow(true)}>
          Load {value.title}
        </button>
      )}
    </article>
  )
}
export default function CmsProjectContent({ slug }: { slug: string }) {
  const docs = useCms('document').data?.filter((item) => item.project === slug) ?? []
  const videos = useCms('video').data?.filter((item) => item.project === slug) ?? []
  return (
    <>
      {docs.length > 0 && (
        <section className="section">
          <h2>Published documentation</h2>
          {docs.map((value, i) => (
            <Document key={i} value={value} />
          ))}
        </section>
      )}
      {videos.length > 0 && (
        <section className="section">
          <h2>Published videos</h2>
          {videos.map((value, i) => (
            <Video key={i} value={value} />
          ))}
        </section>
      )}
    </>
  )
}
