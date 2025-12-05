import type mongoose from "mongoose";
import { sendVerificationEmail } from "../config/resend.js";
import { AppErrorCodes } from "../constants/AppErrorCode.js";
import { httpCodes } from "../constants/http.js";
import { verificationCodeType } from "../constants/verificationTypes.js";
import Session from "../models/session.model.js";
import User from "../models/user.model.js"
import verificationCode from "../models/verificationCode.model.js";
import { AppError } from "../utils/AppError.js";
import { compareValue } from "../utils/bcrypt.js";
import { fifteenMinutesFromNow, oneYearFromNow, thirtyDaysFromNow } from "../utils/date.js";
import { createAccessToken, createRefreshToken, parseAccessToken, parseRefreshToken } from "../utils/jwt.js";
import type { Types } from "mongoose";

type createUserParams = {
    email: string,
    password: string,
    userAgent?: string,
}
type loginUserParam = {
    email: string,
    password: string,
    userAgent?: string,
}

type logoutParam = {
    accessToken: string
}

type refreshParams = {
    refreshToken: string,
}

export const createUser = async (data: createUserParams)=>{
    const existingUser = await User.exists({email: data.email});

    if(existingUser){
        throw new AppError(httpCodes.CONFLICT,"User already exist", AppErrorCodes.UserAlreadyExists);
    }

    const user = await User.create({
        email : data.email, password: data.password
    })

    const emailVerificationCode = await verificationCode.create({
        userId: user._id,
        expiresAt: oneYearFromNow(),
        type: verificationCodeType.emailVerification,
    })

    await sendVerificationEmail(emailVerificationCode._id);

    const session  = await Session.create({
        userId: user._id,
        userAgent: data.userAgent,
    })

    const accessToken = createAccessToken({userId: user._id, sessionId: session._id});
    const refreshToken = createRefreshToken({sessionId: session._id});


    return {
        user : user.omitPassword(),
        refreshToken,
        accessToken
    }
    
}

export const loginUser = async(data: loginUserParam) =>{
    
    const user = await User.findOne({email: data.email});

    if(!user){
        throw new AppError(httpCodes.UNAUTHORIZED,"Invlid Cerdentials");
    } 

    const isPasswordValid = await user.comparePassword(data.password);

    if(!isPasswordValid){
        throw new AppError(httpCodes.UNAUTHORIZED,"Invlid Cerdentials");
    } 

    const session = await Session.create({
        userId: user._id,
        userAgent: data.userAgent,
    })

    const refreshToken = createRefreshToken({sessionId: session._id});
    const accessToken = createAccessToken({userId: user._id, sessionId: session._id});

    return {
        user: user.omitPassword(),
        refreshToken,
        accessToken,
    }


}

export const logoutUser = async (data: logoutParam) =>{

    const {sessionId} = parseAccessToken (data.accessToken);

    if(sessionId){
        await Session.findByIdAndDelete(sessionId);
    }

}

export const refreshUserTokens = async (data: refreshParams) => {

    const payload = parseRefreshToken(data.refreshToken);

    if(!payload ) throw new AppError(httpCodes.UNAUTHORIZED,"Invalid refresh token"); 

    const sessionId = payload.sessionId; 

    const session = await Session.findById(sessionId);

    if(!session || session.hasSessionExpired()) throw new AppError(httpCodes.UNAUTHORIZED,"Session expired");

    const accessToken = createAccessToken({sessionId, userId: session.userId});
    const isSessionAboutToExpire = session.isAboutToExpire();
    
    let refreshToken = undefined;
    if(isSessionAboutToExpire){
        await session.updateOne({expiresAt: thirtyDaysFromNow()});
        refreshToken = createRefreshToken({sessionId})
    }

    return {
        refreshToken,
        accessToken,
    }
}

type verifyEmailParams = {
    id: mongoose.Types.ObjectId
}

export const verifyEmail = async ({id}: verifyEmailParams)=>{
    
    const resp = await verificationCode.findById(id);

    if(!resp) throw new AppError(httpCodes.BAD_REQUEST,"Invalid Verification Code");

    if(resp.type !== verificationCodeType.emailVerification) throw new AppError(httpCodes.BAD_REQUEST,"Invalid Verification Code")

    if(resp.expiresAt.getTime() < Date.now()) throw new AppError(httpCodes.BAD_REQUEST,"Verification Code expired");

    const user = await User.findByIdAndUpdate(resp.userId,{
        verified: true
    },{new: true});

    await verificationCode.deleteOne();

    return {
        user: user?.omitPassword()
    }

}


export const forgotPassword = async(email: string ) =>{
    const user = await User.findOne({email});

    if(!user) throw new AppError(httpCodes.OK, "Password Reset email sent to the User");

    const passwordResetCode = await verificationCode.create({
        userId: user._id,
        type: verificationCodeType.passwordReset,
        expiresAt: fifteenMinutesFromNow(),
    })

    return {
        passwordResetCode
    }
}

export const resetPassword = async(id: Types.ObjectId, password: string) =>{
    const codeObj = await verificationCode.findById(id);

    if(!codeObj) throw new AppError(httpCodes.BAD_REQUEST,"Invalid Verification Code");

    const user = await User.findById(codeObj.userId)
    if(!user) throw new AppError(httpCodes.BAD_REQUEST, "User not found")
    user.password = password;

    await user.save()

    await codeObj.deleteOne();

    return user;

}