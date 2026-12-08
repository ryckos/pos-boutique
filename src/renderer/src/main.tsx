import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app/App'
import { installerChiffresDouchette } from './lib/douchette'
import { installerRefusRafale } from './lib/rafale'
import './ui/styles.css'

installerChiffresDouchette()
installerRefusRafale()

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
