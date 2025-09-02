import React, { useState } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { Store, CheckCircle } from 'lucide-react'
import { useAuth } from '../../lib/auth/useAuth'
import ShippingSetup from './ShippingSetup'
import SubscriptionSetup from './SubscriptionSetup'

function OnboardingWizard() {
  const [currentStep, setCurrentStep] = useState(1)
  const [completedSteps, setCompletedSteps] = useState([])
  const { user, hasTikTokShopConnected } = useAuth()
  const navigate = useNavigate()

  // Redirect to connect TikTok if not connected
  if (!hasTikTokShopConnected()) {
    return <Navigate to="/connect-tiktok" replace />
  }

  const steps = [
    { id: 1, name: 'Connect TikTok Shop', path: '/connect-tiktok', completed: true },
    { id: 2, name: 'Shipping Setup', path: '/onboarding/shipping', completed: completedSteps.includes(2) },
    { id: 3, name: 'Choose Plan', path: '/onboarding/subscription', completed: completedSteps.includes(3) },
  ]

  const handleStepComplete = (stepId) => {
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps([...completedSteps, stepId])
    }
    
    // Move to next step or finish onboarding
    if (stepId < steps.length) {
      setCurrentStep(stepId + 1)
      navigate(steps[stepId].path)
    } else {
      // Onboarding complete, redirect to dashboard
      navigate('/')
    }
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Header */}
      <header className="bg-surface border-b border-border p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-br from-accent to-primary rounded-lg flex items-center justify-center">
              <Store className="w-6 h-6 text-white" />
            </div>
            <div className="ml-3">
              <h1 className="text-lg font-semibold text-textPrimary">TikTok Shop</h1>
              <p className="text-sm text-textSecondary">Autopilot</p>
            </div>
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto py-4 px-4">
          <nav aria-label="Progress">
            <ol className="flex items-center">
              {steps.map((step, index) => (
                <li key={step.id} className="relative flex-1">
                  {step.completed ? (
                    <div className="group flex items-center">
                      <span className="flex-shrink-0 h-8 w-8 flex items-center justify-center bg-accent rounded-full">
                        <CheckCircle className="h-5 w-5 text-white" />
                      </span>
                      <span className="ml-3 text-sm font-medium text-textPrimary">{step.name}</span>
                    </div>
                  ) : step.id === currentStep ? (
                    <div className="flex items-center" aria-current="step">
                      <span className="flex-shrink-0 h-8 w-8 flex items-center justify-center border-2 border-accent rounded-full">
                        <span className="text-accent">{step.id}</span>
                      </span>
                      <span className="ml-3 text-sm font-medium text-accent">{step.name}</span>
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <span className="flex-shrink-0 h-8 w-8 flex items-center justify-center border-2 border-border rounded-full">
                        <span className="text-textSecondary">{step.id}</span>
                      </span>
                      <span className="ml-3 text-sm font-medium text-textSecondary">{step.name}</span>
                    </div>
                  )}

                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-4 right-0 left-0 h-0.5 mx-8">
                      <div
                        className={`h-0.5 ${
                          step.completed ? 'bg-accent' : 'bg-border'
                        }`}
                      ></div>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-4">
        <div className="max-w-3xl mx-auto">
          <Routes>
            <Route path="/" element={<Navigate to="/onboarding/shipping" replace />} />
            <Route
              path="/shipping"
              element={<ShippingSetup onComplete={() => handleStepComplete(2)} />}
            />
            <Route
              path="/subscription"
              element={<SubscriptionSetup onComplete={() => handleStepComplete(3)} />}
            />
          </Routes>
        </div>
      </div>
    </div>
  )
}

export default OnboardingWizard

