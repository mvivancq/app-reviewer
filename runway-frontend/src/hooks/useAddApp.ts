import { useMutation, useQueryClient } from '@tanstack/react-query'
import apiRunway from '../api/runway'
import type { CreateAppInput } from '../types/app'

export function useAddApp() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateAppInput) => apiRunway.addApp(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['apps'] })
      await queryClient.invalidateQueries({ queryKey: ['reviews'] })
    },
  })
}
