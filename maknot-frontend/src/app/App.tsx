import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {RouterProvider} from 'react-router-dom'

import {router} from '@/app/router/router'

// networkMode: offline requests fail with an error instead of waiting as "loading".
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {retry: false, networkMode: 'always'},
    mutations: {networkMode: 'always'},
  },
})

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
