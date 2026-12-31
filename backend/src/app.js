import productRoutes from './routes/productRoutes.js'
import express from 'express'
import cors from 'cors'
import authRoutes from './routes/authRoutes.js'
import businessRoutes from './routes/businessRoutes.js'

const app = express()

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
}))

app.use(express.json({ limit: '10kb' }))

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'DukaFlow API is running!',
    timestamp: new Date().toISOString(),
  })
})

// API routes
app.use('/api/businesses/:businessId/products', productRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/businesses', businessRoutes)

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
  })
})

export default app
