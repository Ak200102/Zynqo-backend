import express from "express"
import { getAllUsers, getMessages, sendMessage} from "../controllers/message.controller.js"
import isAuth from "../middlewares/isAuth.js";
const messageRouter = express.Router();

messageRouter.get("/users", isAuth, getAllUsers);
messageRouter.get("/:id", isAuth, getMessages);
messageRouter.post("/send/:id", isAuth, sendMessage)
export default messageRouter;