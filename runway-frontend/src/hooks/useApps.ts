import { useQuery } from '@tanstack/react-query'
import apiRunway from '../api/runway'

export function useApps() {
  return useQuery({
    queryKey: ['apps'],
    queryFn: () => apiRunway.getApps(),
  })
}
