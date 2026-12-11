import { useState } from 'react'
import type { IRestaurant } from '../types'
import axios from 'axios'
import { restaurantService } from '../routes/_authenticated'
import toast from 'react-hot-toast'
import { BiEdit, BiMapPin, BiSave } from 'react-icons/bi'

interface Props {
  restaurant: IRestaurant
  isSeller: boolean
  onUpdate: (restaurant: IRestaurant) => void
}

const RestaurantProfile = ({ restaurant, isSeller, onUpdate }: Props) => {
  const [editMode, setEditMode] = useState(false)
  const [name, setName] = useState(restaurant.name)
  const [description, setDescription] = useState(restaurant.description)
  const [isOpen, setIsOpen] = useState(restaurant.isOpen)
  const [loading, setLoading] = useState(false)

  const toggleOpenStatus = async () => {
    try {
      const { data } = await axios.put(
        `${restaurantService}/api/restaurant/status`,
        { status: !isOpen },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        },
      )

      setIsOpen(data.restaurant.isOpen)
      onUpdate(data.restaurant)
      toast.success(data.message)
    } catch (error: any) {
      console.error(error)
      toast.error(error.response?.data?.message || 'Failed to update status')
    }
  }

  const saveChanges = async () => {
    try {
      setLoading(true)

      const { data } = await axios.put(
        `${restaurantService}/api/restaurant/edit`,
        { name, description },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        },
      )

      onUpdate(data.restaurant)
      setEditMode(false)
      toast.success(data.message)
    } catch (error: any) {
      console.error(error)
      toast.error(
        error.response?.data?.message || 'Failed to update restaurant',
      )
    } finally {
      setLoading(false)
    }
  }

  const cancelChanges = () => {
    setName(restaurant.name)
    setDescription(restaurant.description)
    setEditMode(false)
  }

  return (
    <div className='mx-auto max-w-xl overflow-hidden rounded-lg bg-white shadow-sm'>
      {restaurant.image && (
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className='h-48 w-full object-cover'
        />
      )}

      <div className='space-y-4 p-5'>
        <div className='flex items-center justify-between'>
          <div>
            {editMode ? (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className='w-full rounded border px-2 py-1 text-lg font-semibold'
              />
            ) : (
              <h2 className='text-xl font-semibold'>{restaurant.name}</h2>
            )}
          </div>

          {isSeller && !editMode && (
            <button
              onClick={() => setEditMode(true)}
              className='flex items-center gap-1 text-gray-500 hover:text-black'
            >
              <BiEdit size={18} />
              Edit
            </button>
          )}
        </div>

        <div className='mt-1 flex items-center gap-2 text-sm text-gray-500'>
          <BiMapPin className='size-4 text-red-500' />
          {restaurant.autoLocation.formattedAddress || 'Location Unavailable'}
        </div>

        {editMode && isSeller ? (
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className='w-full rounded border px-3 py-2 text-sm'
            placeholder='Restaurant description'
          />
        ) : (
          <p className='text-sm text-gray-600'>
            {restaurant.description || 'No Description Added'}
          </p>
        )}

        {isSeller && (
          <>
            <div className='flex items-center justify-between border-t pt-3'>
              <p className='text-sm font-medium'>
                Restaurant Status :{' '}
                <span
                  className={`${isOpen ? 'text-green-600' : 'text-red-500'}`}
                >
                  {isOpen ? 'Opened' : 'Closed'}
                </span>
              </p>

              <button
                onClick={toggleOpenStatus}
                className={`rounded px-3 py-2 text-sm text-white ${
                  isOpen ? 'bg-red-500' : 'bg-green-600'
                }`}
                disabled={loading}
              >
                {isOpen ? 'Close Restaurant' : 'Open Restaurant'}
              </button>
            </div>

            {editMode && (
              <div className='flex gap-3'>
                <button
                  onClick={saveChanges}
                  disabled={loading}
                  className='rounded bg-green-600 px-4 py-2 text-sm text-white disabled:opacity-50 flex items-center justify-center gap-2'
                >
                  <BiSave className='size-4' />
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>

                <button
                  onClick={cancelChanges}
                  disabled={loading}
                  className='rounded bg-gray-200 px-4 py-2 text-sm'
                >
                  Cancel
                </button>
              </div>
            )}
          </>
        )}

        <p className='text-xs text-gray-400'>
          Created on {new Date(restaurant.createdAt).toLocaleDateString()}
        </p>
      </div>
    </div>
  )
}

export default RestaurantProfile
