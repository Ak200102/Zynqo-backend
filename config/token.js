import jwt from "jsonwebtoken";

const genToken = async(userId, message, statusCode, res)=>{
   try {
    const token = await jwt.sign({userId},process.env.JWT_SECRET_KEY,{expiresIn: process.env.JWT_EXPIRE})
    return res.status(statusCode).cookie("token", token,{
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000 ,
        // sameSite: "strict",
        // secure: process.env.NODE_ENV !== "developement" ? true : false
        sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
        secure: process.env.NODE_ENV === "production",
    }).json({
        message,
        token,
    })
   } catch (error) {
    console.log(error)
   }
}

export default genToken;