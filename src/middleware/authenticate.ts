import type { RequestHandler } from 'express';
import { refreshHandler } from '../controllers/auth.controller.js';
import { AppError } from '../utils/AppError.js';
import { httpCodes } from '../constants/http.js';
import { AppErrorCodes } from '../constants/AppErrorCode.js';
import { parseAccessToken } from '../utils/jwt.js';
import User from '../models/user.model.js';

const authenticate : RequestHandler = async (req,res,next)=>{
    const accessToken  = req.cookies?.accessToken as string | undefined;
    
    if(!accessToken) throw new AppError(httpCodes.UNAUTHORIZED,"Not authorized", AppErrorCodes.InvalidAccesToken);

    const payload = parseAccessToken(accessToken);

    req.userId = payload.userId;
    req.sessionId = payload.sessionId;

    next();
}

export default authenticate;