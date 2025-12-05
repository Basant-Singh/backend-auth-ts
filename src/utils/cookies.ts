import type { CookieOptions, Response } from "express";
import { NODE_ENV } from "../constants/env.js";
import { fifteenMinutesFromNow, thirtyDaysFromNow } from "./date.js";

type Params = {
    res: Response,
    accessToken: string,
    refreshToken?: string
}

const defaults: CookieOptions = {
    sameSite: "strict",
    httpOnly: true,
    secure: NODE_ENV !== "development",
}

const getAccessTokenCookieOptions = () : CookieOptions =>{
    return {
        ...defaults,
        expires: fifteenMinutesFromNow(),
    }
}
const getRefreshTokenCookieOptions = () : CookieOptions =>{
    return {
        ...defaults,
        expires: thirtyDaysFromNow(),
        path: "/api/auth/refresh"
    }
}

export const setAuthCookies = ({res, accessToken, refreshToken}: Params)=>{
    if(refreshToken){
        return res.cookie("accessToken", accessToken,getAccessTokenCookieOptions())
                .cookie("refreshToken",refreshToken,getRefreshTokenCookieOptions())
    }else{
        return res.cookie("accessToken", accessToken,getAccessTokenCookieOptions())
    }
}

export const clearCookies = (res: Response) =>{
    return res.clearCookie("accessToken",{maxAge:0}).clearCookie("refreshToken",{maxAge:0});
}

