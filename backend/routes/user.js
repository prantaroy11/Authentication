import express from 'express';
import {myProfile, refreshToken, registerUser,verifyOtp,verifyUser,logOutUser} from '../controllers/user.js';
import { loginUser } from '../controllers/user.js';
import { isAuth } from '../middlewares/isAuth.js';



const router=express.Router();
router.post("/register",registerUser);
router.post("/verify/:token",verifyUser);
router.post("/login",loginUser);
router.post("/verify",verifyOtp);
router.get("/me",isAuth,myProfile);
router.post("/refresh",refreshToken);
router.post("/logout",isAuth,logOutUser)



export default router;