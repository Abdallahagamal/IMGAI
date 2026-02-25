import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const SignUp = () => {
    const navigate = useNavigate()
    const { register, loading } = useAuth()
    const [values, setValues] = useState({
        userName: '',
        email: '',
        password: '',
        confirmPassword: '',
        profileImage: null
    })
    const [imagePreview, setImagePreview] = useState('')
    const [errors, setErrors] = useState({})

    const handleChange = (e) => {
        const { name, value } = e.target
        setValues((prev) => ({ ...prev, [name]: value }))
        setErrors((prev) => ({ ...prev, [name]: null, general: null }))
    }

    const handleImageChange = (e) => {
        const file = e.target.files?.[0]
        if (!file) {
            setValues((prev) => ({ ...prev, profileImage: null }))
            setImagePreview('')
            return
        }

        setValues((prev) => ({ ...prev, profileImage: file }))
        setErrors((prev) => ({ ...prev, profileImage: null, general: null }))
        setImagePreview(URL.createObjectURL(file))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const nextErrors = {}

        if (!values.userName.trim()) nextErrors.userName = 'User name is required'
        if (!values.email.trim()) nextErrors.email = 'Email is required'
        if (!values.password) nextErrors.password = 'Password is required'
        if (values.password.length < 6) nextErrors.password = 'Password must be at least 6 characters'
        if (values.confirmPassword !== values.password) nextErrors.confirmPassword = 'Passwords do not match'

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors)
            return
        }

        setErrors({})

        try {
            const payload = new FormData()
            payload.append('UserName', values.userName.trim())
            payload.append('Email', values.email.trim())
            payload.append('Password', values.password)
            payload.append('ConfirmPassword', values.confirmPassword)
            if (values.profileImage) {
                payload.append('ProfileImage', values.profileImage)
            }

            const success = await register(payload)
            if (success) {
                navigate('/signin', {
                    replace: true,
                    state: { successMessage: 'Account created successfully' }
                })
            } else {
                setErrors({ general: 'Failed to create account' })
            }
        } catch (error) {
            const responseData = error.response?.data

            if (error.response?.status === 400) {
                if (responseData?.errors) {
                    const formattedErrors = {}
                    for (const key in responseData.errors) {
                        const firstError = responseData.errors[key]?.[0]
                        const normalizedKey = key.toLowerCase()

                        if (normalizedKey.includes('username')) formattedErrors.userName = firstError
                        else if (normalizedKey.includes('email')) formattedErrors.email = firstError
                        else if (normalizedKey.includes('confirmpassword')) formattedErrors.confirmPassword = firstError
                        else if (normalizedKey.includes('password')) formattedErrors.password = firstError
                        else if (normalizedKey.includes('profileimage')) formattedErrors.profileImage = firstError
                        else formattedErrors.general = firstError
                    }

                    setErrors(formattedErrors)
                    return
                }

                if (Array.isArray(responseData) && responseData.length > 0) {
                    const identityErrorMessage = responseData
                        .map((item) => item?.description)
                        .filter(Boolean)
                        .join(' | ')
                    setErrors({ general: identityErrorMessage || 'Failed to create account' })
                    return
                }
            }

            setErrors({
                general:
                    responseData?.message ||
                    responseData?.title ||
                    (typeof responseData === 'string' ? responseData : null) ||
                    'Failed to create account',
            })
        }
    }

    return (
        <section className="bg-gray-50 min-h-screen">
            <div className="flex flex-col items-center justify-center px-6 py-8 mx-auto md:h-screen lg:py-0">
                <a href="#" className="flex items-center mb-6 text-2xl font-semibold text-gray-900">
                    <img className="w-8 h-8 mr-2" src="https://flowbite.s3.amazonaws.com/blocks/marketing-ui/logo.svg" alt="logo" />
                    EMS
                </a>

                <div className="w-full bg-white rounded-lg shadow md:mt-0 sm:max-w-md xl:p-0 border border-gray-200">
                    <div className="p-6 space-y-4 md:space-y-6 sm:p-8">
                        <h1 className="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl">
                            Create an account
                        </h1>

                        <form className="space-y-4 md:space-y-6" onSubmit={handleSubmit}>
                            {errors.general && <p className="text-sm text-red-600">{errors.general}</p>}

                            <div>
                                <label htmlFor="userName" className="block mb-2 text-sm font-medium text-gray-900">User name</label>
                                <input
                                    type="text"
                                    name="userName"
                                    id="userName"
                                    value={values.userName}
                                    onChange={handleChange}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
                                    placeholder="Enter your user name"
                                />
                                {errors.userName && <p className="mt-1 text-sm text-red-600">{errors.userName}</p>}
                            </div>

                            <div>
                                <label htmlFor="email" className="block mb-2 text-sm font-medium text-gray-900">Your email</label>
                                <input
                                    type="email"
                                    name="email"
                                    id="email"
                                    value={values.email}
                                    onChange={handleChange}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
                                    placeholder="name@company.com"
                                />
                                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                            </div>

                            <div>
                                <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-900">Password</label>
                                <input
                                    type="password"
                                    name="password"
                                    id="password"
                                    value={values.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
                                />
                                {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
                            </div>

                            <div>
                                <label htmlFor="confirmPassword" className="block mb-2 text-sm font-medium text-gray-900">Confirm password</label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    id="confirmPassword"
                                    value={values.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
                                />
                                {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>}
                            </div>

                            <div>
                                <label htmlFor="profileImage" className="block mb-2 text-sm font-medium text-gray-900">Profile picture (optional)</label>
                                <input
                                    type="file"
                                    name="profileImage"
                                    id="profileImage"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
                                />
                                {errors.profileImage && <p className="mt-1 text-sm text-red-600">{errors.profileImage}</p>}
                                {imagePreview && (
                                    <img
                                        src={imagePreview}
                                        alt="Profile preview"
                                        className="mt-3 h-20 w-20 rounded-full object-cover border border-gray-300"
                                    />
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full text-white bg-indigo-600 hover:bg-indigo-700 font-medium rounded-lg text-sm px-5 py-2.5 text-center disabled:opacity-70"
                            >
                                {loading ? 'Creating account...' : 'Create an account'}
                            </button>

                            <p className="text-sm font-light text-gray-500">
                                Already have an account?{' '}
                                <Link to="/signin" className="font-medium text-indigo-600 hover:underline">
                                    Login here
                                </Link>
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default SignUp
