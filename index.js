import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import fileUpload from "express-fileupload";
import {v2 as cloudinary} from "cloudinary"
import connectDb from "./config/db.js";
import userRouter from "./routes/user.route.js";
import messageRouter from "./routes/message.routes.js";
import http from "http";
import { initSocket } from "./config/socket.js";


const app = express();

// config({path: "./config/config.env"});
dotenv.config();

const port = process.env.PORT


app.use(cors({
    origin: [process.env.FRONTEND_URL],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"]
}))
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.use(fileUpload({
    useTempFiles: true,
    tempFileDir: "./temp",
}))
app.use("/api/user", userRouter);
app.use("/api/message", messageRouter)
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})
const server = http.createServer(app);
initSocket(server);
server.listen(port, (req, res)=>{
    console.log(`server started ${port} in ${process.env.NODE_ENV}`)
    connectDb();
});