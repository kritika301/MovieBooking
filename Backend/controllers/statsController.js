import Movie from "../models/movie.js";
import Theatre from "../models/theatre.js";
import Booking from "../models/booking.js";

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
    try {
        // Get total movies count
        const totalMovies = await Movie.countDocuments();
        
        // Get active theatres count (theatres with at least one showtime)
        const activeTheatres = await Theatre.countDocuments();
        
        // Get total revenue from all completed bookings
        const revenueResult = await Booking.aggregate([
            { $match: { paymentStatus: 'Completed' } },
            { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
        ]);
        
        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;
        
        // Get total bookings count
        const totalBookings = await Booking.countDocuments();
        
        // Get recent bookings (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        const recentBookings = await Booking.countDocuments({
            createdAt: { $gte: sevenDaysAgo }
        });
        
        res.status(200).json({
            success: true,
            message: "Dashboard stats fetched successfully",
            data: {
                totalMovies,
                activeTheatres,
                totalRevenue,
                totalBookings,
                recentBookings
            }
        });
    } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics",
            error: error.message
        });
    }
};

// Get user-specific statistics
export const getUserStats = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Get user's total bookings
        const userBookings = await Booking.find({ user: userId });
        const totalBookings = userBookings.length;
        
        // Calculate total spent by user
        const totalSpent = userBookings.reduce((sum, booking) => {
            return sum + (booking.totalAmount || 0);
        }, 0);
        
        // Get user's favorite genre
        const genreCounts = {};
        userBookings.forEach(booking => {
            if (booking.movie && booking.movie.genre) {
                genreCounts[booking.movie.genre] = (genreCounts[booking.movie.genre] || 0) + 1;
            }
        });
        
        const favoriteGenre = Object.keys(genreCounts).reduce((a, b) => 
            genreCounts[a] > genreCounts[b] ? a : b, 'Action'
        );
        
        // Get recent bookings (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const recentBookings = userBookings.filter(booking => 
            new Date(booking.createdAt) >= thirtyDaysAgo
        ).length;
        
        res.status(200).json({
            success: true,
            message: "User stats fetched successfully",
            data: {
                totalBookings,
                totalSpent,
                favoriteGenre,
                recentBookings
            }
        });
    } catch (error) {
        console.error("Error fetching user stats:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch user statistics",
            error: error.message
        });
    }
};
