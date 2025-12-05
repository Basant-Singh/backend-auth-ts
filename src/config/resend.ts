import { Resend } from "resend";
import { BASE_URL, RESEND_KEY } from "../constants/env.js";
import type mongoose from "mongoose";
import type { verificationCodeDocument } from "../models/verificationCode.model.js";

const resend = new Resend(RESEND_KEY);

const defaultEmailOptions = {
    from: 'onboarding@resend.dev',
    to: 'delivered@resend.dev',
}

export const sendVerificationEmail = async (verificationCode: mongoose.Types.ObjectId)=>{
    console.log(`${BASE_URL}/email/verify/${verificationCode}`);
    // await resend.emails.send({
    //     ...defaultEmailOptions,
    //     subject: "Email Verification",
    //     html: `<p>Please verify you email: <a>${BASE_URL}/email/verify/${verificationCode}</a></p>`
    // })
}


export const sendPasswordResetMail = async (passwordResetCode: verificationCodeDocument) =>{
    console.log(`${BASE_URL}/password/reset/${passwordResetCode._id}?t=${passwordResetCode.type}&exp=${passwordResetCode.expiresAt.getTime()}`);
}