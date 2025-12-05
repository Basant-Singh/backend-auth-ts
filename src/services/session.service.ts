import type mongoose from "mongoose"
import Session from "../models/session.model.js"


export const getSessions = async(userId: mongoose.Types.ObjectId) =>{
    const sessions = await Session.find({
        userId,
        expiresAt : {$gt: new Date()}
    })

    return sessions;
}