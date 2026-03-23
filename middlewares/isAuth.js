import jwt from "jsonwebtoken"
import User from "../models/user.model.js";

const isAuth = async(req, res, next)=>{
    try {
        const {token} = req.cookies;
        if(!token){
            return res.status(401).json({
                success: false,
                message: "User not authenticated"
            })
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY)

        if(!decoded){
            return res.status(500).json({
                success: true,
                message: "Token verification failed. Please sign in again"
            })
        }
        const user = await User.findById(decoded.userId);
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({
            message: "unauthorized"
        }) 
    }
}
export default isAuth;