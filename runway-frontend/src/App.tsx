import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { queryClient } from './lib/query-client'
import { AboutPage } from './pages/AboutPage'
import { ReviewsPage } from './pages/ReviewsPage'
import { SyncedAppsPage } from './pages/SyncedAppsPage'

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: '/',
        element: <ReviewsPage />,
      },
      {
        path: '/synced-apps',
        element: <SyncedAppsPage />,
      },
      {
        path: '/about',
        element: <AboutPage />,
      },
    ],
  },
])

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}

export default App
