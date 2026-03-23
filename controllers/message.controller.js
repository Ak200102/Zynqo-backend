import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import {v2 as cloudinary} from "cloudinary";
import { getReceiverSocketId, io } from "../config/socket.js";
export const getAllUsers = async (req, res, next) => {
try {
    const user = req.user;
    const filteredUsers = await User.find({_id: { $ne: user}}).select("-password");
    res.status(200).json({
        success: true,
        users: filteredUsers,
    })
} catch (error) {
     res.status(500).json({
            message : "Something in get-Alluser went wrong"
        })
}

} 
export const getMessages = async (req, res, next) => {
    try {
        const recieverId = req.params.id;
        const myId = req.user._id;
        const receiver = await User.findById(recieverId);
        if(!receiver){
            return res.status(400).json({
                success: false,
                message: "Receiver ID invalid"
            })
        }
        const messages = await Message.find({
            $or: [
                { senderId: myId, receiverId: recieverId},
                { senderId: recieverId, receiverId: myId},
            ]
        }).sort({createdAt: 1});

        res.status(200).json({
            success: true,
            messages,
        })
    } catch (error) {
         res.status(500).json({
            message : "Something in get-message went wrong"
        })
    }
}
export const sendMessage = async (req, res, next) =>{
    const {text} = req.body;
    const media = req?.files?.media;
    const {id: receiverId} = req.params;
    const senderId = req.user._id;
    try {
      const receiver = await User.findById(receiverId);
      if(!receiver){
        return res.status(400).json({
            success: false,
            message: "Receiver ID Invalid"
        })
      }  
      const sanitizedText = text.trim() || "";
      if(!sanitizedText && !media){
         return res.status(400).json({
            success: false,
            message: "Cannot send empty massage"
        })
      }

      let mediaurl = "";
      if (media) {
        try {
            const uploadResponse = await cloudinary.uploader.upload(
            media.tempFilePath, {
                resource_type: "auto",
                folder: "CHAT_MEDIA",
                transformation: [
                    {width: 1080, heigh: 1080, crop: "limit"},
                    { quality: "auto"},
                    { fetch_format: "auto"},
                ],
            }
        );
        mediaurl = uploadResponse?.secure_url;
        } catch (error) {
          console.error("cloudinary upload error", error)
                return res.status(500).json({
                    success: false,
                    message: "failed to send media.please try again later"
                })  
        }
      }

      const newMessage = await Message.create({
        senderId,
        receiverId,
        text: sanitizedText,
        media: mediaurl,
      })
      const receiverSocketId = getReceiverSocketId(receiverId);
      if(receiverSocketId){
        io.to(receiverSocketId).emit("newMessage", newMessage)
      }
      res.status(201).json(newMessage);
    } catch (error) {
         res.status(500).json({
            message : "Something in send-message went wrong"
        })
    }
}