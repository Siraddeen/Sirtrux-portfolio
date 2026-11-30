import { useMediaUrl } from './cms'
function GalleryImage({ path, index, title }: { path: string; index: number; title: string }) {
  const url = useMediaUrl(path)
  return url ? (
    <a href={url}>
      <img src={url} alt={title + ' engineering image ' + (index + 1)} loading="lazy" />
    </a>
  ) : null
}
export default function ProjectImages({ paths, title }: { paths: string[]; title: string }) {
  return (
    <section className="section">
      <h2>Engineering screenshots</h2>
      <div className="engineering-images">
        {paths.map((path, index) => (
          <GalleryImage key={path} path={path} index={index} title={title} />
        ))}
      </div>
    </section>
  )
}
