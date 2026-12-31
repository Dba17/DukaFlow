
import pool from '../config/database.js'

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Verify that the logged-in user belongs to this business.
async function hasBusinessAccess(businessId, userId) {
  const result = await pool.query(
    `SELECT role
     FROM business_members
     WHERE business_id = $1 AND user_id = $2`,
    [businessId, userId]
  )

  return result.rows[0] || null
}

// Validate non-negative numeric values.
function isValidNumber(value) {
  return (
    value !== null &&
    value !== undefined &&
    value !== '' &&
    Number.isFinite(Number(value)) &&
    Number(value) >= 0
  )
}

// POST /api/businesses/:businessId/products
export async function createProduct(req, res) {
  const { businessId } = req.params

  if (!UUID_PATTERN.test(businessId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid business ID',
    })
  }

  try {
    const membership = await hasBusinessAccess(businessId, req.user.id)

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this business',
      })
    }

    const {
      name,
      categoryId,
      sku,
      description,
      imageUrl,
      costPrice = 0,
      sellingPrice,
      currentStock = 0,
      lowStockThreshold = 5,
    } = req.body || {}

    const productName = String(name || '').trim()

    if (!productName || productName.length > 180) {
      return res.status(400).json({
        success: false,
        message: 'Product name is required and must not exceed 180 characters',
      })
    }

    if (!isValidNumber(costPrice) || !isValidNumber(sellingPrice)) {
      return res.status(400).json({
        success: false,
        message: 'Cost price and selling price must be valid non-negative numbers',
      })
    }

    if (
      !isValidNumber(currentStock) ||
      !isValidNumber(lowStockThreshold)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Stock and low-stock threshold must be valid non-negative numbers',
      })
    }

    if (categoryId && !UUID_PATTERN.test(categoryId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID',
      })
    }

    const result = await pool.query(
      `INSERT INTO products (
        business_id,
        category_id,
        name,
        sku,
        description,
        image_url,
        cost_price,
        selling_price,
        current_stock,
        low_stock_threshold
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        businessId,
        categoryId || null,
        productName,
        sku ? String(sku).trim() : null,
        description ? String(description).trim() : null,
        imageUrl ? String(imageUrl).trim() : null,
        Number(costPrice),
        Number(sellingPrice),
        Number(currentStock),
        Number(lowStockThreshold),
      ]
    )

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product: result.rows[0],
    })
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'A product with this SKU already exists in this business',
      })
    }

    if (error.code === '23503') {
      return res.status(400).json({
        success: false,
        message: 'The selected category does not belong to this business',
      })
    }

    console.error('Product creation error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to create product',
    })
  }
}

// GET /api/businesses/:businessId/products
export async function getProducts(req, res) {
  const { businessId } = req.params

  if (!UUID_PATTERN.test(businessId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid business ID',
    })
  }

  try {
    const membership = await hasBusinessAccess(businessId, req.user.id)

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this business',
      })
    }

    const values = [businessId]
    const conditions = ['p.business_id = $1']

    if (req.query.search) {
      values.push(`%${String(req.query.search).trim()}%`)
      conditions.push(
        `(p.name ILIKE $${values.length} OR p.sku ILIKE $${values.length})`
      )
    }

    if (req.query.categoryId) {
      if (!UUID_PATTERN.test(req.query.categoryId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid category ID',
        })
      }

      values.push(req.query.categoryId)
      conditions.push(`p.category_id = $${values.length}`)
    }

    if (req.query.active === 'true' || req.query.active === 'false') {
      values.push(req.query.active === 'true')
      conditions.push(`p.is_active = $${values.length}`)
    }

    const result = await pool.query(
      `SELECT
        p.*,
        c.name AS category_name
       FROM products p
       LEFT JOIN categories c
         ON c.id = p.category_id
        AND c.business_id = p.business_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY p.created_at DESC`,
      values
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      products: result.rows,
    })
  } catch (error) {
    console.error('Product retrieval error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve products',
    })
  }
}

// PUT /api/businesses/:businessId/products/:productId
export async function updateProduct(req, res) {
  const { businessId, productId } = req.params

  if (
    !UUID_PATTERN.test(businessId) ||
    !UUID_PATTERN.test(productId)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid business ID or product ID',
    })
  }

  try {
    const membership = await hasBusinessAccess(businessId, req.user.id)

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this business',
      })
    }

    const allowedFields = {
      name: 'name',
      categoryId: 'category_id',
      sku: 'sku',
      description: 'description',
      imageUrl: 'image_url',
      costPrice: 'cost_price',
      sellingPrice: 'selling_price',
      currentStock: 'current_stock',
      lowStockThreshold: 'low_stock_threshold',
      isActive: 'is_active',
    }

    const updates = []
    const values = []

    for (const [field, column] of Object.entries(allowedFields)) {
      if (!Object.hasOwn(req.body || {}, field)) continue

      let value = req.body[field]

      if (field === 'name') {
        value = String(value || '').trim()

        if (!value || value.length > 180) {
          return res.status(400).json({
            success: false,
            message: 'Product name must be between 1 and 180 characters',
          })
        }
      }

      if (
        ['costPrice', 'sellingPrice', 'currentStock', 'lowStockThreshold'].includes(field)
      ) {
        if (!isValidNumber(value)) {
          return res.status(400).json({
            success: false,
            message: `${field} must be a valid non-negative number`,
          })
        }

        value = Number(value)
      }

      if (field === 'categoryId' && value) {
        if (!UUID_PATTERN.test(value)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid category ID',
          })
        }
      }

      if (field === 'isActive' && typeof value !== 'boolean') {
        return res.status(400).json({
          success: false,
          message: 'isActive must be true or false',
        })
      }

      if (['sku', 'description', 'imageUrl'].includes(field)) {
        value = value === null ? null : String(value).trim() || null
      }

      if (field === 'categoryId' && !value) {
        value = null
      }

      values.push(value)
      updates.push(`${column} = $${values.length}`)
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid product fields were provided',
      })
    }

    values.push(businessId, productId)

    const result = await pool.query(
      `UPDATE products
       SET ${updates.join(', ')},
           updated_at = NOW()
       WHERE business_id = $${values.length - 1}
         AND id = $${values.length}
       RETURNING *`,
      values
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product: result.rows[0],
    })
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'A product with this SKU already exists in this business',
      })
    }

    if (error.code === '23503') {
      return res.status(400).json({
        success: false,
        message: 'The selected category does not belong to this business',
      })
    }

    console.error('Product update error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update product',
    })
  }
}

// DELETE /api/businesses/:businessId/products/:productId
// Archive instead of permanently deleting product history.
export async function deleteProduct(req, res) {
  const { businessId, productId } = req.params

  if (
    !UUID_PATTERN.test(businessId) ||
    !UUID_PATTERN.test(productId)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid business ID or product ID',
    })
  }

  try {
    const membership = await hasBusinessAccess(businessId, req.user.id)

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this business',
      })
    }

    const result = await pool.query(
      `UPDATE products
       SET is_active = FALSE,
           updated_at = NOW()
       WHERE business_id = $1
         AND id = $2
       RETURNING id`,
      [businessId, productId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Product archived successfully',
    })
  } catch (error) {
    console.error('Product archive error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to archive product',
    })
  }
}
