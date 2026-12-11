import { createFileRoute, useParams } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import axios from 'axios'
import { restaurantService } from '../../..'
import MenuItems from '../../../../../components/MenuItems'
import RestaurantProfile from '../../../../../components/RestaurantProfile'
import type { IMenuItem, IRestaurant } from '../../../../../types'

export const Route = createFileRoute(
  '/_authenticated/restaurant/_restaurant-page/$id/',
)({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = useParams({
    from: '/_authenticated/restaurant/_restaurant-page/$id/',
  })

  const [restaurant, setRestaurant] = useState<IRestaurant | null>(null)
  const [menuItems, setMenuItems] = useState<IMenuItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  const fetchRestaurant = async () => {
    try {
      const { data } = await axios.get(
        `${restaurantService}/api/restaurant/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        },
      )
      setRestaurant(data || null)
    } catch (error: any) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMenuItems = async () => {
    try {
      const { data } = await axios.get(
        `${restaurantService}/api/item/all/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        },
      )
      setMenuItems(data)
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    if (id) {
      fetchRestaurant()
      fetchMenuItems()
    }
  }, [id])
  if (loading) {
    return (
      <div className='flex h-[60vh] items-center justify-center'>
        <p className='text-gray-500'>Loading restaurant...</p>
      </div>
    )
  }

  if (!restaurant) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-red-500'>{'No restaurant found.'}</p>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gray-50 px-4 py-6 space-y-6'>
      <div className='mx-auto max-w-6xl space-y-8'>
        {/* Restaurant Details */}
        <RestaurantProfile
          restaurant={restaurant}
          onUpdate={setRestaurant}
          isSeller={false}
        />
      </div>

      {/* Menu Items */}
      <section className='space-y-4'>
        <h2 className='text-xl font-bold'>Our Menu</h2>

        {menuItems.length > 0 ? (
          <MenuItems
            items={menuItems}
            onItemDeleted={() => {}}
            isSeller={false}
          />
        ) : (
          <p className='text-gray-500'>No menu items available.</p>
        )}
      </section>
    </div>
  )
}
