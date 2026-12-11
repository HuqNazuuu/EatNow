import { useEffect, useState } from 'react'
import { useAppData } from '../context/AppContext'
import { useNavigate, useSearch } from '@tanstack/react-router'
import type { IRestaurant } from '../types'
import axios from 'axios'
import { restaurantService } from '../routes/_authenticated'
import RestaurantCard from './RestaurantCard'

function Home() {
  const { location } = useAppData()

  const searchParams = useSearch({ strict: false }) as { search?: string }
  const navigate = useNavigate()
  const [search, setSearch] = useState(searchParams.search || '')

  const [restaurants, setRestaurants] = useState<IRestaurant[]>([])
  const [loading, setLoading] = useState(true)

  const getDistanceKM = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number => {
    const R = 6371

    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    return +(R * c).toFixed(2)
  }

  const fetchRestaurants = async () => {
    if (location?.latitude == null || location?.longitude == null) {
      return
    }

    try {
      setLoading(true)

      const { data } = await axios.get(
        `${restaurantService}/api/restaurant/all`,
        {
          params: {
            latitude: location?.latitude,
            longitude: location?.longitude,
            search,
          },
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        },
      )
      setRestaurants(data.restaurants ?? [])
    } catch (error: any) {
      console.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (location?.latitude == null || location?.longitude == null) {
      return
    }

    fetchRestaurants()
  }, [location, search])

  if (loading) {
    return (
      <div className='flex h-[60vh] items-center justify-center'>
        <p className='text-gray-500'>Getting your location...</p>
      </div>
    )
  }

  if (!location) {
    return (
      <div className='flex h-[60vh] items-center justify-center'>
        <p className='text-gray-500'>
          Location is required to find nearby restaurants.
        </p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className='flex h-[60vh] items-center justify-center'>
        <p className='text-gray-500'>Finding restaurants near you...</p>
      </div>
    )
  }

  return (
    <div className='mx-auto max-w-7xl px-4 py-6'>
      {restaurants.length > 0 ? (
        <div className='grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4'>
          {restaurants.map((res) => {
            const [resLng, resLat] = res.autoLocation.coordinates

            const distance = getDistanceKM(
              location.latitude,
              location.longitude,
              resLat,
              resLng,
            )

            return (
              <RestaurantCard
                key={res._id}
                id={res._id}
                name={res.name}
                image={res.image ?? ''}
                distance={`${distance} kM`}
                isOpen={res.isOpen}
              />
            )
          })}
        </div>
      ) : (
        <p className='text-center text-gray-500'>No restaurant found...</p>
      )}
    </div>
  )
}

export default Home
