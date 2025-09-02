import axios from 'axios'
import { supabase } from './supabaseClient'

// API endpoint for shipping operations
const SHIPPING_API_ENDPOINT = '/api/shipping'

/**
 * Get the shipping provider client based on the user's settings
 * @returns {Promise<Object>} - The shipping provider client
 */
export async function getShippingProviderClient() {
  // Get the current user
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('User not authenticated')
  }
  
  // Get the user's shipping provider settings
  const { data: shippingSettings } = await supabase
    .from('shipping_settings')
    .select('provider, api_key')
    .eq('user_id', user.id)
    .single()
  
  if (!shippingSettings) {
    throw new Error('No shipping provider settings found')
  }
  
  // Create the client based on the provider
  switch (shippingSettings.provider) {
    case 'shippo':
      return createShippoClient(shippingSettings.api_key)
    case 'easypost':
      return createEasyPostClient(shippingSettings.api_key)
    case 'pirateship':
      return createPirateShipClient(shippingSettings.api_key)
    default:
      throw new Error(`Unsupported shipping provider: ${shippingSettings.provider}`)
  }
}

/**
 * Create a Shippo client
 * @param {string} apiKey - The Shippo API key
 * @returns {Object} - The Shippo client
 */
function createShippoClient(apiKey) {
  const client = axios.create({
    baseURL: 'https://api.goshippo.com',
    headers: {
      'Authorization': `ShippoToken ${apiKey}`,
      'Content-Type': 'application/json',
    },
  })
  
  return {
    /**
     * Create a shipping label
     * @param {Object} params - The shipping parameters
     * @returns {Promise<Object>} - The shipping label
     */
    async createLabel(params) {
      try {
        // Create the shipment
        const shipmentResponse = await client.post('/shipments', {
          address_from: params.from,
          address_to: params.to,
          parcels: [params.parcel],
          async: false,
        })
        
        // Get the cheapest rate
        const rates = shipmentResponse.data.rates
        const cheapestRate = rates.sort((a, b) => parseFloat(a.amount) - parseFloat(b.amount))[0]
        
        // Create the label
        const labelResponse = await client.post('/transactions', {
          rate: cheapestRate.object_id,
          async: false,
        })
        
        return {
          provider: 'shippo',
          trackingNumber: labelResponse.data.tracking_number,
          labelUrl: labelResponse.data.label_url,
          carrier: cheapestRate.provider,
          cost: cheapestRate.amount,
          currency: cheapestRate.currency,
          estimatedDays: cheapestRate.estimated_days,
        }
      } catch (error) {
        console.error('Error creating Shippo label:', error)
        throw error
      }
    },
    
    /**
     * Track a shipment
     * @param {string} trackingNumber - The tracking number
     * @param {string} carrier - The carrier
     * @returns {Promise<Object>} - The tracking information
     */
    async trackShipment(trackingNumber, carrier) {
      try {
        const response = await client.get(`/tracks/${carrier}/${trackingNumber}`)
        return response.data
      } catch (error) {
        console.error('Error tracking Shippo shipment:', error)
        throw error
      }
    },
  }
}

/**
 * Create an EasyPost client
 * @param {string} apiKey - The EasyPost API key
 * @returns {Object} - The EasyPost client
 */
function createEasyPostClient(apiKey) {
  const client = axios.create({
    baseURL: 'https://api.easypost.com/v2',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
  })
  
  return {
    /**
     * Create a shipping label
     * @param {Object} params - The shipping parameters
     * @returns {Promise<Object>} - The shipping label
     */
    async createLabel(params) {
      try {
        // Create the shipment
        const shipmentResponse = await client.post('/shipments', {
          from_address: params.from,
          to_address: params.to,
          parcel: params.parcel,
        })
        
        // Buy the cheapest rate
        const rates = shipmentResponse.data.rates
        const cheapestRate = rates.sort((a, b) => parseFloat(a.rate) - parseFloat(b.rate))[0]
        
        const labelResponse = await client.post(`/shipments/${shipmentResponse.data.id}/buy`, {
          rate: { id: cheapestRate.id },
        })
        
        return {
          provider: 'easypost',
          trackingNumber: labelResponse.data.tracking_code,
          labelUrl: labelResponse.data.postage_label.label_url,
          carrier: cheapestRate.carrier,
          cost: cheapestRate.rate,
          currency: cheapestRate.currency,
          estimatedDays: cheapestRate.delivery_days,
        }
      } catch (error) {
        console.error('Error creating EasyPost label:', error)
        throw error
      }
    },
    
    /**
     * Track a shipment
     * @param {string} trackingNumber - The tracking number
     * @param {string} carrier - The carrier
     * @returns {Promise<Object>} - The tracking information
     */
    async trackShipment(trackingNumber, carrier) {
      try {
        const response = await client.get(`/trackers/${trackingNumber}`)
        return response.data
      } catch (error) {
        console.error('Error tracking EasyPost shipment:', error)
        throw error
      }
    },
  }
}

/**
 * Create a PirateShip client
 * @param {string} apiKey - The PirateShip API key
 * @returns {Object} - The PirateShip client
 */
function createPirateShipClient(apiKey) {
  // PirateShip uses a custom API, so we'll use our own backend as a proxy
  return {
    /**
     * Create a shipping label
     * @param {Object} params - The shipping parameters
     * @returns {Promise<Object>} - The shipping label
     */
    async createLabel(params) {
      try {
        const response = await axios.post(`${SHIPPING_API_ENDPOINT}/pirateship/create-label`, {
          apiKey,
          from: params.from,
          to: params.to,
          parcel: params.parcel,
        })
        
        return {
          provider: 'pirateship',
          trackingNumber: response.data.tracking_number,
          labelUrl: response.data.label_url,
          carrier: response.data.carrier,
          cost: response.data.cost,
          currency: 'USD', // PirateShip only supports USD
          estimatedDays: response.data.estimated_days,
        }
      } catch (error) {
        console.error('Error creating PirateShip label:', error)
        throw error
      }
    },
    
    /**
     * Track a shipment
     * @param {string} trackingNumber - The tracking number
     * @param {string} carrier - The carrier
     * @returns {Promise<Object>} - The tracking information
     */
    async trackShipment(trackingNumber, carrier) {
      try {
        const response = await axios.get(`${SHIPPING_API_ENDPOINT}/pirateship/track`, {
          params: {
            apiKey,
            trackingNumber,
            carrier,
          },
        })
        
        return response.data
      } catch (error) {
        console.error('Error tracking PirateShip shipment:', error)
        throw error
      }
    },
  }
}

/**
 * Create a shipping label
 * @param {Object} params - The shipping parameters
 * @returns {Promise<Object>} - The shipping label
 */
export async function createShippingLabel(params) {
  try {
    const client = await getShippingProviderClient()
    return await client.createLabel(params)
  } catch (error) {
    console.error('Error creating shipping label:', error)
    throw error
  }
}

/**
 * Track a shipment
 * @param {string} trackingNumber - The tracking number
 * @param {string} carrier - The carrier
 * @returns {Promise<Object>} - The tracking information
 */
export async function trackShipment(trackingNumber, carrier) {
  try {
    const client = await getShippingProviderClient()
    return await client.trackShipment(trackingNumber, carrier)
  } catch (error) {
    console.error('Error tracking shipment:', error)
    throw error
  }
}

/**
 * Get shipping rates
 * @param {Object} params - The shipping parameters
 * @returns {Promise<Array>} - The shipping rates
 */
export async function getShippingRates(params) {
  try {
    const response = await axios.post(`${SHIPPING_API_ENDPOINT}/rates`, params)
    return response.data.rates
  } catch (error) {
    console.error('Error getting shipping rates:', error)
    throw error
  }
}

/**
 * Validate an address
 * @param {Object} address - The address to validate
 * @returns {Promise<Object>} - The validated address
 */
export async function validateAddress(address) {
  try {
    const response = await axios.post(`${SHIPPING_API_ENDPOINT}/validate-address`, { address })
    return response.data
  } catch (error) {
    console.error('Error validating address:', error)
    throw error
  }
}

export default {
  createShippingLabel,
  trackShipment,
  getShippingRates,
  validateAddress,
}

