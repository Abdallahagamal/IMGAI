import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './assets/input.css'
import 'flowbite'
import 'sonner/dist/styles.css'
import { AuthProvider } from "./context/AuthContext"
import { AuthModalProvider } from "./context/AuthModalContext"
import { ImageProvider } from "./context/ImageContext"
import { GoogleProvider } from "./context/GoogleContext"
import { Toaster } from './components/Toaster'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>        {/* 👈 moved here */}
      <AuthProvider>
        <AuthModalProvider>
          <ImageProvider>
            <GoogleProvider>
              <App />
              <Toaster theme='dark' richColors position='top-center' />
            </GoogleProvider>
          </ImageProvider>
        </AuthModalProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
)