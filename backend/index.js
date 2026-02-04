import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

import connectDB from './config/db.js';
import {createClient} from 'redis';
import cookieParser from 'cookie-parser';
import cors from 'cors'
await connectDB();

const redisUrl=process.env.REDIS_URL;

if(!redisUrl){
    console.error("REDIS_URL is not defined in environment variables");
    process.exit(1);
}

export const redisClient=createClient({
    url:redisUrl,
});

redisClient
    .connect()
    .then(()=>{console.log("Connected to Redis successfully");})
    .catch(console.error);





const app=express();
const PORT=process.env.PORT || 5000;
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin:process.env.FRONTEND_URL,
    credentials:true,
    methods:["GET","POST","PUT","DELETE","OPTIONS"],
}))

import userRoutes from './routes/user.js';
app.use('/api/v1',userRoutes);


app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
});