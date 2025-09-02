import { supabase } from '../api/supabaseClient'
import { fetchData, updateData, insertData } from '../api/supabaseClient'

/**
 * Get a user by ID
 * @param {string} userId - The user ID
 * @returns {Promise<Object>} - The user
 */
export async function getUserById(userId) {
  try {
    const { data: user } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single()
    
    return user
  } catch (error) {
    console.error('Error getting user by ID:', error)
    throw error
  }
}

/**
 * Get the current user's profile
 * @returns {Promise<Object>} - The user profile
 */
export async function getCurrentUserProfile() {
  try {
    // Get the current user
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      throw new Error('User not authenticated')
    }
    
    // Get the user profile
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single()
    
    return profile
  } catch (error) {
    console.error('Error getting current user profile:', error)
    throw error
  }
}

/**
 * Update a user's profile
 * @param {string} userId - The user ID
 * @param {Object} updates - The updates to apply
 * @returns {Promise<Object>} - The updated user profile
 */
export async function updateUserProfile(userId, updates) {
  try {
    const { data: updatedProfile } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single()
    
    return updatedProfile
  } catch (error) {
    console.error('Error updating user profile:', error)
    throw error
  }
}

/**
 * Get a user's shipping settings
 * @param {string} userId - The user ID
 * @returns {Promise<Object>} - The shipping settings
 */
export async function getUserShippingSettings(userId) {
  try {
    const { data: shippingSettings } = await supabase
      .from('shipping_settings')
      .select('*')
      .eq('user_id', userId)
      .single()
    
    return shippingSettings
  } catch (error) {
    console.error('Error getting user shipping settings:', error)
    throw error
  }
}

/**
 * Update a user's shipping settings
 * @param {string} userId - The user ID
 * @param {Object} updates - The updates to apply
 * @returns {Promise<Object>} - The updated shipping settings
 */
export async function updateUserShippingSettings(userId, updates) {
  try {
    // Check if shipping settings exist
    const { data: existingSettings } = await supabase
      .from('shipping_settings')
      .select('id')
      .eq('user_id', userId)
      .single()
    
    if (existingSettings) {
      // Update existing settings
      const { data: updatedSettings } = await supabase
        .from('shipping_settings')
        .update(updates)
        .eq('user_id', userId)
        .select()
        .single()
      
      return updatedSettings
    } else {
      // Create new settings
      const { data: newSettings } = await supabase
        .from('shipping_settings')
        .insert({
          user_id: userId,
          ...updates,
        })
        .select()
        .single()
      
      return newSettings
    }
  } catch (error) {
    console.error('Error updating user shipping settings:', error)
    throw error
  }
}

/**
 * Get a user's subscription
 * @param {string} userId - The user ID
 * @returns {Promise<Object>} - The subscription
 */
export async function getUserSubscription(userId) {
  try {
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .single()
    
    return subscription
  } catch (error) {
    console.error('Error getting user subscription:', error)
    throw error
  }
}

/**
 * Get a user's usage metrics
 * @param {string} userId - The user ID
 * @param {string} resource - The resource
 * @returns {Promise<Object>} - The usage metrics
 */
export async function getUserUsageMetrics(userId, resource) {
  try {
    const { data: usageMetrics } = await supabase
      .from('usage_metrics')
      .select('*')
      .eq('user_id', userId)
      .eq('resource', resource)
      .single()
    
    return usageMetrics
  } catch (error) {
    console.error('Error getting user usage metrics:', error)
    throw error
  }
}

/**
 * Increment a user's usage count
 * @param {string} userId - The user ID
 * @param {string} resource - The resource
 * @returns {Promise<Object>} - The updated usage metrics
 */
export async function incrementUserUsageCount(userId, resource) {
  try {
    // Get the current usage count
    const { data: usageMetric } = await supabase
      .from('usage_metrics')
      .select('*')
      .eq('user_id', userId)
      .eq('resource', resource)
      .single()
    
    if (usageMetric) {
      // Increment the existing usage count
      const { data: updatedMetric } = await supabase
        .from('usage_metrics')
        .update({
          count: usageMetric.count + 1,
          updated_at: new Date().toISOString(),
        })
        .eq('id', usageMetric.id)
        .select()
        .single()
      
      return updatedMetric
    } else {
      // Create a new usage count
      const { data: newMetric } = await supabase
        .from('usage_metrics')
        .insert({
          user_id: userId,
          resource,
          count: 1,
          period: new Date().toISOString().substring(0, 7), // YYYY-MM
        })
        .select()
        .single()
      
      return newMetric
    }
  } catch (error) {
    console.error('Error incrementing user usage count:', error)
    throw error
  }
}

/**
 * Check if a user has reached their subscription limit
 * @param {string} userId - The user ID
 * @param {string} resource - The resource
 * @returns {Promise<boolean>} - Whether the user has reached their limit
 */
export async function hasUserReachedSubscriptionLimit(userId, resource) {
  try {
    // Get the user's subscription
    const subscription = await getUserSubscription(userId)
    
    if (!subscription) {
      // Free tier
      const usageMetrics = await getUserUsageMetrics(userId, resource)
      
      // Free tier limit is 100 orders
      return (usageMetrics?.count || 0) >= 100
    }
    
    // Check the subscription tier
    switch (subscription.tier) {
      case 'basic':
        // Basic tier limit is 500 orders
        const basicUsageMetrics = await getUserUsageMetrics(userId, resource)
        return (basicUsageMetrics?.count || 0) >= 500
      
      case 'pro':
        // Pro tier has unlimited orders
        return false
      
      default:
        // Unknown tier, default to free tier
        const defaultUsageMetrics = await getUserUsageMetrics(userId, resource)
        return (defaultUsageMetrics?.count || 0) >= 100
    }
  } catch (error) {
    console.error('Error checking user subscription limit:', error)
    // Default to not reached to prevent blocking users
    return false
  }
}

export default {
  getUserById,
  getCurrentUserProfile,
  updateUserProfile,
  getUserShippingSettings,
  updateUserShippingSettings,
  getUserSubscription,
  getUserUsageMetrics,
  incrementUserUsageCount,
  hasUserReachedSubscriptionLimit,
}

