import { Request, Response, NextFunction, RequestHandler } from 'express'

const TryCatch = (handler: RequestHandler): RequestHandler => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await handler(req, res, next)
    } catch (error: any) {
      console.error('Error in TryCatch middleware:', error)
      res
        .status(500)
        .json({ message: error.message || 'Internal server error' })
    }
  }
}

export default TryCatch
