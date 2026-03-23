import express from "express"
import {signin, getUser, signout, signup, updateProfile} from "../controllers/user.controller.js"
import isAuth from "../middlewares/isAuth.js";
const userRouter = express.Router();


userRouter.post("/sign-up", signup);
userRouter.post("/sign-in", signin);
userRouter.get("/sign-out",isAuth, signout);
userRouter.get("/me",isAuth, getUser);
userRouter.put("/update-profile",isAuth,updateProfile);

export default userRouter