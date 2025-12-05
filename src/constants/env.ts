

function getEnv(key: string){
    const value = process.env[key];
    if(value == undefined){
        throw new Error(`Environment values not present - ${key}`);
    }
    return value
}

export const PORT = getEnv("PORT");
export const BASE_URL = getEnv("BASE_URL");
export const NODE_ENV = getEnv("NODE_ENV");
export const MONGO_URI = getEnv("MONGO_URI");
export const SALT_ROUNDS = getEnv("SALT_ROUNDS");
export const JWT_SECRET = getEnv("JWT_SECRET");
export const REFRESH_SECRET = getEnv("REFRESH_SECRET");
export const RESEND_KEY = getEnv("RESEND_KEY");