import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@services/siteLanguageService.ts';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import './main.css'
import './tailwind.css'
import App from './App.tsx'
import { GlobalProvider } from '@contexts/GlobalContext.tsx';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <GlobalProvider>
        <App />
      </GlobalProvider>
    </QueryClientProvider>
  </StrictMode>,
)
