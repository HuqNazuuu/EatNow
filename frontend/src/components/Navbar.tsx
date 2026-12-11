import { useEffect, useState } from 'react'
import { useAppData } from '../context/AppContext'
import {
  Link,
  useLocation,
  useNavigate,
  useSearch,
} from '@tanstack/react-router'
import { CgShoppingCart } from 'react-icons/cg'
import { BiMapPin, BiSearch } from 'react-icons/bi'

const Navbar = () => {
  const { isAuth, city, quantity } = useAppData()
  const currLocation = useLocation()
  const isHomePage = currLocation.pathname === '/'
  const searchParams = useSearch({ strict: false }) as { search?: string }
  const navigate = useNavigate()
  const [search, setSearch] = useState(searchParams.search || '')

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate({
        to: '.', // Tells TanStack Router to stay on the current route while updating search
        search: (prev: Record<string, any>) => ({
          ...prev,
          search: search ? search : undefined,
        }),
        replace: true,
      })
    }, 400)
    return () => clearTimeout(timer)
  }, [search])

  return (
    <div className='w-full bg-white shadow-sm'>
      <div className='mx-auto flex max-w-7xl items-center justify-between px-4 py-3'>
        <Link
          to='/'
          className='text-2xl font-bold text-[#E23744] cursor-pointer'
        >
          EatNow
        </Link>
        <div className='flex items-center gap-4'>
          <Link to='/cart' className='relative'>
            <CgShoppingCart className='h-6 w-6 text-[#E23744]' />
            <span className='absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#E23744] text-xs font-semibold text-white'>
              {quantity}
            </span>
          </Link>
          {isAuth ? (
            <Link to='/account' className='font-medium text-[#E23744]'>
              Account
            </Link>
          ) : (
            <Link to='/login' className='font-medium text-[#E23744]'>
              Account
            </Link>
          )}
        </div>
      </div>
      {/*Search bar*/}
      {isHomePage && (
        <div className='border-t px-4 py-3'>
          <div className='max-auto flex max-w-7xl items-center rounded-lg border shadow-sm'>
            <div className='flex items-center gap-2 px-3 border-r text-gray-700'>
              <BiMapPin className='h-4 w-4 text-[#E23744]' />
              <span className='text-sm truncate max-w-35'>{city}</span>
            </div>
            <div className='flex flex-1 items-center gap-2 px-3'>
              <BiSearch className='h-4 w-4 text-gray-400' />
              <input
                type='text'
                placeholder='Search for resturant'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className='w-full py-2 text-sm outline-none'
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Navbar
