import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import './App.css'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import GooglePopupCallback from './pages/GooglePopupCallback'
import AuthModal from './components/AuthModal'
import ResetPassword from './pages/ResetPassword'

const App = () => {
  return (
    <div className='relative min-h-screen'>
      <Routes>
        <Route
          path='/'
          element={
            <Home />
          }
        />
        <Route
          path='/about'
          element={
            <h1 className='font-akira text-4xl font-bold text-indigo-950'>
              About Page
            </h1>
          }
        />
        <Route
          path='/how-it-works'
          element={
            <h1 className='font-akira text-4xl font-bold text-indigo-950'>
              How It Works Page
            </h1>
          }
        />
        <Route
          path='/services'
          element={
            <h1 className='font-akira text-4xl font-bold text-indigo-950'>
              Services Page
            </h1>
          }
        />
        <Route path='/signin' element={<SignIn />} />
        <Route
          path='/dashboard'
          element={
            <h1 className='font-akira text-4xl font-bold text-indigo-950'>
              Dashboard Page
            </h1>
          }
        />
        <Route path='/signup' element={<SignUp />} />
        <Route path='/reset-password' element={<ResetPassword />} />
        <Route path='/google-popup-callback' element={<GooglePopupCallback />} />
        <Route path='*' element={<Home />} />
      </Routes>
      <AuthModal />
    </div>
  )
}

export default App
