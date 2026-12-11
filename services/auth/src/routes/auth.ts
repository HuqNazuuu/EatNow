import express from 'express'
import { addUserRole, loginUser, myProfile } from '../controllers/auth.js'
import { isAuth } from '../middlewares/isAuth.js'

const router = express.Router()

router.post('/google', loginUser)
router.put('/add-role', isAuth, addUserRole)
router.get('/my-profile', isAuth, myProfile)

export default router
