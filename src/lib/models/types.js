/**
 * @typedef {Object} User
 * @property {string} userId - The user ID
 * @property {string} email - The user's email
 * @property {string} tiktokShopId - The TikTok Shop ID
 * @property {string} subscriptionTier - The subscription tier
 * @property {Object} paymentInfo - The payment information
 */

/**
 * @typedef {Object} Order
 * @property {string} orderId - The order ID
 * @property {string} tiktokOrderId - The TikTok Shop order ID
 * @property {Object} customerInfo - The customer information
 * @property {Array<OrderItem>} items - The order items
 * @property {Object} shippingAddress - The shipping address
 * @property {string} trackingNumber - The tracking number
 * @property {string} status - The order status
 * @property {string} createdAt - The creation date
 * @property {string} updatedAt - The last update date
 */

/**
 * @typedef {Object} OrderItem
 * @property {string} itemId - The item ID
 * @property {string} productId - The product ID
 * @property {string} sku - The SKU
 * @property {string} name - The product name
 * @property {number} quantity - The quantity
 * @property {number} price - The price
 * @property {string} currency - The currency
 * @property {Object} attributes - The product attributes
 */

/**
 * @typedef {Object} Product
 * @property {string} productId - The product ID
 * @property {string} tiktokProductId - The TikTok Shop product ID
 * @property {string} sku - The SKU
 * @property {string} name - The product name
 * @property {number} inventoryCount - The inventory count
 * @property {number} price - The price
 * @property {string} currency - The currency
 * @property {Array<string>} images - The product images
 * @property {string} description - The product description
 * @property {Object} attributes - The product attributes
 * @property {boolean} active - Whether the product is active
 */

/**
 * @typedef {Object} Shipment
 * @property {string} shipmentId - The shipment ID
 * @property {string} orderId - The order ID
 * @property {string} carrier - The carrier
 * @property {string} trackingNumber - The tracking number
 * @property {string} labelUrl - The label URL
 * @property {string} shippedAt - The shipping date
 * @property {string} status - The shipment status
 * @property {Object} trackingInfo - The tracking information
 */

/**
 * @typedef {Object} ShippingSettings
 * @property {string} provider - The shipping provider
 * @property {string} apiKey - The API key
 * @property {Object} defaultFrom - The default from address
 * @property {Array<ShippingRule>} rules - The shipping rules
 */

/**
 * @typedef {Object} ShippingRule
 * @property {string} name - The rule name
 * @property {Object} conditions - The rule conditions
 * @property {Object} actions - The rule actions
 */

/**
 * @typedef {Object} Subscription
 * @property {string} id - The subscription ID
 * @property {string} userId - The user ID
 * @property {string} tier - The subscription tier
 * @property {string} status - The subscription status
 * @property {string} startDate - The start date
 * @property {string} endDate - The end date
 * @property {string} renewalDate - The renewal date
 * @property {number} amount - The subscription amount
 * @property {string} currency - The currency
 * @property {string} stripeSubscriptionId - The Stripe subscription ID
 */

/**
 * @typedef {Object} UsageMetrics
 * @property {string} id - The usage metrics ID
 * @property {string} userId - The user ID
 * @property {string} resource - The resource
 * @property {number} count - The usage count
 * @property {string} period - The usage period
 * @property {string} updatedAt - The last update date
 */

/**
 * @typedef {Object} WebhookEvent
 * @property {string} id - The event ID
 * @property {string} type - The event type
 * @property {string} source - The event source
 * @property {Object} data - The event data
 * @property {string} createdAt - The creation date
 * @property {boolean} processed - Whether the event has been processed
 * @property {string} processedAt - The processing date
 */

/**
 * Order status enum
 * @readonly
 * @enum {string}
 */
export const OrderStatus = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
}

/**
 * Shipment status enum
 * @readonly
 * @enum {string}
 */
export const ShipmentStatus = {
  PENDING: 'pending',
  LABEL_CREATED: 'label_created',
  IN_TRANSIT: 'in_transit',
  DELIVERED: 'delivered',
  EXCEPTION: 'exception',
}

/**
 * Subscription tier enum
 * @readonly
 * @enum {string}
 */
export const SubscriptionTier = {
  FREE: 'free',
  BASIC: 'basic',
  PRO: 'pro',
}

/**
 * Subscription status enum
 * @readonly
 * @enum {string}
 */
export const SubscriptionStatus = {
  ACTIVE: 'active',
  PAST_DUE: 'past_due',
  CANCELED: 'canceled',
  UNPAID: 'unpaid',
  TRIALING: 'trialing',
}

/**
 * Shipping provider enum
 * @readonly
 * @enum {string}
 */
export const ShippingProvider = {
  SHIPPO: 'shippo',
  EASYPOST: 'easypost',
  PIRATESHIP: 'pirateship',
}

/**
 * Webhook event type enum
 * @readonly
 * @enum {string}
 */
export const WebhookEventType = {
  ORDER_CREATED: 'order.created',
  ORDER_UPDATED: 'order.updated',
  ORDER_CANCELLED: 'order.cancelled',
  PRODUCT_UPDATED: 'product.updated',
  SUBSCRIPTION_UPDATED: 'subscription.updated',
}

/**
 * Webhook event source enum
 * @readonly
 * @enum {string}
 */
export const WebhookEventSource = {
  TIKTOK_SHOP: 'tiktok_shop',
  STRIPE: 'stripe',
  SHIPPING: 'shipping',
}

