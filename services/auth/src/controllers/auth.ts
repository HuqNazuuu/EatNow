import User from '../model/User.js'
import jwt from 'jsonwebtoken'
import TryCatch from '../middlewares/trycatch.js'
import { AuthenticatedRequest } from '../middlewares/isAuth.js'
import { oauth2Client } from '../config/googleConfig.js'
import axios from 'axios'

export const loginUser = TryCatch(async (req, res) => {
  const { code } = req.body

  if (!code) {
    return res.status(400).json({ message: 'Authorization code is required' })
  }

  const googleResponse = await oauth2Client.getToken(code)
  oauth2Client.setCredentials(googleResponse.tokens)

  const userResponse = await axios.get(
    `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${googleResponse.tokens.access_token}`,
  )

  const { email, name, picture } = userResponse.data

  let user = await User.findOne({ email })

  if (!user) {
    user = await User.create({
      name,
      email,
      image: picture,
    })
  }

  const token = jwt.sign({ user }, process.env.JWT_SECRET as string, {
    expiresIn: '7d',
  })
  res.status(200).json({ message: 'User logged in successfully', user, token })
})

const allowedRoles = ['customer', 'rider', 'seller'] as const
type Role = (typeof allowedRoles)[number]

export const addUserRole = TryCatch(async (req: AuthenticatedRequest, res) => {
  if (!req.user?._id) {
    return res.status(401).json({ message: 'Unauthorized - No user found' })
  }

  const { role } = req.body as { role: Role }

  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ message: 'Invalid role' })
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { role },
    { new: true },
  )

  if (!user) {
    return res.status(404).json({ message: 'User not found' })
  }

  const token = jwt.sign({ user }, process.env.JWT_SECRET as string, {
    expiresIn: '7d',
  })
  res.status(200).json({ message: 'Role added successfully', user, token })
})

export const myProfile = TryCatch(async (req: AuthenticatedRequest, res) => {
  const user = req.user
  if (!user) {
    console.error('No user found in request')
    return res.status(401).json({ message: 'Unauthorized - No user found' })
  }
  res.status(200).json({ message: 'User profile fetched successfully', user })
})
