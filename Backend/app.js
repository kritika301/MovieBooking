import express from "express"
import cors from "cors";
import dotenv from "dotenv"
import cookieParser from "cookie-parser";
import moviesRoute from "./routes/moviesRoute.js"
import userRoute from "./routes/userRoute.js";
import theatreRoute from "./routes/theatreRoute.js";
import showtimeRoute from "./routes/showtimeRoute.js";
import bookingRoute from "./routes/bookingRoute.js";
import sampleDataRoute from "./routes/sampleDataRoute.js";
import statsRoute from "./routes/statsRoute.js";
import { connectDB } from "./config/db.js";
dotenv.config();

const app = express();

// middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: "http://localhost:5173", // Frontend URL
    credentials: true
}));

// Routes
app.use("/users", userRoute);
app.use("/movies", moviesRoute);
app.use("/theatres", theatreRoute);
app.use("/showtimes", showtimeRoute);
app.use("/bookings", bookingRoute);
app.use("/sample-data", sampleDataRoute);
app.use("/stats", statsRoute);



// Server Start
const startServer = async()=>{
    await connectDB();
app.listen(process.env.PORT, ()=>{
    console.log(`Server is Running on port ${process.env.PORT}`);
});
}
startServer();