// src/components/Navbar.js
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import bgImage from '../assets/Images/logo.png'
import { useAuth } from '../context/AuthContext'
import { useAuthModal } from '../context/AuthModalContext'
import { toast } from 'sonner'

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [avatarLoadError, setAvatarLoadError] = useState(false)
  const { user, logout, isAuthenticated } = useAuth()
  const { openSignIn, openSignUp } = useAuthModal()
  const isLoggedIn = isAuthenticated
  const profileImage = typeof user?.profileImage === 'string' ? user.profileImage.trim() : ''
  const hasProfileImage =
    profileImage &&
    profileImage.toLowerCase() !== 'null' &&
    profileImage.toLowerCase() !== 'undefined' &&
    !avatarLoadError

  useEffect(() => {
    setAvatarLoadError(false)
  }, [profileImage])

  const handleLogout = async () => {
    toast.success('Signed out successfully', { duration: 2200 })
    setIsUserMenuOpen(false)

    try {
      await logout()
    } catch {
    }
  }

  return (
    <div className='absolute z-50 top-0 left-0 w-full flex items-center justify-between py-4 px-6 sm:px-10 lg:px-20'>
      <img className='w-28 sm:w-32 lg:w-40 mt-4 sm:mt-6' src={bgImage} alt='Logo' />

      <nav className='absolute z-10 top-7 left-1/2 -translate-x-1/2 hidden md:flex gap-6 lg:gap-10 justify-center
      bg-white/10 backdrop-blur-sm py-3 px-10 lg:px-15 rounded-4xl shadow-md border border-white/10'>
        <Link className='text-[#C3C7DC] text-lg font-bold' to='/'>Home</Link>
        <Link className='text-[#8987A1] text-lg' to='/about'>About</Link>
        <Link className='text-[#8987A1] text-lg' to='/how-it-works'>How It Works</Link>
        <Link className='text-[#8987A1] text-lg' to='/services'>Services</Link>
      </nav>

      <div className='absolute z-10 hidden md:flex gap-2 top-7 right-6 lg:right-20'>
        {isLoggedIn ? (
          <div className='relative'>
            <button
              id='avatarButton'
              type='button'
              onClick={() => setIsUserMenuOpen((open) => !open)}
              aria-expanded={isUserMenuOpen}
              aria-controls='userDropdown'
              className='w-10 h-10 rounded-full overflow-hidden'
            >
              {hasProfileImage ? (
                <img
                  className='w-full h-full object-cover object-center cursor-pointer'
                  src={profileImage}
                  alt='User dropdown'
                  onError={() => setAvatarLoadError(true)}
                />
              ) : (
                <div className='relative w-full h-full overflow-hidden bg-gray-300 rounded-full cursor-pointer'>
                  <svg
                    className='absolute w-12 h-12 text-gray-500 -left-1'
                    fill='currentColor'
                    viewBox='0 0 20 20'
                    xmlns='http://www.w3.org/2000/svg'
                  >
                    <path
                      fillRule='evenodd'
                      d='M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z'
                      clipRule='evenodd'
                    />
                  </svg>
                </div>
              )}
            </button>

            {isUserMenuOpen && (
              <div id='userDropdown' className='absolute right-0 mt-2 z-20 bg-neutral-primary-medium border border-default-medium rounded-base shadow-lg w-44'>
                <div className='px-4 py-3 border-b border-default-medium text-sm text-heading'>
                  <div className='font-medium'>{user?.name || 'User'}</div>
                  <div className='truncate'>{user?.email || 'name@flowbite.com'}</div>
                </div>
                <ul className='p-2 text-sm text-body font-medium' aria-labelledby='avatarButton'>
                  <li>
                    <Link to='/dashboard' onClick={() => setIsUserMenuOpen(false)} className='block w-full p-2 hover:bg-neutral-tertiary-medium hover:text-heading rounded-md'>
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <button type='button' onClick={handleLogout} className='text-left block w-full p-2 hover:bg-neutral-tertiary-medium text-fg-danger rounded-md'>
                      Sign out
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        ) : (
          <>
            <button type='button' onClick={openSignIn} className='font-raleway-light text-white py-2 px-7 rounded-4xl cursor-pointer'>Sign in</button>
            <button type='button' onClick={openSignUp} className='font-raleway text-white bg-[#1A247B] py-2 px-7 rounded-4xl cursor-pointer'>Sign Up</button>
          </>
        )}
      </div>

      <div className='md:hidden flex items-center gap-2'>
        {isLoggedIn && (
          <div className='w-9 h-9 rounded-full overflow-hidden border border-white/20'>
            {hasProfileImage ? (
              <img
                className='w-full h-full object-cover object-center'
                src={profileImage}
                alt='User avatar'
                onError={() => setAvatarLoadError(true)}
              />
            ) : (
              <div className='relative w-full h-full overflow-hidden bg-gray-300 rounded-full'>
                <svg
                  className='absolute w-10 h-10 text-gray-500 -left-0.5'
                  fill='currentColor'
                  viewBox='0 0 20 20'
                  xmlns='http://www.w3.org/2000/svg'
                >
                  <path
                    fillRule='evenodd'
                    d='M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z'
                    clipRule='evenodd'
                  />
                </svg>
              </div>
            )}
          </div>
        )}

        <button
          type='button'
          className='text-white bg-white/10 border border-white/10 px-4 py-2 rounded-2xl'
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-expanded={isMenuOpen}
          aria-controls='mobile-nav'
        >
          Menu
        </button>
      </div>

      {isMenuOpen && (
        <div id='mobile-nav' className='absolute z-40 top-20 left-0 w-full px-6 sm:px-10'>
          <div className='bg-white/10 backdrop-blur-sm border border-white/10 rounded-3xl px-6 py-5 flex flex-col gap-4 text-white'>
            {isLoggedIn && (
              <div className='flex items-center gap-3 border-b border-white/10 pb-3'>
                <div className='w-10 h-10 rounded-full overflow-hidden border border-white/20'>
                  {hasProfileImage ? (
                    <img
                      className='w-full h-full object-cover object-center'
                      src={profileImage}
                      alt='User avatar'
                      onError={() => setAvatarLoadError(true)}
                    />
                  ) : (
                    <div className='relative w-full h-full overflow-hidden bg-gray-300 rounded-full'>
                      <svg
                        className='absolute w-11 h-11 text-gray-500 -left-0.5'
                        fill='currentColor'
                        viewBox='0 0 20 20'
                        xmlns='http://www.w3.org/2000/svg'
                      >
                        <path
                          fillRule='evenodd'
                          d='M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z'
                          clipRule='evenodd'
                        />
                      </svg>
                    </div>
                  )}
                </div>
                <div className='min-w-0'>
                  <p className='text-sm font-medium truncate'>{user?.name || 'User'}</p>
                  <p className='text-xs text-[#C3C7DC] truncate'>{user?.email || ''}</p>
                </div>
              </div>
            )}
            <Link onClick={() => setIsMenuOpen(false)} className='font-raleway text-lg' to='/'>Home</Link>
            <Link onClick={() => setIsMenuOpen(false)} className='font-raleway text-lg' to='/about'>About</Link>
            <Link onClick={() => setIsMenuOpen(false)} className='font-raleway text-lg' to='/how-it-works'>How It Works</Link>
            <Link onClick={() => setIsMenuOpen(false)} className='font-raleway text-lg' to='/services'>Services</Link>
            <div className='flex gap-3 pt-2'>
              {isLoggedIn ? (
                <>
                  <Link onClick={() => setIsMenuOpen(false)} className='font-raleway-light text-white py-2 px-6 rounded-3xl border border-white/20' to='/dashboard'>
                    Dashboard
                  </Link>
                  <button
                    type='button'
                    onClick={async () => {
                      setIsMenuOpen(false)
                      await handleLogout()
                    }}
                    className='font-raleway text-white bg-[#1A247B] py-2 px-6 rounded-3xl cursor-pointer'
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <button
                    type='button'
                    onClick={() => {
                      setIsMenuOpen(false)
                      openSignIn()
                    }}
                    className='font-raleway-light text-white py-2 px-6 rounded-3xl border border-white/20'
                  >
                    Sign in
                  </button>
                  <button
                    type='button'
                    onClick={() => {
                      setIsMenuOpen(false)
                      openSignUp()
                    }}
                    className='font-raleway text-white bg-[#1A247B] py-2 px-6 rounded-3xl'
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Navbar