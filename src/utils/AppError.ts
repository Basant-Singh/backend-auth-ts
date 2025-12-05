import { AppErrorCodes } from "../constants/AppErrorCode.js";
import { httpCodes } from "../constants/http.js";

export class AppError extends Error{

    constructor(
        public statusCode: httpCodes,
        public message: string,
        public errorCode?: AppErrorCodes,
    ){
        super(message);
    }
}
