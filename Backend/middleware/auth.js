import jwt from "jsonwebtoken";
import dotenv from "dotenv"
dotenv.config();

export const auth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                success: false, 
                message: "Access denied. No token provided." 
            });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = { id: decoded.id };
        next();

    } catch (err) {
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                success: false, 
                message: "Invalid token." 
            });
        } else if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                success: false, 
                message: "Token expired." 
            });
        }
        return res.status(401).json({ 
            success: false, 
            message: "Unauthorized access." 
        });
    }
};