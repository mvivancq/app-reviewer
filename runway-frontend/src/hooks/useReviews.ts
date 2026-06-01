import { useQuery } from '@tanstack/react-query'
import apiRunway from '../api/runway'
import type { ReviewQueryParams } from '../types/review'

export function useReviews(appId: string | null, filters: ReviewQueryParams) {
  return useQuery({
    queryKey: ['reviews', appId, filters],
    queryFn: () => apiRunway.getReviews(appId!, filters),
    enabled: Boolean(appId),
  })
}
