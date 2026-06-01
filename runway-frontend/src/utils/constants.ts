export const constants = {
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001',
  },
  reviews: {
    /** Must match backend `RECENT_REVIEWS_WINDOW_HOURS` (sync retention). */
    recentWindow: {
      hours: 48,
    },
  },
} as const
