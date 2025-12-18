import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './scss/index.scss'
import App from './App.tsx'
import { AppProvider } from "./contexts/app/AppProvider"
import {ChatProvider} from "./contexts/chat/ChatProvider.tsx";
import {BrowserRouter} from "react-router-dom";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
      <BrowserRouter>
      <AppProvider>
          <ChatProvider>
            <App />
          </ChatProvider>
      </AppProvider>
          </BrowserRouter>
  </StrictMode>,
)
