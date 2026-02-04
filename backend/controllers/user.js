import { registerSchema,loginSchema } from "../config/zod.js";
import { redisClient } from "../index.js";
import TryCatch from "./../middlewares/TryCatch.js";
import sanitize from "mongo-sanitize";
import User from "../models/User.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import sendMail from "../config/sendMail.js";
import { getOtpHtml, getVerifyEmailHtml } from "./../config/html.js";
import { generateAccessToken, generateToken, revokeRefershToken, verifyRefreshToken } from "../config/generateToken.js";


export const registerUser=TryCatch(async(req,res)=>{
    const sanitizeBody=sanitize(req.body);
    const validate=registerSchema.safeParse(sanitizeBody);

    if(!validate.success){
        const zodError=validate.error;
        let firstErrorMessage="Validation failed";
        let allErrors=[];

        if(zodError?.issues && Array.isArray(zodError.issues)){
            allErrors=zodError.issues.map((issue)=>({
                field:issue.path ? issue.path.join(".") : "unknown",
                message:issue.message || "Validation Error",
                code:issue.code,
            }));

            firstErrorMessage=allErrors[0]?.message || "Validation Error";
        }

        return res.status(400).json({
            message:firstErrorMessage,
            errors:allErrors,
        })
    }

    const {name,email,password}=validate.data;

    const rateLimitKey=`register-rate-limit:${req.ip}:${email}`;

    if(await redisClient.get(rateLimitKey)){
        return res.status(429).json({
            message:"Too many registration attempts. Please try again later.",
        });
    }

    const existingUser=await User.findOne({email});
    if(existingUser){
        return res.status(400).json({
            message:"User with this email already exists",
        });
    }

    const hashedPassword=await bcrypt.hash(password,10);

    const verifyToken=crypto.randomBytes(32).toString("hex");

    const verifyKey=`verify:${verifyToken}`;

    const datatoStore=JSON.stringify({
        name,
        email,
        password:hashedPassword,
    });

    await redisClient.set(verifyKey,datatoStore,{
        EX:300, // 5 minutes
    });

    const html=getVerifyEmailHtml({email,token:verifyToken});
    
    const subject="Verify your email for Account creation";

    await sendMail({
        email,
        subject,
        html,
    });

    await redisClient.set(rateLimitKey,"true",{
        EX:60, // 1 minute
    });


    res.json({message:"If you mail is valid, a verification like has been sent .It will be expire in 5 minutes."});
});

export const verifyUser=TryCatch(async(req,res)=>{
    const {token}=req.params;

    if(!token){
        return res.status(400).json({message:"Verification token is required"});
    }

    const verifyKey=`verify:${token}`;

    const userDataJson=await redisClient.get(verifyKey);

    if(!userDataJson){
        return res.status(400).json({message:"Verification link is expired"});
    }

    await redisClient.del(verifyKey);

    const userData=JSON.parse(userDataJson);

    const existingUser=await User.findOne({email:userData.email});
    if(existingUser){
        return res.status(400).json({
            message:"User with this email already exists",
        });
    }

    const newUser=await User.create({
        name:userData.name,
        email:userData.email,
        password:userData.password,
    });

    res.status(201).json({message:"Email verified successfully! your accaunt has been created.",
        user:{
            _id:newUser._id,
            name:newUser.name,
            email:newUser.email,    
        }
    });
});


export const loginUser=TryCatch(async(req,res)=>{
    const sanitizeBody=sanitize(req.body);
    const validate=loginSchema.safeParse(sanitizeBody);

    if(!validate.success){
        const zodError=validate.error;
        let firstErrorMessage="Validation failed";
        let allErrors=[];

        if(zodError?.issues && Array.isArray(zodError.issues)){
            allErrors=zodError.issues.map((issue)=>({
                field:issue.path ? issue.path.join(".") : "unknown",
                message:issue.message || "Validation Error",
                code:issue.code,
            }));

            firstErrorMessage=allErrors[0]?.message || "Validation Error";
        }

        return res.status(400).json({
            message:firstErrorMessage,
            errors:allErrors,
        })
    }

    const {email,password}=validate.data;

    const rateLimitKey=`login-rate-limit:${req.ip}:${email}`;

    if(await redisClient.get(rateLimitKey)){
        return res.status(429).json({
            message:"Too many login attempts. Please try again later.",
        });
    }

    const existingUser=await User.findOne({email});
    if(!existingUser){
        return res.status(400).json({
            message:"Invalid credentials",
        });
    }

    const comparePassword=await bcrypt.compare(password,existingUser.password);

    if(!comparePassword){
        return res.status(400).json({
            message:"Invalid credentials",
        });
    }

    const otp=Math.floor(100000 + Math.random() * 900000).toString();

    const otpKey=`otp:${email}`;

   await redisClient.set(otpKey,JSON.stringify(otp),{
        EX:180, // 3 minute
    });



    const subject="otp for verification";

    const html=getOtpHtml({email,otp});

    await sendMail({
        email,
        subject,
        html,
    });

    await redisClient.set(rateLimitKey,"true",{
        EX:60,
    });

    res.json({
        message:"If your email is valid, an otp has been sent.It will be valid for 5 minutes."
    });

});

export const verifyOtp=TryCatch(async(req,res)=>{
    const {email,otp} =req.body;

    if(!email || !otp){
        return res.status(400).json({
            message:"Please provide all details",
        });
    }

    const otpKey=`otp:${email}`;

    const storedOtpString=await redisClient.get(otpKey);

    if(!storedOtpString){
        return res.status(400).json({
            message:"otp expired",
        });
    }

    const storedOtp=JSON.parse(storedOtpString);
    

    if(storedOtp!==otp){
        return res.status(400).json({
            message:"Invalid otp",
        });
    }

    await redisClient.del(otpKey);

    let user=await User.findOne({email});

    const tokenData=await generateToken(user._id,res);

    res.status(200).json({
        message:`Welcome ${user.name}`,
        user,
    });


});

export const myProfile=TryCatch(async(req,res)=>{
    const user=req.user;
    res.json(user);
});

export const refreshToken=TryCatch(async(req,res)=>{
    
    const refreshToken=req.cookies.refreshToken;

    if(!refreshToken){
        return res.status(401).json({
            message:"Invalid Token",
        });
    }

    const decode= await verifyRefreshToken(refreshToken);

    if(!decode){
        return res.status(401).json({
            message:"Invalid Token",
        });
    }

    generateAccessToken(decode.id,res);

    res.status(200).json({
        message:"Token refreshed",
    })
});

export const logOutUser=TryCatch(async(req,res)=>{
    const userId=req.user._id;

    await revokeRefershToken(userId);

    res.clearCookie("refreshToken");
    res.clearCookie("accessToken");

    await redisClient.del(`user:${userId}`);

    res.json({
        message:"logged Out successfully",
    })
});