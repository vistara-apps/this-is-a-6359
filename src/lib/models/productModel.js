import { supabase } from '../api/supabaseClient'
import { fetchData, updateData, insertData } from '../api/supabaseClient'

/**
 * Get products for a user
 * @param {string} userId - The user ID
 * @param {Object} options - Query options
 * @returns {Promise<Array>} - The products
 */
export async function getUserProducts(userId, options = {}) {
  try {
    const {
      active,
      search,
      page = 1,
      limit = 20,
      sortBy = 'name',
      sortDirection = 'asc',
    } = options
    
    let query = supabase
      .from('products')
      .select('*')
      .eq('user_id', userId)
      .order(sortBy, { ascending: sortDirection === 'asc' })
      .range((page - 1) * limit, page * limit - 1)
    
    // Apply filters
    if (active !== undefined) {
      query = query.eq('active', active)
    }
    
    if (search) {
      query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%`)
    }
    
    const { data: products, error } = await query
    
    if (error) {
      throw error
    }
    
    return products
  } catch (error) {
    console.error('Error getting user products:', error)
    throw error
  }
}

/**
 * Get a product by ID
 * @param {string} productId - The product ID
 * @returns {Promise<Object>} - The product
 */
export async function getProductById(productId) {
  try {
    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', productId)
      .single()
    
    if (error) {
      throw error
    }
    
    return product
  } catch (error) {
    console.error('Error getting product by ID:', error)
    throw error
  }
}

/**
 * Get a product by TikTok Shop product ID
 * @param {string} tiktokProductId - The TikTok Shop product ID
 * @returns {Promise<Object>} - The product
 */
export async function getProductByTikTokProductId(tiktokProductId) {
  try {
    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('tiktok_product_id', tiktokProductId)
      .single()
    
    if (error) {
      throw error
    }
    
    return product
  } catch (error) {
    console.error('Error getting product by TikTok Shop product ID:', error)
    throw error
  }
}

/**
 * Create a product
 * @param {Object} productData - The product data
 * @returns {Promise<Object>} - The created product
 */
export async function createProduct(productData) {
  try {
    const { data: product, error } = await supabase
      .from('products')
      .insert(productData)
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    return product
  } catch (error) {
    console.error('Error creating product:', error)
    throw error
  }
}

/**
 * Update a product
 * @param {string} productId - The product ID
 * @param {Object} updates - The updates to apply
 * @returns {Promise<Object>} - The updated product
 */
export async function updateProduct(productId, updates) {
  try {
    const { data: updatedProduct, error } = await supabase
      .from('products')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', productId)
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    return updatedProduct
  } catch (error) {
    console.error('Error updating product:', error)
    throw error
  }
}

/**
 * Update a product's inventory
 * @param {string} productId - The product ID
 * @param {number} inventoryCount - The new inventory count
 * @returns {Promise<Object>} - The updated product
 */
export async function updateProductInventory(productId, inventoryCount) {
  return updateProduct(productId, { inventory_count: inventoryCount })
}

/**
 * Sync products from TikTok Shop
 * @param {string} userId - The user ID
 * @param {Array} tiktokProducts - The TikTok Shop products
 * @returns {Promise<Array>} - The synced products
 */
export async function syncProductsFromTikTokShop(userId, tiktokProducts) {
  try {
    const syncedProducts = []
    
    for (const tiktokProduct of tiktokProducts) {
      // Check if the product already exists
      const { data: existingProduct } = await supabase
        .from('products')
        .select('id')
        .eq('user_id', userId)
        .eq('tiktok_product_id', tiktokProduct.id)
        .single()
      
      if (existingProduct) {
        // Update the existing product
        const updatedProduct = await updateProduct(existingProduct.id, {
          name: tiktokProduct.name,
          sku: tiktokProduct.sku,
          inventory_count: tiktokProduct.inventory_count,
          price: tiktokProduct.price,
          currency: tiktokProduct.currency,
          images: tiktokProduct.images,
          description: tiktokProduct.description,
          attributes: tiktokProduct.attributes,
          active: tiktokProduct.active,
        })
        
        syncedProducts.push(updatedProduct)
      } else {
        // Create a new product
        const newProduct = await createProduct({
          user_id: userId,
          tiktok_product_id: tiktokProduct.id,
          name: tiktokProduct.name,
          sku: tiktokProduct.sku,
          inventory_count: tiktokProduct.inventory_count,
          price: tiktokProduct.price,
          currency: tiktokProduct.currency,
          images: tiktokProduct.images,
          description: tiktokProduct.description,
          attributes: tiktokProduct.attributes,
          active: tiktokProduct.active,
        })
        
        syncedProducts.push(newProduct)
      }
    }
    
    return syncedProducts
  } catch (error) {
    console.error('Error syncing products from TikTok Shop:', error)
    throw error
  }
}

/**
 * Get product statistics for a user
 * @param {string} userId - The user ID
 * @returns {Promise<Object>} - The product statistics
 */
export async function getProductStatistics(userId) {
  try {
    // Get total products
    const { data: totalProducts, error: totalProductsError } = await supabase
      .from('products')
      .select('id', { count: 'exact' })
      .eq('user_id', userId)
    
    if (totalProductsError) {
      throw totalProductsError
    }
    
    // Get active products
    const { data: activeProducts, error: activeProductsError } = await supabase
      .from('products')
      .select('id', { count: 'exact' })
      .eq('user_id', userId)
      .eq('active', true)
    
    if (activeProductsError) {
      throw activeProductsError
    }
    
    // Get low stock products
    const { data: lowStockProducts, error: lowStockProductsError } = await supabase
      .from('products')
      .select('*')
      .eq('user_id', userId)
      .lt('inventory_count', 10)
      .order('inventory_count', { ascending: true })
      .limit(5)
    
    if (lowStockProductsError) {
      throw lowStockProductsError
    }
    
    // Get total inventory value
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('inventory_count, price')
      .eq('user_id', userId)
    
    if (productsError) {
      throw productsError
    }
    
    const totalInventoryValue = products.reduce(
      (acc, product) => acc + (product.inventory_count * product.price || 0),
      0
    )
    
    return {
      totalProducts: totalProducts.length,
      activeProducts: activeProducts.length,
      lowStockProducts,
      totalInventoryValue,
    }
  } catch (error) {
    console.error('Error getting product statistics:', error)
    throw error
  }
}

export default {
  getUserProducts,
  getProductById,
  getProductByTikTokProductId,
  createProduct,
  updateProduct,
  updateProductInventory,
  syncProductsFromTikTokShop,
  getProductStatistics,
}

