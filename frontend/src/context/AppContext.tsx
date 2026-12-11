import axios from 'axios'
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { authService, restaurantService } from '../routes/_authenticated'
import {
  type ICart,
  type AppContextType,
  type LocationData,
  type User,
} from '../types'

const AppContext = createContext<AppContextType | undefined>(undefined)

interface AppProviderProps {
  children: ReactNode
}
export const AppProvider = ({ children }: AppProviderProps) => {
  const [user, setUser] = useState<User | null>(null)
  const [isAuth, setIsAuth] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(true)
  const [location, setLocation] = useState<LocationData | null>(null)
  const [loadingLocation, setLoadingLocation] = useState<boolean>(false)
  const [city, setCity] = useState<string | null>('Fetching location...')
  const [cart, setCart] = useState<ICart[]>([])
  const [subTotal, setSubTotal] = useState<number>(0)
  const [quantity, setQuantity] = useState<number>(0)

  async function fetchUser() {
    try {
      const token = localStorage.getItem('token')

      if (!token || token === 'undefined' || token === 'null') {
        console.log('No token found, user is not authenticated')
        setLoading(false)
        setIsAuth(false)
        return
      }
      const { data } = await axios.get(`${authService}/api/auth/my-profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      setUser(data.user)
      setIsAuth(true)
      console.log('User fetched successfully:', data)
    } catch (error) {
      console.error('Error fetching user:', error)
      setUser(null)
      setIsAuth(false)
    } finally {
      setLoading(false)
    }
  }

  async function fetchCart() {
    if (!user || user.role !== 'customer') {
      return
    }

    try {
      const { data } = await axios.get(`${restaurantService}/api/cart/all`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      })
      setCart(data.cart || [])
      setSubTotal(data.subTotal || 0)
      setQuantity(data.cartLength)
    } catch (error) {
      console.error(error)
    }
  }
  useEffect(() => {
    fetchUser()
  }, [])
  useEffect(() => {
    if (user && user.role === 'customer') {
      fetchCart()
    }
  }, [user])
  useEffect(() => {
    if (!navigator.geolocation)
      return alert('Please Allow Location to Continue')
    setLoadingLocation(true)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        console.log('BROWSER LOCATION:', {
          latitude,
          longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date(position.timestamp),
        })

        // if (position.coords.accuracy > 5000) {
        //   console.warn('Location accuracy is too low')

        //   setCity('Location accuracy is too low')
        //   setLoadingLocation(false)
        //   return
        // }

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
          )
          const data = await res.json()

          setLocation({
            latitude,
            longitude,
            formattedAddress: data.display_name || 'current location',
          })
          setCity(
            data.address.city ||
              data.address.town ||
              data.address.village ||
              'Your Location',
          )
        } catch (error) {
          console.error('Location error:', error)
          setLocation({
            latitude,
            longitude,
            formattedAddress: 'Current Location',
          })
          setCity('failed to load')
        } finally {
          setLoadingLocation(false)
        }
      },
      (error) => {
        console.error('Geolocation error:', error)
        setLoadingLocation(false)
        setCity('Location unavailable')
      },
    )
  }, [])
  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        isAuth,
        setIsAuth,
        loading,
        setLoading,
        location,
        loadingLocation,
        city,
        cart,
        fetchCart,
        subTotal,
        quantity,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export const useAppData = (): AppContextType => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppData must be used within an AppProvider')
  }
  return context
}
