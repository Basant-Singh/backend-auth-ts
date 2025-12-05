import { Types } from 'mongoose';
import {z} from 'zod';

export const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6).max(255),
    confirmPassword: z.string().min(6).max(255),
    userAgent: z.string().optional(),
}). refine((data)=> data.password === data.confirmPassword,{
    error: "Password do not match",
    path: ["confirmPassword"],
})

export const loginSchema = z.object({
    email: z.email(),
    password: z.string(),
    userAgent: z.string().optional(),
})

export const emailSchema = z.object({
    email: z.email()
})

export const numberSchema =  z.string().transform((val)=> Number(val))

export const passwordResetSchema = z.object({
    password: z.string().min(6).max(255),
    confirmPassword: z.string().min(6).max(255),
}).refine((data)=> data.password === data.confirmPassword, {
    error: "Password do not match",
    path: ["confirmPassword"],
})


export const mongooseIdSchema = z.string()
    .refine((data)=> Types.ObjectId.isValid(data),{message: "Invalid Object Id"})
    .transform((val)=> new Types.ObjectId(val))