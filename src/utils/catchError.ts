import type { NextFunction, Request, Response } from "express"

export type ControllerType = (
    req: Request,
    res: Response,
    next: NextFunction
) => Promise<void>

export const catchError = (controller: ControllerType) : ControllerType =>
    async (req, res, next)=> {
        try {
            await controller(req,res,next);
        } catch (error) {
            next(error)
        }
    }
