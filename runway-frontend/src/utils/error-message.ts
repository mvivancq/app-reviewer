import type { AxiosError } from 'axios'

interface ApiErrorBody {
  error?: string
}

export function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'isAxiosError' in error) {
    const axiosError = error as AxiosError<ApiErrorBody>
    const apiMessage = axiosError.response?.data?.error
    if (apiMessage) return apiMessage
    if (axiosError.message) return axiosError.message
  }

  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error
  return 'Unknown error'
}
