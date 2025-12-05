import type { Response } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET, REFRESH_SECRET } from '../constants/env.js';
import type mongoose from 'mongoose';


export type payload = {
    sessionId : mongoose.Types.ObjectId,
    userId?: mongoose.Types.ObjectId,
}
export type accessTokenPayload = {
    sessionId : mongoose.Types.ObjectId,
    userId: mongoose.Types.ObjectId,
}

export const createAccessToken = (payload: payload) =>{
    const accessToken = jwt.sign(payload, JWT_SECRET,{
        audience:["User"],
        expiresIn: "15m",
    });
    return accessToken
}

export const createRefreshToken = (payload: payload) => {
    const refreshToken = jwt.sign(payload, REFRESH_SECRET,{
        audience: ["User"],
        expiresIn: "30d",
    })
    return refreshToken
}

export const parseAccessToken = (token: string) => {
    return jwt.verify(token,JWT_SECRET) as accessTokenPayload
}
export const parseRefreshToken = (token: string) => {
    return jwt.verify(token,REFRESH_SECRET) as payload
}