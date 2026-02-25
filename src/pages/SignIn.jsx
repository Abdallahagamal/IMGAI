import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Alerts from '../components/Alerts'
import { useAuth } from '../context/AuthContext'

const SUCCESS_ALERT_TIMEOUT_MS = 2000
const SUCCESS_ALERT_EXIT_ANIMATION_MS = 300

const SignIn = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, loading, error } = useAuth()  // 👈 use context

  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [successAdd, setSuccessAdd] = useState(false)
  const [isAlertVisible, setIsAlertVisible] = useState(false)
  const [successmsg, setSuccessmsg] = useState('')

  // Redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem('jwtToken')  // 👈 match context key
    if (token) navigate('/dashboard', { replace: true })
  }, [navigate])

  // Show success message from registration redirect
  useEffect(() => {
    const incomingMessage = location.state?.successMessage
    if (!incomingMessage) return

    setSuccessmsg(incomingMessage)
    setSuccessAdd(true)
    setIsAlertVisible(true)
    navigate(location.pathname, { replace: true, state: {} })

    const hideTimer = setTimeout(() => {
      setIsAlertVisible(false)
    }, SUCCESS_ALERT_TIMEOUT_MS)

    const removeTimer = setTimeout(() => {
      setSuccessAdd(false)
      setSuccessmsg('')
    }, SUCCESS_ALERT_TIMEOUT_MS + SUCCESS_ALERT_EXIT_ANIMATION_MS)

    return () => {
      clearTimeout(hideTimer)
      clearTimeout(removeTimer)
    }
  }, [location.pathname, location.state, navigate])

  const handleChange = (e) => {
    const { name, value } = e.target
    setValues({ ...values, [name]: value })
    setErrors({ ...errors, [name]: null })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})

    // Basic validation
    if (!values.email) {
      setErrors((prev) => ({ ...prev, email: 'Email is required' }))
      return
    }
    if (!values.password) {
      setErrors((prev) => ({ ...prev, password: 'Password is required' }))
      return
    }

    try {
      const result = await login(values.email, values.password)  // 👈 use context login

      if (result?.success) {
        const loginToastId = `login-${Date.now()}`
        navigate('/', {
          replace: true,
          state: {
            successMessage: 'Logged in successfully',
            showLoginToast: true,
            loginToastId,
          }
        })
      } else {
        setErrors({ general: result?.error || error || 'Login failed' })
      }

    } catch (err) {
      if (err.response?.status === 400 && err.response.data.errors) {
        const formattedErrors = {}
        for (let key in err.response.data.errors) {
          formattedErrors[key.toLowerCase()] = err.response.data.errors[key][0]
        }
        setErrors(formattedErrors)
      } else if (err.response?.status === 401) {
        setErrors({ general: 'Email or password is incorrect.' })
      } else {
        setErrors({ general: err.message || 'Login failed' })
      }
    }
  }

  return (
    <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">

      {/* Success Alert */}
      {successAdd && (
        <div className={`fixed top-4 right-4 w-lg z-50 transform transition-all duration-300 ${isAlertVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'}`}>
          <Alerts type="success" msg={successmsg || 'Operation completed successfully!'} />
        </div>
      )}

      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <img
          alt="Your Company"
          src="https://tailwindcss.com/plus-assets/img/logos/mark.svg?color=indigo&shade=600"
          className="mx-auto h-10 w-auto"
        />
        <h2 className="mt-10 text-center text-2xl font-bold text-gray-900">
          Sign in to your account
        </h2>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
        <form noValidate onSubmit={handleSubmit} className="space-y-6">

          {/* General Error */}
          {errors.general && (
            <div className="bg-red-50 border border-red-300 text-red-600 text-sm rounded-md px-4 py-3 text-center">
              {errors.general}
            </div>
          )}

          {/* Context Error */}
          {error && !errors.general && (
            <div className="bg-red-50 border border-red-300 text-red-600 text-sm rounded-md px-4 py-3 text-center">
              {error}
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-900">
              Email address
            </label>
            <div className="mt-2">
              <input
                id="email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                autoComplete="email"
                className={`text-black block w-full rounded-md px-3 py-2 text-base outline-none focus:ring-2 focus:ring-indigo-500 ${
                  errors.email
                    ? 'border border-red-500'
                    : 'border border-gray-300'
                }`}
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="mt-1 text-red-600 text-sm">{errors.email}</p>
              )}
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-gray-900">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-500"
              >
                Forgot password?
              </Link>
            </div>
            <div className="mt-2">
              <input
                id="password"
                name="password"
                type="password"
                value={values.password}
                onChange={handleChange}
                autoComplete="current-password"
                className={`text-black block w-full rounded-md px-3 py-2 text-base outline-none focus:ring-2 focus:ring-indigo-500 ${
                  errors.password
                    ? 'border border-red-500'
                    : 'border border-gray-300'
                }`}
                placeholder="••••••••"
              />
              {errors.password && (
                <p className="mt-1 text-red-600 text-sm">{errors.password}</p>
              )}
            </div>
          </div>

          {/* Submit */}
          <div>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Signing in...
                </span>
              ) : 'Sign in'}
            </button>
          </div>
        </form>

        <p className="mt-10 text-center text-sm text-gray-500">
          Not a member?{' '}
          <Link
            to="/signup"
            className="font-semibold text-indigo-600 hover:text-indigo-500"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  )
}

export default SignIn