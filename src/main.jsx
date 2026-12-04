import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { ThemeProvider } from './app/providers/ThemeProvider.jsx'
import { RolePreviewProvider } from './app/providers/RolePreviewProvider.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename="/college-workspace">
      <ThemeProvider>
        <RolePreviewProvider>
          <App />
        </RolePreviewProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
)
