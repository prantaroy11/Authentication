import {z} from "zod";

export const registerSchema=z.object({
    name:z.string().min(3,{message:"Name should be at least 3 characters long"}),
    email:z.string().email({message:"Invalid email address"}),
    password:z.string().min(8,{message:"Password should be at least 8 characters long"}),
});

export const loginSchema=z.object({
    email:z.string().email({message:"Invalid email address"}),
    password:z.string().min(8,{message:"Password should be at least 8 characters long"}),
});

