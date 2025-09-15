import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const generateToken =(payload)=>{
    try{
        let token =  jwt.sign(payload, process.env.JWT_SECRET,{expiresIn : '1d'})
        return token
    }   
    catch(err){
        console.error("Error generating JWT token:", err.message);
    }
};