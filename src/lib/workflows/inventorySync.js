import { TikTokShopAPI } from '../api/tiktokShopApi'
import { 
  getUserProducts, 
  updateProductInventory, 
  syncProductsFromTikTokShop 
} from '../models/productModel'
import { getCurrentUserProfile } from '../models/userModel'

/**
 * Sync inventory from TikTok Shop
 * @param {string} userId - The user ID
 * @returns {Promise<Array>} - The synced products
 */
export async function syncInventoryFromTikTokShop(userId) {
  try {
    // Get the TikTok Shop products
    const tiktokProducts = await TikTokShopAPI.getProducts()
    
    // Sync the products
    const syncedProducts = await syncProductsFromTikTokShop(userId, tiktokProducts)
    
    return syncedProducts
  } catch (error) {
    console.error('Error syncing inventory from TikTok Shop:', error)
    throw error
  }
}

/**
 * Sync inventory to TikTok Shop
 * @param {string} userId - The user ID
 * @returns {Promise<Array>} - The synced products
 */
export async function syncInventoryToTikTokShop(userId) {
  try {
    // Get the user's products
    const products = await getUserProducts(userId)
    
    // Format the inventory updates
    const inventoryUpdates = products.map(product => ({
      product_id: product.tiktok_product_id,
      inventory_count: product.inventory_count,
    }))
    
    // Update the inventory in TikTok Shop
    await TikTokShopAPI.updateInventory(inventoryUpdates)
    
    return products
  } catch (error) {
    console.error('Error syncing inventory to TikTok Shop:', error)
    throw error
  }
}

/**
 * Update product inventory
 * @param {string} productId - The product ID
 * @param {number} inventoryCount - The new inventory count
 * @param {boolean} syncToTikTokShop - Whether to sync to TikTok Shop
 * @returns {Promise<Object>} - The updated product
 */
export async function updateInventory(productId, inventoryCount, syncToTikTokShop = true) {
  try {
    // Update the product inventory
    const updatedProduct = await updateProductInventory(productId, inventoryCount)
    
    // Sync to TikTok Shop if enabled
    if (syncToTikTokShop && updatedProduct.tiktok_product_id) {
      await TikTokShopAPI.updateInventory([
        {
          product_id: updatedProduct.tiktok_product_id,
          inventory_count: inventoryCount,
        },
      ])
    }
    
    return updatedProduct
  } catch (error) {
    console.error('Error updating inventory:', error)
    throw error
  }
}

/**
 * Bulk update product inventory
 * @param {Array} updates - The inventory updates
 * @param {boolean} syncToTikTokShop - Whether to sync to TikTok Shop
 * @returns {Promise<Array>} - The updated products
 */
export async function bulkUpdateInventory(updates, syncToTikTokShop = true) {
  try {
    const updatedProducts = []
    const tiktokUpdates = []
    
    // Update each product
    for (const update of updates) {
      const updatedProduct = await updateProductInventory(update.productId, update.inventoryCount)
      updatedProducts.push(updatedProduct)
      
      // Add to TikTok Shop updates if applicable
      if (syncToTikTokShop && updatedProduct.tiktok_product_id) {
        tiktokUpdates.push({
          product_id: updatedProduct.tiktok_product_id,
          inventory_count: update.inventoryCount,
        })
      }
    }
    
    // Sync to TikTok Shop if enabled and there are updates
    if (syncToTikTokShop && tiktokUpdates.length > 0) {
      await TikTokShopAPI.updateInventory(tiktokUpdates)
    }
    
    return updatedProducts
  } catch (error) {
    console.error('Error bulk updating inventory:', error)
    throw error
  }
}

/**
 * Get low stock products
 * @param {string} userId - The user ID
 * @param {number} threshold - The low stock threshold
 * @returns {Promise<Array>} - The low stock products
 */
export async function getLowStockProducts(userId, threshold = 10) {
  try {
    const { data: lowStockProducts } = await supabase
      .from('products')
      .select('*')
      .eq('user_id', userId)
      .lt('inventory_count', threshold)
      .order('inventory_count', { ascending: true })
    
    return lowStockProducts
  } catch (error) {
    console.error('Error getting low stock products:', error)
    throw error
  }
}

/**
 * Schedule inventory sync
 * @param {string} userId - The user ID
 * @param {string} direction - The sync direction ('from' or 'to')
 * @param {number} intervalMinutes - The sync interval in minutes
 * @returns {Promise<Object>} - The sync schedule
 */
export async function scheduleInventorySync(userId, direction = 'from', intervalMinutes = 60) {
  try {
    // Get the user profile
    const userProfile = await getCurrentUserProfile()
    
    if (!userProfile) {
      throw new Error('User profile not found')
    }
    
    // Create or update the sync schedule
    const { data: syncSchedule } = await supabase
      .from('sync_schedules')
      .upsert({
        user_id: userId,
        type: 'inventory',
        direction,
        interval_minutes: intervalMinutes,
        last_sync: null,
        next_sync: new Date(Date.now() + intervalMinutes * 60 * 1000).toISOString(),
        active: true,
      })
      .select()
      .single()
    
    return syncSchedule
  } catch (error) {
    console.error('Error scheduling inventory sync:', error)
    throw error
  }
}

export default {
  syncInventoryFromTikTokShop,
  syncInventoryToTikTokShop,
  updateInventory,
  bulkUpdateInventory,
  getLowStockProducts,
  scheduleInventorySync,
}

