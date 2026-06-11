import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ToastProvider } from './components/toast'
import Layout from './components/Layout'
import DashboardPage from './pages/DashboardPage'
import LegsListPage from './pages/LegsListPage'
import LegDetailPage from './pages/LegDetailPage'
import LegFormPage from './pages/LegFormPage'
import HistoryPage from './pages/HistoryPage'
import MessagesPage from './pages/MessagesPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/legs" element={<LegsListPage />} />
            <Route path="/legs/new" element={<LegFormPage />} />
            <Route path="/legs/:legId" element={<LegDetailPage />} />
            <Route path="/legs/:legId/edit" element={<LegFormPage />} />
            <Route path="/legs/:legId/history" element={<HistoryPage />} />
            <Route path="/messages" element={<MessagesPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </ToastProvider>
    </QueryClientProvider>
  )
}
