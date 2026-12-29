import type { Project } from './data'

// Owner-featured native/published work precedes other published work;
// illustrative fixtures never displace real project records.
function projectTier(p: Project) {
  return (p.source === 'approved' ? 2 : 0) + Number(p.featured)
}

export function compareFeaturedProjects(a: Project, b: Project) {
  // Stable sorting keeps repository recency order for equal calendar dates.
  return projectTier(b) - projectTier(a) || b.date.localeCompare(a.date)
}

export function selectHomepageProjects(
  projects: readonly Project[],
  curatedSlugs: readonly string[] = [],
  limit = 3,
) {
  const ordered = [...projects].sort(compareFeaturedProjects)
  const bySlug = new Map(ordered.map((p) => [p.slug, p]))
  const featured = ordered.filter((p) => p.source === 'approved' && p.featured)
  // The Studio checkbox takes priority; existing Website Content selections
  // fill the remaining slots before other eligible catalogue entries.
  const curated = curatedSlugs.flatMap((slug) => {
    const project = bySlug.get(slug)
    return project ? [project] : []
  })
  return [...new Map([...featured, ...curated, ...ordered].map((p) => [p.slug, p])).values()].slice(
    0,
    limit,
  )
}
