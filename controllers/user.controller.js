import genToken from "../config/token.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs"
import {v2 as cloudinary} from "cloudinary"

export const signup = async(req, res, next)=>{
    const {name, email, password} = req.body
    try {
        if(!name || !email || !password){
            return res.status(400).json({
                message: "All fields are required"
            })
        }
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
        if(!emailRegex.test(email)){
             return res.status(400).json({
                message: "Invalid email format"
            })
        }
        if(password.length < 8){
             return res.status(400).json({
                message: "Password must be 8 charecters long"
            })
        }

        let user = await User.findOne({email});

        if(user){
             return res.status(400).json({
                message: "User is already registered"
            })
        }
        const salt = await bcrypt.genSalt();
        const hashedPassword = await bcrypt.hash(password, salt)

        user = await User.create({
            name,
            email,
            password: hashedPassword,
            avatar: {
                public_id: "",
                url: "",
            },
        });

        genToken(user._id, "user registered successfully", 201, res);

    } catch (error) {
        res.status(500).json({
            message : "Something in sign-up went wrong"
        })
    }
};

export const signin = async(req, res, next)=>{
    console.log("REQ BODY:", req.body);
    const {email, password} = req.body || {};
    try {
       if(!email || !password){
        return res.status(400).json({
            message: "All fields are required"
        })
       }
       const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
        if(!emailRegex.test(email)){
             return res.status(400).json({
                message: "Invalid email format"
            })
        }
        
       let user = await User.findOne({email});

       if(!user){
        return res.status(400).json({
            message: "User doesn't exist"
        })
       }
       const isMatch = await bcrypt.compare(password, user.password)

       if(!isMatch){
        return res.status(400).json({
            message: "Enter correct password"
        })
       }
       genToken(user._id, "Logged in successfully", 200, res);

    } catch (error) {
        res.status(500).json({
            message : "Something in sign-in went wrong"
        })
    }
};
export const signout = async(req, res, next)=>{
    try {
        res.status(200).cookie("token", "", {
            maxAge: 0,
            httpOnly: true,
            sameSite: "strict",
            secure: process.env.NODE_ENV !== "developement"? true : false,
        })
        .json({
            success: true,
            message: "User logged out successfully"
        })
    } catch (error) {
        res.status(500).json({
            message : "Something in sign-out went wrong"
        })
    }
};

export const getUser = async(req, res, next)=>{
    try {
        const user = await User.findById(req.user._id);
        res.status(200).json({
            success: true,
            user, 
        })
    } catch (error) {
         res.status(500).json({
            message : "Something in get-user went wrong"
        })
    }
}
export const updateProfile = async(req, res, next)=>{
    const {name, email} = req.body;
    try {
        if(name?.trim().length === 0 || email?.trim().length === 0){
            return res.status(400).json({
                success: false,
                message: "Fullname and email can't be empty",
            })
        }

        const avatar = req?.files?.avatar;
        let cloudinaryResponse = {};
        if(avatar){
            try {
                const oldAvatarPublicId = req.user?.avatar?.public_id ;
                if(oldAvatarPublicId && oldAvatarPublicId.length > 0){
                    await cloudinary.uploader.destroy(oldAvatarPublicId);
                }
                cloudinaryResponse = await cloudinary.uploader.upload(avatar.tempFilePath,{
                    folder: "CHAT_APP_AVATARS",
                    transformation: [
                        {width: 300, height: 300, crop: "limit"},
                        { quality: "auto"},
                        { fetch_format: "auto" },
                    ],
                })
            } catch (error) {
                console.error("cloudinary upload error")
                return res.status(500).json({
                    success: false,
                    message: "failed to upload avatar.please try again later"
                })
            }
        }

        let data = {
            name,
            email,
        }
        if(avatar && cloudinaryResponse?.public_id && cloudinaryResponse?.secure_url){
            data.avatar = {
                public_id: cloudinaryResponse.public_id,
                url: cloudinaryResponse.secure_url,
            }
        }

        let user = await User.findByIdAndUpdate(req.user._id, data, {
            new: true,
            runValidators: true,
        })

        res.status(200).json({
            message: "User data updated successfully",
            user,
        })
    } catch (error) {
        res.status(500).json({
            message : "Something in update-user went wrong"
        })
    }
}
