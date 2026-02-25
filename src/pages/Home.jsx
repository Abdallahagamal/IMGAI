import React, { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import bgImage from '../assets/Images/bgblur.png'
import co1 from '../assets/Images/co1.png'
import co2 from '../assets/Images/co2.png'
import ScrollingLogos from '../components/ScrollingLogos'
import Navbar from '../components/Navbar'
import ExtractService from '../components/ExtractService'
const Home = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const extractServiceRef = useRef(null)
  const SCROLL_OFFSET = -70
  const SCROLL_BEHAVIOR = 'smooth'

  useEffect(() => {
    if (!location.state?.showLoginToast) return

    const toastId = location.state?.loginToastId || 'login-toast-default'
    const consumedId = sessionStorage.getItem('lastLoginToastId')
    if (consumedId === toastId) {
      navigate(location.pathname, { replace: true, state: {} })
      return
    }

    toast.success('Signed in successfully', { duration: 2200 })
    sessionStorage.setItem('lastLoginToastId', toastId)
    navigate(location.pathname, { replace: true, state: {} })
  }, [location.pathname, location.state, navigate])

  const handleGetStarted = () => {
    if (!extractServiceRef.current) return
    const sectionTop = extractServiceRef.current.getBoundingClientRect().top + window.pageYOffset
    window.scrollTo({
      top: Math.max(0, sectionTop + SCROLL_OFFSET),
      behavior: SCROLL_BEHAVIOR,
    })
  }

  return (
    <div className='relative min-h-screen'>
       <Navbar />

      <section className='relative min-h-screen overflow-hidden'>
        <img className='absolute inset-0 h-full w-full object-cover' src={bgImage} alt='Hero Image' />
        <div className='relative z-10 flex min-h-screen flex-col items-center justify-center text-center px-6 sm:px-10'>

        <h1 className='font-akira-bold text-white mb-4 text-4xl sm:text-5xl md:text-6xl lg:text-7xl max-w-4xl'>
          Where Imaginat-ion Meets <br/><span className='font-akira-outline'>Infinity</span>
        </h1>
        
          <button onClick={handleGetStarted} className='font-raleway text-white bg-[#1A247B] py-3 px-10 sm:px-12 rounded-4xl cursor-pointer'>
            GET STARTED
          </button>
        </div>
        <div className='absolute bottom-6 left-0 z-10 w-full px-6 sm:bottom-8 sm:px-10'>
          <ScrollingLogos/>
        </div>
      </section>

      <div className='mt-8 sm:mt-20 relative z-10 px-6 sm:px-10 text-center h-200'>
        <img className='mx-auto mb-6 absolute top-15 right-15 w-1/4 sm:w-1/3 md:w-1/4 lg:w-1/4 object-cover' src={co1} alt='Feature Image' />
        <img className='mx-auto mb-6 absolute top-40 left-1 w-1/4 sm:w-1/3 md:w-1/4 lg:w-1/3 object-cover' src={co2} alt='Feature Image' />
        <div ref={extractServiceRef}>
          <ExtractService/>
        </div>

        <div className='relative z-40 mx-auto mt-12 mb-20 sm:mb-12 w-full max-w-5xl rounded-4xl border border-white/20 bg-[#090862]/10 px-6 py-7 text-left backdrop-blur-xs shadow-xl'>
          <h2 className='mb-2 text-2xl font-bold text-heading'>How to Use</h2>
          <p className='mb-5 text-sm text-gray-500'>Follow these steps to extract text from images and export it to Google Sheets.</p>
          <div className='grid gap-3 sm:grid-cols-2'>
            <div className='rounded-2xl border border-white/15 bg-white/10 p-4'>
              <p className='text-sm font-semibold text-heading'>1. Sign in</p>
              <p className='mt-1 text-xs text-gray-500'>Sign in first so upload, extraction, and Google actions are enabled.</p>
            </div>
            <div className='rounded-2xl border border-white/15 bg-white/10 p-4'>
              <p className='text-sm font-semibold text-heading'>2. Upload images</p>
              <p className='mt-1 text-xs text-gray-500'>Click Select Images and choose one or more image files with text.</p>
            </div>
            <div className='rounded-2xl border border-white/15 bg-white/10 p-4'>
              <p className='text-sm font-semibold text-heading'>3. Start extraction</p>
              <p className='mt-1 text-xs text-gray-500'>Press START to send images and view extracted JSON results.</p>
            </div>
            <div className='rounded-2xl border border-white/15 bg-white/10 p-4'>
              <p className='text-sm font-semibold text-heading'>4. Connect and export</p>
              <p className='mt-1 text-xs text-gray-500'>Connect Google Drive, then click Export to save the extracted data.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

  )
}

export default Home
