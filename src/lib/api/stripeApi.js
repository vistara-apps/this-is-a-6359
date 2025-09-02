import axios from 'axios'
import { loadStripe } from '@stripe/stripe-js'
import { supabase } from './supabaseClient'

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)

// API endpoint for Stripe operations
const STRIPE_API_ENDPOINT = '/api/stripe'

/**
 * Create a checkout session for subscription
 * @param {string} priceId - The Stripe price ID
 * @param {string} successUrl - The URL to redirect to on success
 * @param {string} cancelUrl - The URL to redirect to on cancel
 * @returns {Promise<string>} - The checkout URL
 */
export async function createCheckoutSession(priceId, successUrl, cancelUrl) {
  try {
    // Get the current user
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      throw new Error('User not authenticated')
    }
    
    // Create the checkout session
    const response = await axios.post(`${STRIPE_API_ENDPOINT}/create-checkout-session`, {
      priceId,
      userId: user.id,
      successUrl,
      cancelUrl,
    })
    
    return response.data.url
  } catch (error) {
    console.error('Error creating checkout session:', error)
    throw error
  }
}

/**
 * Create a billing portal session
 * @param {string} returnUrl - The URL to redirect to after the portal session
 * @returns {Promise<string>} - The portal URL
 */
export async function createBillingPortalSession(returnUrl) {
  try {
    // Get the current user
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      throw new Error('User not authenticated')
    }
    
    // Get the user's Stripe customer ID
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single()
    
    if (!userProfile?.stripe_customer_id) {
      throw new Error('No Stripe customer ID found')
    }
    
    // Create the billing portal session
    const response = await axios.post(`${STRIPE_API_ENDPOINT}/create-billing-portal-session`, {
      customerId: userProfile.stripe_customer_id,
      returnUrl,
    })
    
    return response.data.url
  } catch (error) {
    console.error('Error creating billing portal session:', error)
    throw error
  }
}

/**
 * Get the user's subscription
 * @returns {Promise<Object>} - The subscription
 */
export async function getUserSubscription() {
  try {
    // Get the current user
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      throw new Error('User not authenticated')
    }
    
    // Get the user's subscription
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .single()
    
    return subscription
  } catch (error) {
    console.error('Error getting user subscription:', error)
    throw error
  }
}

/**
 * Get the subscription plans
 * @returns {Promise<Array>} - The subscription plans
 */
export async function getSubscriptionPlans() {
  try {
    const response = await axios.get(`${STRIPE_API_ENDPOINT}/subscription-plans`)
    return response.data.plans
  } catch (error) {
    console.error('Error getting subscription plans:', error)
    throw error
  }
}

/**
 * Check if the user has reached their subscription limit
 * @param {string} resource - The resource to check (e.g., 'orders')
 * @returns {Promise<boolean>} - Whether the user has reached their limit
 */
export async function hasReachedSubscriptionLimit(resource) {
  try {
    // Get the current user
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      throw new Error('User not authenticated')
    }
    
    // Get the user's subscription
    const subscription = await getUserSubscription()
    
    if (!subscription) {
      // Free tier
      const { data: usageCount } = await supabase
        .from('usage_metrics')
        .select('count')
        .eq('user_id', user.id)
        .eq('resource', resource)
        .single()
      
      // Free tier limit is 100 orders
      return (usageCount?.count || 0) >= 100
    }
    
    // Check the subscription tier
    switch (subscription.tier) {
      case 'basic':
        // Basic tier limit is 500 orders
        const { data: basicUsageCount } = await supabase
          .from('usage_metrics')
          .select('count')
          .eq('user_id', user.id)
          .eq('resource', resource)
          .single()
        
        return (basicUsageCount?.count || 0) >= 500
      
      case 'pro':
        // Pro tier has unlimited orders
        return false
      
      default:
        // Unknown tier, default to free tier
        const { data: defaultUsageCount } = await supabase
          .from('usage_metrics')
          .select('count')
          .eq('user_id', user.id)
          .eq('resource', resource)
          .single()
        
        return (defaultUsageCount?.count || 0) >= 100
    }
  } catch (error) {
    console.error('Error checking subscription limit:', error)
    // Default to not reached to prevent blocking users
    return false
  }
}

/**
 * Increment the usage count for a resource
 * @param {string} resource - The resource to increment (e.g., 'orders')
 * @returns {Promise<void>}
 */
export async function incrementUsageCount(resource) {
  try {
    // Get the current user
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      throw new Error('User not authenticated')
    }
    
    // Get the current usage count
    const { data: usageMetric } = await supabase
      .from('usage_metrics')
      .select('*')
      .eq('user_id', user.id)
      .eq('resource', resource)
      .single()
    
    if (usageMetric) {
      // Increment the existing usage count
      await supabase
        .from('usage_metrics')
        .update({
          count: usageMetric.count + 1,
          updated_at: new Date().toISOString(),
        })
        .eq('id', usageMetric.id)
    } else {
      // Create a new usage count
      await supabase
        .from('usage_metrics')
        .insert({
          user_id: user.id,
          resource,
          count: 1,
        })
    }
  } catch (error) {
    console.error('Error incrementing usage count:', error)
  }
}

export { stripePromise }

