import express from 'express'
import { createOrder, fetchOrdersForPayment } from '../controllers/order.js'
import { isAuth } from '../middleware/isAuth.js'

const router = express.Router()

router.post('/new', isAuth, createOrder)
router.get('/payment', isAuth, fetchOrdersForPayment)

export default router
