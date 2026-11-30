import { useQuery } from '@tanstack/react-query'
import { cmsSchemas, type CmsKind, type CmsValue } from '@sirtrux/contracts/cms'
import { supabase, configError } from './repository'

export function useCms<K extends CmsKind>(kind: K) {
  return useQuery({
    queryKey: ['published-cms', kind],
    staleTime: 0,
    refetchInterval: 30000,
    queryFn: async (): Promise<CmsValue<K>[]> => {
      if (configError) throw new Error(configError)
      let records: unknown[] = []
      if (supabase) {
        const { data, error } = await supabase.from('cms_published').select('content').eq('kind', kind)
        if (error) throw error
        records = data.map((row) => row.content)
      } else if (import.meta.env.DEV) {
        const response = await fetch('/__sirtrux/cms/' + kind)
        if (!response.ok) throw new Error('Published content is unavailable.')
        records = await response.json()
      }
      return records.flatMap((record) => {
        const result = cmsSchemas[kind].safeParse(record)
        return result.success ? [result.data as CmsValue<K>] : []
      })
    },
  })
}
export const useWebsite = () => useCms('website').data?.[0]

export function useMediaUrl(path?: string) {
  const { data } = useQuery({
    queryKey: ['cms-media-url', path],
    enabled: !!path,
    staleTime: 240000,
    refetchInterval: 240000,
    queryFn: async () => {
      if (!path) return undefined
      if (!supabase) return '/__sirtrux/asset/' + path
      const { data, error } = await supabase.storage
        .from('portfolio-visualizations')
        .createSignedUrl(path, 300)
      if (error) throw error
      return data.signedUrl
    },
  })
  return data
}
