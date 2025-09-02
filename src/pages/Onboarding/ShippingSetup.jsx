import React, { useState } from 'react'
import { Package, Truck, ArrowRight, AlertCircle } from 'lucide-react'
import { useAuth } from '../../lib/auth/useAuth'
import { updateUserShippingSettings } from '../../lib/models/userModel'
import { ShippingProvider } from '../../lib/models/types'

function ShippingSetup({ onComplete }) {
  const { user } = useAuth()
  const [provider, setProvider] = useState(ShippingProvider.SHIPPO)
  const [apiKey, setApiKey] = useState('')
  const [fromAddress, setFromAddress] = useState({
    name: '',
    company: '',
    street1: '',
    street2: '',
    city: '',
    state: '',
    zip: '',
    country: 'US',
    phone: '',
    email: '',
  })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleAddressChange = (e) => {
    const { name, value } = e.target
    setFromAddress((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      // Validate form
      if (!apiKey) {
        throw new Error('API key is required')
      }

      const requiredFields = ['name', 'street1', 'city', 'state', 'zip', 'country']
      for (const field of requiredFields) {
        if (!fromAddress[field]) {
          throw new Error(`${field.charAt(0).toUpperCase() + field.slice(1)} is required`)
        }
      }

      // Update shipping settings
      await updateUserShippingSettings(user.id, {
        provider,
        api_key: apiKey,
        default_from: fromAddress,
      })

      // Complete this step
      onComplete()
    } catch (err) {
      console.error('Shipping setup error:', err)
      setError(err.message || 'Failed to save shipping settings')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="card p-6 animate-fade-in">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
          <Truck className="w-6 h-6 text-accent" />
        </div>
        <div className="ml-3">
          <h2 className="text-xl font-semibold text-textPrimary">Shipping Setup</h2>
          <p className="text-sm text-textSecondary">Configure your shipping provider and default address</p>
        </div>
      </div>

      {error && (
        <div className="bg-error/10 border border-error/30 rounded-md p-3 mb-4 flex items-start">
          <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
          <p className="text-sm text-error ml-3">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Shipping Provider */}
        <div>
          <label className="block text-sm font-medium text-textPrimary mb-2">Shipping Provider</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {Object.values(ShippingProvider).map((providerOption) => (
              <div
                key={providerOption}
                className={`border rounded-md p-3 cursor-pointer transition-colors ${
                  provider === providerOption
                    ? 'border-accent bg-accent/10'
                    : 'border-border hover:border-accent/50'
                }`}
                onClick={() => setProvider(providerOption)}
              >
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="provider"
                    checked={provider === providerOption}
                    onChange={() => setProvider(providerOption)}
                    className="h-4 w-4 text-accent focus:ring-accent"
                  />
                  <label className="ml-2 text-sm font-medium text-textPrimary">
                    {providerOption.charAt(0).toUpperCase() + providerOption.slice(1)}
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* API Key */}
        <div>
          <label htmlFor="apiKey" className="block text-sm font-medium text-textPrimary mb-1">
            API Key
          </label>
          <input
            id="apiKey"
            type="text"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            required
            className="w-full bg-surfaceLight border border-border rounded-md py-2 px-3 text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50"
            placeholder={`Your ${provider} API key`}
          />
          <p className="text-xs text-textSecondary mt-1">
            You can find your API key in your {provider} account settings.
          </p>
        </div>

        {/* From Address */}
        <div>
          <h3 className="text-md font-medium text-textPrimary mb-3">Default From Address</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-textSecondary mb-1">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={fromAddress.name}
                onChange={handleAddressChange}
                required
                className="w-full bg-surfaceLight border border-border rounded-md py-2 px-3 text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50"
              />
            </div>

            <div>
              <label htmlFor="company" className="block text-sm font-medium text-textSecondary mb-1">
                Company (Optional)
              </label>
              <input
                id="company"
                name="company"
                type="text"
                value={fromAddress.company}
                onChange={handleAddressChange}
                className="w-full bg-surfaceLight border border-border rounded-md py-2 px-3 text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="street1" className="block text-sm font-medium text-textSecondary mb-1">
                Street Address
              </label>
              <input
                id="street1"
                name="street1"
                type="text"
                value={fromAddress.street1}
                onChange={handleAddressChange}
                required
                className="w-full bg-surfaceLight border border-border rounded-md py-2 px-3 text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="street2" className="block text-sm font-medium text-textSecondary mb-1">
                Apartment, Suite, etc. (Optional)
              </label>
              <input
                id="street2"
                name="street2"
                type="text"
                value={fromAddress.street2}
                onChange={handleAddressChange}
                className="w-full bg-surfaceLight border border-border rounded-md py-2 px-3 text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50"
              />
            </div>

            <div>
              <label htmlFor="city" className="block text-sm font-medium text-textSecondary mb-1">
                City
              </label>
              <input
                id="city"
                name="city"
                type="text"
                value={fromAddress.city}
                onChange={handleAddressChange}
                required
                className="w-full bg-surfaceLight border border-border rounded-md py-2 px-3 text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50"
              />
            </div>

            <div>
              <label htmlFor="state" className="block text-sm font-medium text-textSecondary mb-1">
                State / Province
              </label>
              <input
                id="state"
                name="state"
                type="text"
                value={fromAddress.state}
                onChange={handleAddressChange}
                required
                className="w-full bg-surfaceLight border border-border rounded-md py-2 px-3 text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50"
              />
            </div>

            <div>
              <label htmlFor="zip" className="block text-sm font-medium text-textSecondary mb-1">
                ZIP / Postal Code
              </label>
              <input
                id="zip"
                name="zip"
                type="text"
                value={fromAddress.zip}
                onChange={handleAddressChange}
                required
                className="w-full bg-surfaceLight border border-border rounded-md py-2 px-3 text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50"
              />
            </div>

            <div>
              <label htmlFor="country" className="block text-sm font-medium text-textSecondary mb-1">
                Country
              </label>
              <select
                id="country"
                name="country"
                value={fromAddress.country}
                onChange={handleAddressChange}
                required
                className="w-full bg-surfaceLight border border-border rounded-md py-2 px-3 text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50"
              >
                <option value="US">United States</option>
                <option value="CA">Canada</option>
                <option value="GB">United Kingdom</option>
                <option value="AU">Australia</option>
                {/* Add more countries as needed */}
              </select>
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-textSecondary mb-1">
                Phone
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={fromAddress.phone}
                onChange={handleAddressChange}
                className="w-full bg-surfaceLight border border-border rounded-md py-2 px-3 text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-textSecondary mb-1">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={fromAddress.email}
                onChange={handleAddressChange}
                className="w-full bg-surfaceLight border border-border rounded-md py-2 px-3 text-textPrimary focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary py-2 px-4 flex items-center justify-center"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                Continue
                <ArrowRight className="ml-2 w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ShippingSetup

