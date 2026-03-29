import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { EconomyProvider } from './context/EconomyContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <EconomyProvider>
      <App />
    </EconomyProvider>
  </React.StrictMode>,
)
