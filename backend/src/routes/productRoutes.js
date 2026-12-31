
import { Router } from 'express'

import {
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js'

import { authenticateToken } from '../middleware/authMiddleware.js'

const router = Router({ mergeParams: true })

router.use(authenticateToken)

router.post('/', createProduct)
router.get('/', getProducts)
router.put('/:productId', updateProduct)
router.delete('/:productId', deleteProduct)

export default router
