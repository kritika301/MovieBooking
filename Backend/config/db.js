import mongoose from "mongoose"
import dotenv from "dotenv";
dotenv.config(); 


// MongoDB Connection
export const connectDB = async()=>{
    try{
        const mongoURI = process.env.MONGO_URL || "mongodb+srv://kritika_pathak:O972KgeLXnGfYapn@cluster0.trjhmbm.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
        
        if (!process.env.MONGODB_URI && !process.env.MONGO_URL) {
            console.log("⚠️  No MONGODB_URI found in environment variables. Using default: mongodb://localhost:27017/moviehub");
            console.log("💡 Please create a .env file with: MONGODB_URI=your_mongodb_connection_string");
        }
        
        await mongoose.connect(mongoURI);
        console.log("✅ DB Connection Successful");
    }
   catch(err){ 
        console.log("❌ DB Connection Failed:", err.message);
        console.log("💡 Please check your MongoDB connection string in .env file");
        process.exit(1);
}
};