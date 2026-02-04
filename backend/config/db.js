import mongoose from "mongoose";

const connectDB=async()=>{
    try{
        await mongoose.connect(process.env.MONGO_URL,{
            dbName:"MERNAuthentication"
        });

        console.log("MongoDB connected successfully");
    }catch(err){
        console.log("MongoDB connection failed",err);
    }
}

export default connectDB;