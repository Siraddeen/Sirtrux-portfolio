import { useQuery } from '@tanstack/react-query'
import { createClient } from '@supabase/supabase-js'
import { localProjects, projectSchema } from './data'

const mode = import.meta.env.VITE_DATA_MODE || 'local'
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const configError = !['local', 'supabase'].includes(mode)
  ? 'Invalid VITE_DATA_MODE.'
  : mode === 'supabase' && (!/^https?:\/\//.test(url ?? '') || !/^sb_publishable_/.test(key ?? ''))
    ? 'Supabase mode requires the project URL and a publishable key.'
    : ''
export const supabase = mode === 'supabase' && !configError ? createClient(url, key) : null
export const projectsKey = ['published-projects'] as const
export function useProjects() {
  return useQuery({
    queryKey: projectsKey,
    initialData: !supabase && !configError ? localProjects : undefined,
    queryFn: async () => {
      if (configError) throw new Error(configError)
      if (!supabase) return localProjects
      const { data, error } = await supabase.from('projects').select('content').eq('status', 'published')
      if (error) throw error
      return projectSchema.array().parse(data.map((row) => row.content))
    },
  })
}
