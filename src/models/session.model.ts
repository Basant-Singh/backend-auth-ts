import mongoose from "mongoose";
import { thirtyDaysFromNow } from "../utils/date.js";

export interface sessionDocument extends mongoose.Document{
    userId: mongoose.Types.ObjectId,
    userAgent?: string,
    expiresAt: Date,
    hasSessionExpired() : boolean,
    isAboutToExpire() : boolean,
}

export const sessionSchema = new mongoose.Schema<sessionDocument>({
    userId: {type: mongoose.Schema.Types.ObjectId, ref: "User", index: true, required: true},
    userAgent: {type: String},
    expiresAt: {type: Date, required: true, default: thirtyDaysFromNow}
},{
    timestamps: true
})

sessionSchema.methods.hasSessionExpired = function(){
    return this.expiresAt.getTime() < Date.now();
}
sessionSchema.methods.isAboutToExpire = function(){
    return this.expiresAt.getTime() < Date.now() + 24 * 60 * 60 * 1000;
}

const Session = mongoose.model<sessionDocument>("Session", sessionSchema);

export default Session;