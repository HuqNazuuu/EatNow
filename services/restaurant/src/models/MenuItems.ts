import moongose, { Schema, Document } from 'mongoose'

export interface IMenuItem extends Document {
  restaurantId: moongose.Types.ObjectId
  name: string
  description: string
  image?: string
  price: number
  isAvailable: boolean
  createdAt: Date
  updatedAt: Date
}

const schema = new Schema<IMenuItem>(
  {
    restaurantId: {
      type: Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

export default moongose.model<IMenuItem>('MenuItem', schema)
