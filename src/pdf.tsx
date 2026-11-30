import { useEffect, useRef, useState } from 'react'
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = worker
export default function Pdf({ url }: { url: string }) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [page, setPage] = useState(1)
  const [zoom, setZoom] = useState(1.15)
  const [error, setError] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const task = getDocument({ url })
    let active = true
    task.promise
      .then((result) => {
        if (active) setDoc(result)
      })
      .catch(() => {
        if (active) setError('The PDF could not be opened.')
      })
    return () => {
      active = false
      void task.destroy().catch(() => undefined)
    }
  }, [url])
  useEffect(() => {
    if (!doc || !canvas.current) return
    let active = true
    let cancel: (() => void) | undefined
    const surface = canvas.current
    void doc
      .getPage(page)
      .then((item) => {
        if (!active) return
        const viewport = item.getViewport({ scale: zoom })
        surface.width = viewport.width
        surface.height = viewport.height
        const task = item.render({ canvas: surface, viewport })
        cancel = () => task.cancel()
        return task.promise
      })
      .catch(() => {
        if (active) setError('The PDF page could not be rendered.')
      })
    return () => {
      active = false
      cancel?.()
    }
  }, [doc, page, zoom])
  return (
    <section className="section">
      <h2>PDF documentation</h2>
      <div className="actions">
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Previous
        </button>
        <span>
          Page {page} / {doc?.numPages ?? '—'}
        </span>
        <button disabled={!doc || page >= doc.numPages} onClick={() => setPage((p) => p + 1)}>
          Next
        </button>
        <button onClick={() => setZoom((z) => Math.max(0.4, z - 0.25))}>Zoom out</button>
        <button onClick={() => setZoom((z) => Math.min(4, z + 0.25))}>Zoom in</button>
        <a href={url} download>
          Download PDF
        </a>
      </div>
      {error ? <p role="alert">{error}</p> : !doc ? <p role="status">Opening PDF…</p> : null}
      <div className="pdf-scroll">
        <canvas ref={canvas} aria-label="PDF document page" />
      </div>
    </section>
  )
}
