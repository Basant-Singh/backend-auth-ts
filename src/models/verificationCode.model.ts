
import mongoose from "mongoose";
import { verificationCodeType } from "../constants/verificationTypes.js";

export interface verificationCodeDocument extends mongoose.Document {
    userId : mongoose.Types.ObjectId,
    type: verificationCodeType,
    expiresAt: Date,
}

const verificationCodeSchema = new mongoose.Schema<verificationCodeDocument>({
    userId: {type: mongoose.Schema.Types.ObjectId, required: true, ref:"User", index: true},
    type: {type: String, required: true},
    expiresAt: {type: Date, required: true},
})

const verificationCode = mongoose.model("VerificationCode", verificationCodeSchema, "verification_codes");

export default verificationCode;
