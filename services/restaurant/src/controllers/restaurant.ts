import { count } from 'console'
import getBuffer from '../config/datauri.js'
import { AuthenticatedRequest } from '../middleware/isAuth.js'
import TryCatch from '../middleware/trycatch.js'
import Restaurant from '../models/Restaurant.js'
import axios from 'axios'
import jwt from 'jsonwebtoken'

export const addRestaurant = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const user = req.user

    if (!user)
      return res.status(401).json({
        message: 'Unauthorized',
      })

    const existingRestaurant = await Restaurant.findOne({
      ownerId: user._id,
    })

    if (existingRestaurant) {
      return res.status(400).json({
        message: 'You already have an restaurant',
      })
    }

    const { name, description, latitude, longitude, formattedAddress, phone } =
      req.body

    if (!name || !latitude || !longitude) {
      return res.status(400).json({
        message: 'Please give all details',
      })
    }

    const file = req.file

    if (!file) {
      return res.status(400).json({
        message: 'Please give image',
      })
    }

    const fileBuffer = getBuffer(file)

    if (!fileBuffer?.content) {
      return res.status(500).json({
        message: 'Failed to create file buffer',
      })
    }

    const { data: uploadResult } = await axios.post(
      `${process.env.UTILS_SERVICE}/api/upload`,
      {
        buffer: fileBuffer.content,
      },
    )

    const restaurant = await Restaurant.create({
      name,
      description,
      phone,
      image: uploadResult.url,
      ownerId: user._id,
      isVerified: false,
      autoLocation: {
        type: 'Point',
        coordinates: [Number(longitude), Number(latitude)],
        formattedAddress,
      },
    })

    return res.status(201).json({
      message: 'Restaurant created succesfully',
      restaurant,
    })
  },
)

export const fetchMyRestaurant = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'Please Login',
      })
    }
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id })

    if (!restaurant) {
      return res.status(400).json({
        message: 'No Restaurant found',
      })
    }

    if (!req.user.restaurantId) {
      const token = jwt.sign(
        {
          user: {
            ...req.user,
            restaurantId: restaurant._id,
          },
        },
        process.env.JWT_SECRET as string,
        {
          expiresIn: '7d',
        },
      )

      return res.json({ restaurant, token })
    }
    res.json({ restaurant })
  },
)

export const updateStatusRestaurant = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    if (!req.user) return res.status(403).json({ message: 'Please Login' })

    const { status } = req.body

    if (typeof status != 'boolean') {
      return res.status(400).json({
        message: 'Status must be boolean',
      })
    }

    const restaurant = await Restaurant.findOneAndUpdate(
      {
        ownerId: req.user._id,
      },
      { isOpen: status },
      { returnDocument: 'after' },
    )

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant not found',
      })
    }

    res.status(200).json({
      message: 'Restaurant status Updated',
      restaurant,
    })
  },
)

export const updateRestaurant = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    if (!req.user) return res.status(403).json({ message: 'Please Login' })

    const { name, description } = req.body

    const restaurant = await Restaurant.findOneAndUpdate(
      {
        ownerId: req.user._id,
      },
      { name: name, description: description },
      { returnDocument: 'after' },
    )

    if (!restaurant) {
      return res.status(404).json({
        message: 'Restaurant not found',
      })
    }

    res.status(200).json({
      message: 'Restaurant Updated',
      restaurant,
    })
  },
)

export const getNearbyRestaurant = TryCatch(async (req, res) => {
  const { latitude, longitude, radius = 5000, search = '' } = req.query

  const lat = Number(latitude)
  const lng = Number(longitude)
  const searchRadius = Number(radius)

  if (
    latitude == null ||
    longitude == null ||
    latitude === '' ||
    longitude === '' ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return res.status(400).json({
      message: 'Valid latitude and longitude are required',
    })
  }

  if (!Number.isFinite(searchRadius) || searchRadius <= 0) {
    return res.status(400).json({
      message: 'Invalid search radius',
    })
  }

  console.log('Restaurant search coordinates:', {
    latitude: lat,
    longitude: lng,
    accuracy: 'Check frontend geolocation logs',
  })

  const query: any = {
    isVerified: true,
  }

  if (typeof search === 'string' && search.trim()) {
    query.name = {
      $regex: search.trim(),
      $options: 'i',
    }
  }

  const restaurants = await Restaurant.aggregate([
    {
      $geoNear: {
        near: {
          type: 'Point',
          coordinates: [lng, lat],
        },
        distanceField: 'distance',
        maxDistance: searchRadius,
        spherical: true,
        query,
      },
    },
    {
      $sort: {
        isOpen: -1,
        distance: 1,
      },
    },
    {
      $addFields: {
        distanceKm: {
          $round: [{ $divide: ['$distance', 1000] }, 2],
        },
      },
    },
  ])

  return res.json({
    success: true,
    count: restaurants.length,
    restaurants,
  })
})

export const fetchSingleRestaurant = TryCatch(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id)
  res.json(restaurant)
})
