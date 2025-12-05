import mongoose from "mongoose";
import { compareValue, hashValue } from "../utils/bcrypt.js";

export interface UserDocument extends mongoose.Document {
    email: string,
    password: string,
    verified: boolean,
    createdAt: Date,
    updatedAt: Date,
    comparePassword: (val: string) => Promise<boolean>,
    omitPassword(): Pick<UserDocument, "_id" | "email" | "verified" | "createdAt" | "updatedAt">
}

const userSchema = new mongoose.Schema<UserDocument>({
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true},
    verified: {type: Boolean, required: true, default: false},
},{
    timestamps: true
})

userSchema.pre("save", async function (){

    if(!this.isModified("password")){
        return;
    }
    this.password = await hashValue(this.password);
})

userSchema.methods.comparePassword = async function (pass: string){
    return compareValue(pass, this.password);
}

userSchema.methods.omitPassword = function () {
    const user = this.toObject();
    delete user.password;
    return user ;
}

const User = mongoose.model<UserDocument>("User", userSchema);

export default User;