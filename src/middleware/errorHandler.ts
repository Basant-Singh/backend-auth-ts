import type { ErrorRequestHandler } from "express";
import { httpCodes } from "../constants/http.js";
import { ZodError } from "zod";
import type { NextFunction, Response } from "express-serve-static-core";
import { AppError } from "../utils/AppError.js";

function handleZodError(res: Response, err: ZodError, next: NextFunction){
    return res.status(httpCodes.BAD_REQUEST).json({
        message: err.message,
        errors: err.issues
    })
    next()
}

function handleAppError(res: Response, err: AppError, next: NextFunction){
    return res.status(err.statusCode).json({
        message: err.message,
        error: err.errorCode
    })
    next()
}

export const errorHandler: ErrorRequestHandler = (err,req,res,next)=>{
    console.log(`PATH : ${req.path}`, err);

    if(err instanceof ZodError){
        return handleZodError(res, err,next);
    }
    if(err instanceof AppError){
        return handleAppError(res,err,next);
    }

    return res.status(httpCodes.INTERNAL_SERVER_ERROR).json({message:"Internal Server Error"});
    next();
} 