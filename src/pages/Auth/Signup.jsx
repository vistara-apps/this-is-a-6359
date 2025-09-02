import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Store, ArrowRight, Mail, Lock, User, AlertCircle } from 'lucide-react'
import { useAuth } from '../../lib/auth/useAuth'

function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    
    // Validate password strength
    if (password.length < 8) {
      setError('Password must be at least 8 characters long')
      return
    }
    
    setIsLoading(true)

    try {
      await signUp(email, password)
      setIsSuccess(true)
      // Don't navigate immediately, show success message first
      setTimeout(() => {
        navigate('/login')
      }, 3000)
    } catch (err) {
      console.error('Signup error:', err)
      setError(err.message || 'Failed to sign up')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-accent to-primary rounded-xl flex items-center justify-center">
            <Store className="w-6 h-6 text-white" />
          </div>
          <div className="ml-3">
            <h1 className="text-xl font-semibold text-textPrimary">TikTok Shop</h1>
            <p className="text-sm text-textSecondary">Autopilot</p>
          </div>
        </div>

        {/* Card */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-textPrimary mb-6">Create your account</h2>

          {error && (
            <div className="bg-error/10 border border-error/30 rounded-md p-3 mb-4 flex items-start">
              <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
              <p className="text-sm text-error ml-3">{error}</p>
            </div>
          )}

          {isSuccess && (
            <div className="bg-success/10 border border-success/30 rounded-md p-3 mb-4 flex items-start">
              <AlertCircle className="w-5 h-5 text-success shrink-0 mt-0.5" />
              <p className="text-sm text-success ml-3">
                Account created successfully! Please check your email to verify your account.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-textSecondary mb-1">
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="w-5 h-5 text-textSecondary" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-surfaceLight border border-border rounded-md py-2 pl-10 pr-3 text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-textSecondary mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="w-5 h-5 text-textSecondary" />
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-surfaceLight border border-border rounded-md py-2 pl-10 pr-3 text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50"
                  placeholder="••••••••"
                />
              </div>
              <p className="text-xs text-textSecondary mt-1">
                Password must be at least 8 characters long
              </p>
            </div>

            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-textSecondary mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="w-5 h-5 text-textSecondary" />
                </div>
                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full bg-surfaceLight border border-border rounded-md py-2 pl-10 pr-3 text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center">
              <input
                id="terms"
                name="terms"
                type="checkbox"
                required
                className="h-4 w-4 bg-surfaceLight border-border rounded focus:ring-accent"
              />
              <label htmlFor="terms" className="ml-2 block text-sm text-textSecondary">
                I agree to the{' '}
                <a href="#" className="text-accent hover:text-accent/80">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#" className="text-accent hover:text-accent/80">
                  Privacy Policy
                </a>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading || isSuccess}
              className="w-full btn-primary py-2 flex items-center justify-center"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="ml-2 w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-textSecondary">
              Already have an account?{' '}
              <Link to="/login" className="text-accent hover:text-accent/80 font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Signup

