import type { Platform } from './app'

export interface Review {
  id: string
  appId: string
  platform: Platform
  content: string
  author: string
  score: number
  submittedAt: string
  fetchedAt: string
}

export interface ReviewQueryParams {
  username?: string
  reviewId?: string
  score?: number
}
