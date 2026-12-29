import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import '@fontsource/archivo-black'
import '@fontsource/work-sans/400.css'
import '@fontsource/work-sans/600.css'
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import '@fontsource/work-sans/700.css'

const queryClient = new QueryClient()
createRoot(document.getElementById('root')!).render(
  <StrictMode>
   <QueryClientProvider client={queryClient}>
       <App />
   </QueryClientProvider>
  </StrictMode>,
)
