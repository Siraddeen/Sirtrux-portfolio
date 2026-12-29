import { useQuery } from '@tanstack/react-query'
import { createClient } from '@supabase/supabase-js'
import { assetFields } from '@sirtrux/contracts'
import { localProjects, projectSchema, type Project } from './data'

const mode = import.meta.env.VITE_DATA_MODE || 'local'
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const configError = !['local', 'supabase'].includes(mode)
  ? 'Invalid VITE_DATA_MODE.'
  : mode === 'supabase' && (!/^https?:\/\//.test(url ?? '') || !/^sb_publishable_/.test(key ?? ''))
    ? 'Supabase mode requires the project URL and a publishable key.'
    : ''
export const supabase =
  mode === 'supabase' && !configError
    ? createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      })
    : null
export const projectsKey = ['published-projects'] as const

const signatures = new Map<string, { url: string; refresh: number }>()

async function projectMedia(project: Project): Promise<Project> {
  const result = { ...project }
  await Promise.all(
    assetFields.map(async (field) => {
      const path = project.assets?.[field]
      if (!path) return
      if (!supabase) {
        result[field] = '/__sirtrux/asset/' + path
        return
      }
      const cached = signatures.get(path)
      if (cached && cached.refresh > Date.now()) {
        result[field] = cached.url
        return
      }
      const { data } = await supabase.storage.from('portfolio-visualizations').createSignedUrl(path, 300)
      if (data?.signedUrl) signatures.set(path, { url: data.signedUrl, refresh: Date.now() + 240000 })
      result[field] = data?.signedUrl
    }),
  )
  return result
}
export function useProjects() {
  return useQuery({
    queryKey: projectsKey,
    initialData: !import.meta.env.DEV && !supabase && !configError ? localProjects : undefined,
    staleTime: 0,
    refetchInterval: 30000,
    queryFn: async () => {
      if (configError) throw new Error(configError)
      if (!supabase) {
        if (!import.meta.env.DEV) return localProjects
        const response = await fetch('/__sirtrux/projects')
        if (!response.ok) throw new Error('Local project data is unavailable.')
        const records = projectSchema.array().parse(await response.json())
        return [
          ...(await Promise.all(records.map(projectMedia))),
          ...localProjects.filter((fixture) => !records.some((record) => record.slug === fixture.slug)),
        ]
      }
      const { data, error } = await supabase
        .from('projects')
        .select('content')
        .eq('status', 'published')
        .order('updated_at', { ascending: false })
        .order('slug', { ascending: true })
      if (error) throw error
      for (const [path, entry] of signatures) if (entry.refresh <= Date.now()) signatures.delete(path)
      return Promise.all(
        projectSchema
          .array()
          .parse(data.map((row) => row.content))
          .map(projectMedia),
      )
    },
  })
}
