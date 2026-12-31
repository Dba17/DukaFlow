import crypto from 'node:crypto'
import pool from '../config/database.js'

// POST /api/businesses
export async function createBusiness(req, res) {
  const { name, phone, address } = req.body

  if (!name || !String(name).trim()) {
    return res.status(400).json({
      success: false,
      message: 'Business name is required',
    })
  }

  const businessName = String(name).trim()

  if (businessName.length > 150) {
    return res.status(400).json({
      success: false,
      message: 'Business name cannot exceed 150 characters',
    })
  }

  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    // Generate a URL-friendly unique slug
    const baseSlug = businessName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 140)

    const slug = `${baseSlug || 'business'}-${crypto.randomUUID().slice(0, 8)}`

    // Create the business
    const businessResult = await client.query(
      `INSERT INTO businesses (name, slug, phone, address)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, slug, phone, address, created_at`,
      [
        businessName,
        slug,
        phone ? String(phone).trim() : null,
        address ? String(address).trim() : null,
      ]
    )

    const business = businessResult.rows[0]

    // Add the registering user as the business owner
    await client.query(
      `INSERT INTO business_members (business_id, user_id, role)
       VALUES ($1, $2, 'owner')`,
      [business.id, req.user.id]
    )

    await client.query('COMMIT')

    return res.status(201).json({
      success: true,
      message: 'Business created successfully',
      business,
      membership: {
        userId: req.user.id,
        role: 'owner',
      },
    })
  } catch (error) {
    await client.query('ROLLBACK')

    console.error('Business creation error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to create business',
    })
  } finally {
    client.release()
  }
}

// GET /api/businesses
export async function getMyBusinesses(req, res) {
  try {
    const result = await pool.query(
      `SELECT
         b.id,
         b.name,
         b.slug,
         b.phone,
         b.address,
         bm.role,
         bm.created_at AS joined_at
       FROM business_members bm
       JOIN businesses b ON b.id = bm.business_id
       WHERE bm.user_id = $1
       ORDER BY bm.created_at DESC`,
      [req.user.id]
    )

    return res.status(200).json({
      success: true,
      businesses: result.rows,
    })
  } catch (error) {
    console.error('Business retrieval error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve businesses',
    })
  }
}
