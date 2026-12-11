import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import axios from 'axios'
import { authService } from '../../_authenticated'
import { toast } from 'react-hot-toast'
import { useGoogleLogin } from '@react-oauth/google'
import { FcGoogle } from 'react-icons/fc'
import { useAppData } from '../../../context/AppContext'

export const Route = createFileRoute('/_public/login/')({
  component: RouteComponent,
})

function RouteComponent() {
  const [loading, setLoading] = useState<boolean>(false)
  const navigate = useNavigate()

  const { setUser, setIsAuth } = useAppData()

  const responseGoogle = async (authResult: any) => {
    setLoading(true)
    try {
      const result = await axios.post(`${authService}/api/auth/google`, {
        code: authResult['code'],
      })

      localStorage.setItem('token', result.data.token)
      toast.success(result.data.message)
      setLoading(false)
      setUser(result.data.user)
      setIsAuth(true)
      navigate({ to: '/' })
    } catch (error) {
      console.error(error)
      toast.error('Login failed')
      setLoading(false)
    }
  }

  const googleLogin = useGoogleLogin({
    onSuccess: responseGoogle,
    onError: responseGoogle,
    flow: 'auth-code',
  })
  return (
    <div className='flex items-center min-h-screen justify-center bg-white px-4'>
      <div className='w-full max-w-sm space-y-6'>
        <h1 className='text-3xl font-bold text-center text-[#E23774]'>
          EatNow
        </h1>
        <p className='text-center text-gray-500 text-sm'>
          Sign in with your Google account
        </p>
        <button
          disabled={loading}
          onClick={() => googleLogin()}
          className='flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-blue-500 hover:bg-blue-700 text-white font-bold py-3 px-4'
        >
          <FcGoogle size={20} />
          {loading ? 'Signing in...' : 'Sign in with Google'}
        </button>
        <p className='text-center text-gray-400 text-xs'>
          By signing in, you agree to our {}
          <span className='text-[#E23774]'>Terms</span> &{' '}
          <span className='text-[#E23774]'>Privacy Policy</span>.
        </p>
      </div>
    </div>
  )
}
