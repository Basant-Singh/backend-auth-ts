import bcrypt from 'bcrypt';
import { SALT_ROUNDS } from '../constants/env.js';

export const hashValue = (val: string)=>{
    return bcrypt.hash(val,  Number(SALT_ROUNDS))
}

export const compareValue = (val: string, hashedValue: string) =>{
    return bcrypt.compare(val, hashedValue).catch(()=>false)
}