import { httpCodes } from "../constants/http.js";
import { getUser } from "../services/user.service.js";
import  {catchError} from "../utils/catchError.js";


export const getLoggedInUser = catchError(
    async (req, res)=>{
        const user = await getUser(req.userId);

        res.status(httpCodes.OK).json(user);
    }
)