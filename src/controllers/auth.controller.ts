import type { Request, Response } from "express";
import {catchError} from "../utils/catchError.js";
import { httpCodes } from "../constants/http.js";
import { createUser, forgotPassword, loginUser, logoutUser, refreshUserTokens, resetPassword, verifyEmail } from "../services/auth.service.js";
import { clearCookies, setAuthCookies } from "../utils/cookies.js";
import { emailSchema, loginSchema, mongooseIdSchema, numberSchema, passwordResetSchema, registerSchema } from "../Schema/auth.schema.js";
import { parseAccessToken } from "../utils/jwt.js";
import { AppError } from "../utils/AppError.js";
import { sendPasswordResetMail } from "../config/resend.js";
import { verificationCodeType } from "../constants/verificationTypes.js";



export const registerHandler = catchError(
    async (req, res)=>{
        const reqBody = registerSchema.parse({
            ...req.body,
            userAgent: req.headers["user-agent"]
        })

        const {user, refreshToken, accessToken} = await createUser(reqBody)

        setAuthCookies({res, accessToken, refreshToken})
        .status(httpCodes.CREATED).json(user);
    }
)

export const loginHandler = catchError(
    async (req, res) => {
        const reqBody = loginSchema.parse({
            ...req.body,
            userAgent: req.headers["user-agent"],
        })

        const {user, refreshToken, accessToken} = await loginUser(reqBody)

        setAuthCookies({res, accessToken, refreshToken})
        .status(httpCodes.OK).json(user);
    }
)

export const logoutHandler = catchError(
    async (req, res)=>{
        const {accessToken} = req.cookies;

        await logoutUser({accessToken})

        clearCookies(res).status(httpCodes.OK).json({message:"Logged out successfully!"});
        
    }
)

export const refreshHandler = catchError(
    async (req, res) =>{
        const {refreshToken} = req.cookies;

        if(!refreshToken) throw new AppError(httpCodes.UNAUTHORIZED,"Missing refresh token");
        console.log(req.cookies)

        const tokens = await refreshUserTokens({refreshToken})

        setAuthCookies({res, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken})
        .status(httpCodes.OK).json({message:"Token refreshed"})
    }
)

export const verifyEmailHandler = catchError(
    async (req,res)=>{
        
        const params = req.params;

        if(!params["id"]) throw new AppError(httpCodes.BAD_REQUEST,"Invalid Verification Code");

        const id = mongooseIdSchema.parse(params.id)

        const user = await verifyEmail({id});

        res.status(httpCodes.OK).json(user);

    }
)

export const forgotPasswordHandler = catchError(
    async (req, res)=>{
        const email = req.body?.email;

        if(!email) throw new AppError(httpCodes.BAD_REQUEST,"Required Fields not provided");

        const validatedEmail = emailSchema.parse({email});

        const {passwordResetCode} = await forgotPassword(validatedEmail.email);

        await sendPasswordResetMail(passwordResetCode);

        res.status(httpCodes.OK).json({message: "Password Reset email sent to the User!"})

    }
)

export const resetPasswordHandler = catchError(
    async (req, res)=>{
        const params = req.params;
        const query = req.query;
        const {password, confirmPassword} = req.body;

        const data = passwordResetSchema.parse({password, confirmPassword})

        if(!params["id"] || !query["exp"] || !query["t"]) throw new AppError(httpCodes.BAD_REQUEST,"Invalid Verification Code");

        const id = mongooseIdSchema.parse(params.id)

        const exp = numberSchema.parse(query.exp);
        const expiresAt = (new Date(exp));
        const type = query.t;

        if(expiresAt.getTime() < Date.now()) throw new AppError(httpCodes.BAD_REQUEST,"Verification Code expired");

        if(type !== verificationCodeType.passwordReset) throw new AppError(httpCodes.BAD_REQUEST,"Invalid Verification Code");

        const user = await resetPassword(id, data.password)

        res.status(httpCodes.OK).json({message: "Password Updated successfully", user});
    }
)