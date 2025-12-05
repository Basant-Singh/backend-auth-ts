import 'dotenv/config';
import express from 'express';
import { PORT } from './constants/env.js';
import authRoutes from './routes/auth.route.js';
import userRoutes from './routes/user.route.js';
import sessionRoutes from './routes/session.route.js';
import { connectDB } from './config/db.js';
import cookieParser from 'cookie-parser';
import { errorHandler } from './middleware/errorHandler.js';
import authenticate from './middleware/authenticate.js';


const app = express();
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookieParser());


app.use("/api/auth",authRoutes);
app.use("/api/user",authenticate,userRoutes);
app.use("/api/sessions",authenticate,sessionRoutes);

app.use(errorHandler);

app.listen(PORT,()=>{
    console.log(`Listening on http:localhost:${PORT}`);
    connectDB();
})