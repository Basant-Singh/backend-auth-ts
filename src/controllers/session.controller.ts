
import { httpCodes } from "../constants/http.js";
import Session from "../models/session.model.js";
import { getSessions } from "../services/session.service.js";
import { catchError } from "../utils/catchError.js";
import { mongooseIdSchema } from "../Schema/auth.schema.js";
import { AppError } from "../utils/AppError.js";


export const getSessionsHandler = catchError(
    async (req, res)=>{
        const {userId, sessionId} = req;

        const sessions = await getSessions(userId)

        res.status(httpCodes.OK).json(
            sessions.map((session)=>({
                ...session.toObject(),
                ...(session._id === sessionId && {
                    isCurrent: true
                })
            }))
        );
    }
)

export const deleteSessionsHandler = catchError(
    async(req, res) =>{
        const {id} = req.params;

        const sessionId = mongooseIdSchema.parse(id);

        const deleted = await Session.findByIdAndDelete({
            _id: sessionId,
            userId: req.userId
        });

        if(!deleted) throw new AppError(httpCodes.BAD_REQUEST, "Session not found")

        res.status(httpCodes.OK).json({message: "Session deleted"})
    }
)