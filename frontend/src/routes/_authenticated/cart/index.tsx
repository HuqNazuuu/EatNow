import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useAppData } from '../../../context/AppContext'
import { useState } from 'react'
import type { ICart, IMenuItem, IRestaurant } from '../../../types'
import { restaurantService } from '..'
import axios from 'axios'
import { toast } from 'react-hot-toast'

export const Route = createFileRoute('/_authenticated/cart/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { cart, subTotal, fetchCart } = useAppData()
  const navigate = useNavigate()

  const [loadingItemId, setLoadingItemId] = useState<string | null>(null)
  const [clearingCart, setClearingCart] = useState(false)

  const token = localStorage.getItem('token')

  // Empty cart UI
  if (!cart || cart.length === 0) {
    return (
      <div className='flex min-h-[60vh] flex-col items-center justify-center gap-4'>
        <p className='text-lg text-gray-500'>Your cart is empty</p>

        <button
          onClick={() => navigate({ to: '/' })}
          className='rounded-lg bg-[#E23774] px-5 py-2 text-white hover:bg-[#C1295D]'
        >
          Browse Restaurants
        </button>
      </div>
    )
  }

  const restaurant = cart[0].restaurantId as IRestaurant

  // Bill calculation
  const deliveryFee = subTotal < 250 ? 49 : 0
  const platformFee = subTotal * 0.05
  const grandTotal = subTotal + deliveryFee + platformFee

  // Increase item quantity
  const increaseQty = async (itemId: string) => {
    try {
      setLoadingItemId(itemId)

      await axios.put(
        `${restaurantService}/api/cart/inc`,
        { itemId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      await fetchCart()
    } catch (error) {
      toast.error('Failed to increase item quantity')
    } finally {
      setLoadingItemId(null)
    }
  }

  // Decrease item quantity
  const decreaseQty = async (itemId: string) => {
    try {
      setLoadingItemId(itemId)

      await axios.put(
        `${restaurantService}/api/cart/dec`,
        { itemId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      await fetchCart()
    } catch (error) {
      toast.error('Failed to decrease item quantity')
    } finally {
      setLoadingItemId(null)
    }
  }

  // Clear entire cart
  const clearCart = async () => {
    const confirmClear = window.confirm(
      'Are you sure you want to clear the cart?',
    )

    if (!confirmClear) return

    try {
      setClearingCart(true)

      await axios.delete(`${restaurantService}/api/cart/clear`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      await fetchCart()
      toast.success('Cart cleared successfully')
    } catch (error) {
      toast.error('Failed to clear cart')
    } finally {
      setClearingCart(false)
    }
  }

  // Navigate to checkout
  const handleCheckout = () => {
    if (!restaurant.isOpen) {
      return
    }
    navigate({ to: '/checkout' })
  }

  return (
    <div className='mx-auto max-w-5xl space-y-6 px-4 py-6'>
      {/* Restaurant information */}
      <div className='rounded-xl bg-white p-4 shadow-sm'>
        <div className='flex items-center justify-between gap-4'>
          <div>
            <h2 className='text-xl font-semibold'>{restaurant.name}</h2>

            <p className='text-sm text-gray-500'>
              {restaurant.autoLocation.formattedAddress}
            </p>
          </div>

          <button
            onClick={clearCart}
            disabled={clearingCart}
            className='text-sm font-medium text-red-500 hover:text-red-700 disabled:opacity-50'
          >
            {clearingCart ? 'Clearing...' : 'Clear Cart'}
          </button>
        </div>
      </div>

      {/* Cart items */}
      <div className='space-y-4'>
        {cart.map((cartItem: ICart) => {
          const item = cartItem.itemId as IMenuItem
          const isLoading = loadingItemId === item._id

          return (
            <div
              key={item._id}
              className='flex items-center justify-between rounded-xl border-b bg-white p-4 shadow-sm transition hover:shadow-md'
            >
              {/* Item information */}
              <div className='flex items-center space-x-4'>
                <img
                  src={item.image}
                  alt={item.name}
                  className='h-16 w-16 rounded-md object-cover'
                />

                <div>
                  <h3 className='font-medium'>{item.name}</h3>

                  <p className='text-sm text-gray-500'>
                    ₹{item.price.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Quantity controls */}
              <div className='flex items-center space-x-3'>
                <button
                  onClick={() => decreaseQty(item._id)}
                  disabled={isLoading}
                  className='rounded-full bg-gray-200 px-3 py-1 hover:bg-gray-300 disabled:opacity-50'
                >
                  -
                </button>

                <span className='min-w-5 text-center font-medium'>
                  {cartItem.quantity}
                </span>

                <button
                  onClick={() => increaseQty(item._id)}
                  disabled={isLoading}
                  className='rounded-full bg-gray-200 px-3 py-1 hover:bg-gray-300 disabled:opacity-50'
                >
                  +
                </button>
              </div>

              {/* Item total */}
              <p className='font-semibold'>
                ₹{(item.price * cartItem.quantity).toFixed(2)}
              </p>
            </div>
          )
        })}
      </div>

      {/* Bill details */}
      <div className='rounded-xl bg-white p-5 shadow-sm'>
        <h2 className='mb-4 text-lg font-semibold'>Bill Details</h2>

        <div className='space-y-3 text-sm'>
          <div className='flex justify-between'>
            <span className='text-gray-500'>Item Total</span>
            <span>₹{subTotal.toFixed(2)}</span>
          </div>

          <div className='flex justify-between'>
            <span className='text-gray-500'>Delivery Fee</span>
            <span>
              {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}
            </span>
          </div>

          <div className='flex justify-between'>
            <span className='text-gray-500'>Platform Fee (5%)</span>
            <span>₹{platformFee.toFixed(2)}</span>
          </div>

          {subTotal < 250 && (
            <p className='text-xs text-gray-500'>
              Add item worth ₹{(250 - subTotal).toFixed(2)} more to get free
              delivery
            </p>
          )}

          <div className='border-t pt-3'>
            <div className='flex justify-between text-base font-semibold'>
              <span>Grand Total</span>
              <span>₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Checkout button */}
        <button
          onClick={handleCheckout}
          className={`mt-6 w-full rounded-lg  bg-[#E23774] py-3 font-semibold text-white transition hover:bg-[#C1295D] disabled:opacity-50 ${!restaurant.isOpen ? 'cursor-not-allowed opacity-50' : ''}`}
        >
          {restaurant.isOpen
            ? 'Proceed to Checkout · ₹' + grandTotal.toFixed(2)
            : 'Restaurant is closed'}
        </button>
      </div>
    </div>
  )
}
