import axios from 'axios'
import { supabase } from './supabaseClient'

// Base URL for TikTok Shop API
const TIKTOK_SHOP_API_BASE_URL = 'https://open-api.tiktokshop.com'

/**
 * Create an authenticated API client for TikTok Shop
 * @param {string} accessToken - The OAuth access token
 * @returns {Object} - The API client
 */
export function createTikTokShopClient(accessToken) {
  const client = axios.create({
    baseURL: TIKTOK_SHOP_API_BASE_URL,
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  })

  // Add response interceptor for error handling
  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config
      
      // Handle token expiration
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true
        
        try {
          // Refresh the token
          const newToken = await refreshTikTokShopToken()
          
          // Update the authorization header
          originalRequest.headers['Authorization'] = `Bearer ${newToken}`
          
          // Retry the request
          return client(originalRequest)
        } catch (refreshError) {
          // If token refresh fails, redirect to login
          console.error('Failed to refresh TikTok Shop token:', refreshError)
          // Force re-authentication
          window.location.href = '/connect-tiktok'
          return Promise.reject(refreshError)
        }
      }
      
      return Promise.reject(error)
    }
  )

  return client
}

/**
 * Refresh the TikTok Shop access token
 * @returns {Promise<string>} - The new access token
 */
async function refreshTikTokShopToken() {
  // Get the current user
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('User not authenticated')
  }
  
  // Get the refresh token from the user's metadata
  const { data: userProfile } = await supabase
    .from('user_profiles')
    .select('tiktok_refresh_token')
    .eq('user_id', user.id)
    .single()
  
  if (!userProfile?.tiktok_refresh_token) {
    throw new Error('No TikTok Shop refresh token found')
  }
  
  // Call the token refresh endpoint
  const response = await axios.post(
    `${TIKTOK_SHOP_API_BASE_URL}/api/v2/token/refresh`,
    {
      refresh_token: userProfile.tiktok_refresh_token,
    }
  )
  
  if (!response.data?.access_token) {
    throw new Error('Failed to refresh TikTok Shop token')
  }
  
  // Update the tokens in the database
  await supabase
    .from('user_profiles')
    .update({
      tiktok_access_token: response.data.access_token,
      tiktok_refresh_token: response.data.refresh_token,
      tiktok_token_expires_at: new Date(Date.now() + response.data.expires_in * 1000).toISOString(),
    })
    .eq('user_id', user.id)
  
  return response.data.access_token
}

/**
 * Get the TikTok Shop client for the current user
 * @returns {Promise<Object>} - The TikTok Shop client
 */
export async function getTikTokShopClient() {
  // Get the current user
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('User not authenticated')
  }
  
  // Get the access token from the user's metadata
  const { data: userProfile } = await supabase
    .from('user_profiles')
    .select('tiktok_access_token, tiktok_token_expires_at')
    .eq('user_id', user.id)
    .single()
  
  if (!userProfile?.tiktok_access_token) {
    throw new Error('No TikTok Shop access token found')
  }
  
  // Check if the token is expired
  const tokenExpiresAt = new Date(userProfile.tiktok_token_expires_at)
  const isTokenExpired = tokenExpiresAt <= new Date()
  
  // If the token is expired, refresh it
  if (isTokenExpired) {
    const newToken = await refreshTikTokShopToken()
    return createTikTokShopClient(newToken)
  }
  
  // Otherwise, use the existing token
  return createTikTokShopClient(userProfile.tiktok_access_token)
}

/**
 * TikTok Shop API endpoints
 */
export const TikTokShopAPI = {
  /**
   * Get orders from TikTok Shop
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} - The orders
   */
  async getOrders(params = {}) {
    const client = await getTikTokShopClient()
    const response = await client.get('/api/orders/list', { params })
    return response.data
  },
  
  /**
   * Get order details from TikTok Shop
   * @param {string} orderId - The order ID
   * @returns {Promise<Object>} - The order details
   */
  async getOrderDetails(orderId) {
    const client = await getTikTokShopClient()
    const response = await client.get(`/api/orders/detail`, {
      params: { order_id: orderId }
    })
    return response.data
  },
  
  /**
   * Update order status in TikTok Shop
   * @param {string} orderId - The order ID
   * @param {string} trackingNumber - The tracking number
   * @param {string} carrier - The shipping carrier
   * @returns {Promise<Object>} - The response
   */
  async shipOrder(orderId, trackingNumber, carrier) {
    const client = await getTikTokShopClient()
    const response = await client.post('/api/orders/ship', {
      order_id: orderId,
      tracking_number: trackingNumber,
      provider_name: carrier,
    })
    return response.data
  },
  
  /**
   * Get products from TikTok Shop
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} - The products
   */
  async getProducts(params = {}) {
    const client = await getTikTokShopClient()
    const response = await client.get('/api/products/list', { params })
    return response.data
  },
  
  /**
   * Get product details from TikTok Shop
   * @param {string} productId - The product ID
   * @returns {Promise<Object>} - The product details
   */
  async getProductDetails(productId) {
    const client = await getTikTokShopClient()
    const response = await client.get(`/api/products/detail`, {
      params: { product_id: productId }
    })
    return response.data
  },
  
  /**
   * Update product inventory in TikTok Shop
   * @param {Array} inventoryUpdates - The inventory updates
   * @returns {Promise<Object>} - The response
   */
  async updateInventory(inventoryUpdates) {
    const client = await getTikTokShopClient()
    const response = await client.post('/api/inventory/sync', {
      inventory_updates: inventoryUpdates,
    })
    return response.data
  },
}

export default TikTokShopAPI

