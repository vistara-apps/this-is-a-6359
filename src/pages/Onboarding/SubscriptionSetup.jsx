import React, { useState, useEffect } from 'react'
import { CreditCard, Check, Zap, ArrowRight, AlertCircle } from 'lucide-react'
import { useAuth } from '../../lib/auth/useAuth'
import { getSubscriptionPlans, createCheckoutSession } from '../../lib/api/stripeApi'
import { SubscriptionTier } from '../../lib/models/types'

function SubscriptionSetup({ onComplete }) {
  const { user } = useAuth()
  const [selectedTier, setSelectedTier] = useState(SubscriptionTier.FREE)
  const [plans, setPlans] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Fetch subscription plans
  useEffect(() => {
    async function fetchPlans() {
      try {
        const plansData = await getSubscriptionPlans()
        setPlans(plansData)
      } catch (err) {
        console.error('Error fetching subscription plans:', err)
        setError('Failed to load subscription plans')
      }
    }

    fetchPlans()
  }, [])

  const handleSubscribe = async () => {
    setError('')
    setIsLoading(true)

    try {
      if (selectedTier === SubscriptionTier.FREE) {
        // No payment needed for free tier
        onComplete()
        return
      }

      // Find the selected plan
      const selectedPlan = plans.find((plan) => plan.tier === selectedTier)

      if (!selectedPlan) {
        throw new Error('Selected plan not found')
      }

      // Create checkout session
      const checkoutUrl = await createCheckoutSession(
        selectedPlan.priceId,
        `${window.location.origin}/onboarding/subscription/success`,
        `${window.location.origin}/onboarding/subscription`
      )

      // Redirect to checkout
      window.location.href = checkoutUrl
    } catch (err) {
      console.error('Subscription error:', err)
      setError(err.message || 'Failed to create subscription')
      setIsLoading(false)
    }
  }

  // Handle success redirect from Stripe
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const success = urlParams.get('success')
    
    if (success === 'true') {
      // Subscription was successful, complete onboarding
      onComplete()
    }
  }, [onComplete])

  // Default plans if API fails
  const defaultPlans = [
    {
      tier: SubscriptionTier.FREE,
      name: 'Free',
      price: 0,
      features: [
        'Up to 100 orders per month',
        'Basic order management',
        'Manual shipping label generation',
        'Email support',
      ],
      limitations: [
        'No automatic order capture',
        'No inventory sync',
        'Limited analytics',
      ],
    },
    {
      tier: SubscriptionTier.BASIC,
      name: 'Basic',
      price: 49,
      features: [
        'Up to 500 orders per month',
        'Automated order capture',
        'Automated shipping label generation',
        'Real-time inventory sync',
        'Basic analytics',
        'Priority email support',
      ],
      limitations: [
        'Limited shipping rules',
        'No advanced analytics',
      ],
    },
    {
      tier: SubscriptionTier.PRO,
      name: 'Pro',
      price: 199,
      features: [
        'Unlimited orders',
        'Automated order capture',
        'Automated shipping label generation',
        'Real-time inventory sync',
        'Advanced shipping rules',
        'Advanced analytics and reporting',
        'Priority phone and email support',
        'Dedicated account manager',
      ],
      limitations: [],
    },
  ]

  const displayPlans = plans.length > 0 ? plans : defaultPlans

  return (
    <div className="card p-6 animate-fade-in">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
          <CreditCard className="w-6 h-6 text-accent" />
        </div>
        <div className="ml-3">
          <h2 className="text-xl font-semibold text-textPrimary">Choose Your Plan</h2>
          <p className="text-sm text-textSecondary">Select a subscription plan that fits your business</p>
        </div>
      </div>

      {error && (
        <div className="bg-error/10 border border-error/30 rounded-md p-3 mb-4 flex items-start">
          <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
          <p className="text-sm text-error ml-3">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {displayPlans.map((plan) => (
          <div
            key={plan.tier}
            className={`border rounded-lg overflow-hidden transition-all ${
              selectedTier === plan.tier
                ? 'border-accent shadow-lg shadow-accent/20 scale-105'
                : 'border-border hover:border-accent/50'
            }`}
          >
            <div
              className={`p-4 ${
                selectedTier === plan.tier ? 'bg-accent text-white' : 'bg-surfaceLight text-textPrimary'
              }`}
            >
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <div className="mt-1">
                <span className="text-2xl font-bold">${plan.price}</span>
                <span className="text-sm opacity-80">/month</span>
              </div>
            </div>

            <div className="p-4">
              <ul className="space-y-2">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <Check className="w-5 h-5 text-success shrink-0 mt-0.5" />
                    <span className="text-sm text-textPrimary ml-2">{feature}</span>
                  </li>
                ))}
                {plan.limitations.map((limitation, index) => (
                  <li key={`limit-${index}`} className="flex items-start opacity-60">
                    <span className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">×</span>
                    <span className="text-sm text-textPrimary ml-2">{limitation}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => setSelectedTier(plan.tier)}
                className={`w-full mt-4 py-2 rounded-md transition-colors ${
                  selectedTier === plan.tier
                    ? 'bg-accent text-white'
                    : 'bg-surfaceLight border border-border text-textPrimary hover:border-accent/50'
                }`}
              >
                {selectedTier === plan.tier ? 'Selected' : 'Select'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-surfaceLight border border-border rounded-md p-4 mb-6">
        <div className="flex items-center">
          <Zap className="w-5 h-5 text-accent shrink-0" />
          <h3 className="text-md font-medium text-textPrimary ml-2">All plans include:</h3>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 mt-2">
          <li className="flex items-center">
            <Check className="w-4 h-4 text-success shrink-0" />
            <span className="text-sm text-textPrimary ml-2">TikTok Shop integration</span>
          </li>
          <li className="flex items-center">
            <Check className="w-4 h-4 text-success shrink-0" />
            <span className="text-sm text-textPrimary ml-2">Shipping label generation</span>
          </li>
          <li className="flex items-center">
            <Check className="w-4 h-4 text-success shrink-0" />
            <span className="text-sm text-textPrimary ml-2">Order management</span>
          </li>
          <li className="flex items-center">
            <Check className="w-4 h-4 text-success shrink-0" />
            <span className="text-sm text-textPrimary ml-2">Tracking updates</span>
          </li>
          <li className="flex items-center">
            <Check className="w-4 h-4 text-success shrink-0" />
            <span className="text-sm text-textPrimary ml-2">Basic reporting</span>
          </li>
          <li className="flex items-center">
            <Check className="w-4 h-4 text-success shrink-0" />
            <span className="text-sm text-textPrimary ml-2">Email support</span>
          </li>
        </ul>
      </div>

      <div className="flex justify-between items-center">
        <p className="text-sm text-textSecondary">
          You can change your plan at any time from the settings page.
        </p>
        <button
          onClick={handleSubscribe}
          disabled={isLoading}
          className="btn-primary py-2 px-4 flex items-center justify-center"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              {selectedTier === SubscriptionTier.FREE ? 'Continue with Free Plan' : 'Subscribe & Continue'}
              <ArrowRight className="ml-2 w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  )
}

export default SubscriptionSetup

