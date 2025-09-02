import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Store, ArrowRight, ExternalLink, AlertCircle, CheckCircle } from 'lucide-react'
import { useAuth } from '../../lib/auth/useAuth'

function TikTokConnect() {
  const [searchParams] = useSearchParams()
  const [isConnecting, setIsConnecting] = useState(false)
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState('')
  const { connectTikTokShop, hasTikTokShopConnected } = useAuth()
  const navigate = useNavigate()

  // Check if we have a code from TikTok OAuth
  useEffect(() => {
    const code = searchParams.get('code')
    
    if (code) {
      handleTikTokConnect(code)
    }
  }, [searchParams])

  // Check if TikTok Shop is already connected
  useEffect(() => {
    if (hasTikTokShopConnected()) {
      setIsConnected(true)
    }
  }, [hasTikTokShopConnected])

  const handleTikTokConnect = async (code) => {
    setIsConnecting(true)
    setError('')

    try {
      await connectTikTokShop(code)
      setIsConnected(true)
      
      // Redirect to onboarding after successful connection
      setTimeout(() => {
        navigate('/onboarding')
      }, 2000)
    } catch (err) {
      console.error('TikTok connection error:', err)
      setError(err.message || 'Failed to connect TikTok Shop')
    } finally {
      setIsConnecting(false)
    }
  }

  const handleConnectClick = () => {
    // Redirect to TikTok OAuth
    const tiktokOAuthUrl = `https://auth.tiktok-shops.com/oauth/authorize?client_key=${import.meta.env.VITE_TIKTOK_CLIENT_KEY}&redirect_uri=${encodeURIComponent(window.location.origin + '/connect-tiktok')}&state=state&response_type=code`
    window.location.href = tiktokOAuthUrl
  }

  const handleContinueClick = () => {
    navigate('/onboarding')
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
          <h2 className="text-xl font-semibold text-textPrimary mb-2">Connect TikTok Shop</h2>
          <p className="text-textSecondary mb-6">
            Connect your TikTok Shop account to automate order processing and inventory management.
          </p>

          {error && (
            <div className="bg-error/10 border border-error/30 rounded-md p-3 mb-4 flex items-start">
              <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
              <p className="text-sm text-error ml-3">{error}</p>
            </div>
          )}

          {isConnected && (
            <div className="bg-success/10 border border-success/30 rounded-md p-3 mb-4 flex items-start">
              <CheckCircle className="w-5 h-5 text-success shrink-0 mt-0.5" />
              <p className="text-sm text-success ml-3">
                TikTok Shop connected successfully!
              </p>
            </div>
          )}

          <div className="space-y-4">
            <div className="bg-surfaceLight border border-border rounded-md p-4">
              <h3 className="text-md font-medium text-textPrimary mb-2">What you'll need:</h3>
              <ul className="list-disc list-inside text-sm text-textSecondary space-y-1">
                <li>An active TikTok Shop seller account</li>
                <li>Admin permissions for your TikTok Shop</li>
                <li>Your TikTok Shop must be in good standing</li>
              </ul>
            </div>

            <div className="bg-surfaceLight border border-border rounded-md p-4">
              <h3 className="text-md font-medium text-textPrimary mb-2">What we'll access:</h3>
              <ul className="list-disc list-inside text-sm text-textSecondary space-y-1">
                <li>Orders and order status</li>
                <li>Product information and inventory</li>
                <li>Shipping and fulfillment details</li>
              </ul>
              <p className="text-xs text-textSecondary mt-2">
                We'll never post or make changes without your permission.
              </p>
            </div>

            {isConnected ? (
              <button
                onClick={handleContinueClick}
                className="w-full btn-primary py-2 flex items-center justify-center"
              >
                Continue to Onboarding
                <ArrowRight className="ml-2 w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleConnectClick}
                disabled={isConnecting}
                className="w-full btn-primary py-2 flex items-center justify-center"
              >
                {isConnecting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    Connect TikTok Shop
                    <ExternalLink className="ml-2 w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TikTokConnect

