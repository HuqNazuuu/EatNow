import { AuthenticatedRequest } from '../middleware/isAuth.js'
import TryCatch from '../middleware/trycatch.js'
import Address from '../models/address.js'
import Cart from '../models/cart.js'
import { IMenuItem } from '../models/MenuItems.js'
import Restaurant, { IRestaurant } from '../models/Restaurant.js'
import Order from '../models/order.js'

export const createOrder = TryCatch(async (req: AuthenticatedRequest, res) => {
  const user = req.user
  if (!user) {
    return res.status(401).json({ message: 'Unauthorized' })
  }

  const { paymetMethod, distance, addressId } = req.body

  if (!addressId) {
    return res.status(400).json({ message: 'Address ID is required' })
  }

  const address = await Address.findById({ _id: addressId, userId: user._id })

  if (!address) {
    return res.status(404).json({ message: 'Address not found' })
  }

  const cartItems = await Cart.find({ userId: user._id })
    .populate<{ itemId: IMenuItem }>('itemId')
    .populate<{ restaurantId: IRestaurant }>('restaurantId')

  if (cartItems.length === 0) {
    return res.status(400).json({ message: 'Cart is empty' })
  }

  const firstCartItem = cartItems[0]

  if (!firstCartItem || !firstCartItem.restaurantId) {
    return res.status(400).json({ message: 'Invalid cart Data' })
  }

  const restaurantId = firstCartItem.restaurantId._id

  const restaurant = await Restaurant.findById(restaurantId)

  if (!restaurant) {
    return res.status(404).json({ message: 'Restaurant not found' })
  }

  if (!restaurant.isOpen) {
    return res
      .status(400)
      .json({ message: 'Sorry, This restaurant is closed.' })
  }

  let subTotal = 0

  const orderItems = cartItems.map((cartItem) => {
    const item = cartItem.itemId as IMenuItem

    if (!item) {
      throw new Error('Item not found in cart')
    }

    const itemTotal = item.price * cartItem.quantity
    subTotal += itemTotal

    return {
      itemId: item._id.toString(),
      name: item.name,
      quantity: cartItem.quantity,
      price: item.price,
    }
  })

  const deliveryFee = subTotal < 250 ? 49 : 0
  const platformFee = subTotal * 0.05
  const totalAmount = subTotal + deliveryFee + platformFee

  const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

  const [longitude, latitude] = address.location.coordinates

  const riderAmount = Math.ceil(distance * 10)

  const order = await Order.create({
    userId: user._id.toString(),
    restaurantId: restaurant._id.toString(),
    restaurantName: restaurant.name,
    riderId: null,
    riderAmount,
    distance,
    items: orderItems,
    subTotal,
    deliveryFee,
    platformFee,
    totalAmount,
    addressId: address._id.toString(),
    deliveryAddress: {
      formattedAddress: address.formattedAddress,
      mobile: address.mobile,
      latitude,
      longitude,
    },
    status: 'placed',
    paymentMethod: paymetMethod,
    paymentStatus: 'pending',
    expiresAt,
  })

  await Cart.deleteMany({ userId: user._id })

  return res.status(201).json({
    message: 'Order created successfully',
    orderId: order._id.toString(),
    amount: totalAmount,
  })
})

export const fetchOrdersForPayment = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const user = req.user
    if (req.headers['x-internal-key'] !== process.env.INTERNAL_SERVICE_KEY) {
      return res.status(403).json({ message: 'Forbidden' })
    }

    const order = await Order.findById(req.params.orderId)

    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    if (order.paymentStatus !== 'pending') {
      return res
        .status(400)
        .json({ message: 'Payment already processed for this order' })
    }

    res.json({
      orderId: order._id.toString(),
      amount: order.totalAmount,
      currency: 'INR',
    })
  },
)
