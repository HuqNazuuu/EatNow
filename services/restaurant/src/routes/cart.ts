import express from 'express'
import { isAuth } from '../middleware/isAuth.js'
import {
  addToCart,
  clearCart,
  decrementCartItem,
  fetchMyCard,
  incrementCartItem,
} from '../controllers/cart.js'

const router = express.Router()

router.post('/add', isAuth, addToCart)
router.get('/all', isAuth, fetchMyCard)
router.put('/inc', isAuth, incrementCartItem)
router.put('/dec', isAuth, decrementCartItem)
router.delete('/clear', isAuth, clearCart)

export default router
