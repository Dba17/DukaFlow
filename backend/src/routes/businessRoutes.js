
import { Router } from 'express'

import {
  createBusiness,
  getMyBusinesses,
} from '../controllers/businessController.js'

import { authenticateToken } from '../middleware/authMiddleware.js'

const router = Router()

// All business routes require authentication
router.use(authenticateToken)

router.post('/', createBusiness)
router.get('/', getMyBusinesses)

export default router
