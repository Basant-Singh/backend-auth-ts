import type mongoose from "mongoose";
import User from "../models/user.model.js";
import { AppError } from "../utils/AppError.js";
import { httpCodes } from "../constants/http.js";

export const getUser = async (userId: mongoose.Types.ObjectId)=>{

    const user = await User.findById(userId);

    if(!user) throw new AppError(httpCodes.NOT_FOUND, "User not found");

    return user.omitPassword();
}