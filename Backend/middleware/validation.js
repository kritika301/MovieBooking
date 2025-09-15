// Validation middleware for different operations (add vs edit)

// Movie validation schemas
export const movieAddValidation = (req, res, next) => {
    const { title, description, duration, genre, language, releaseDate, poster, rating, director, cast, year } = req.body;
    
    // Required fields for adding a movie
    const requiredFields = ['title', 'description', 'duration', 'genre', 'language', 'releaseDate', 'poster', 'rating', 'director', 'cast', 'year'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: `Missing required fields: ${missingFields.join(', ')}`
        });
    }
    
    // Basic type validation
    if (typeof title !== 'string' || title.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: "Title must be a non-empty string"
        });
    }
    
    if (typeof description !== 'string' || description.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: "Description must be a non-empty string"
        });
    }
    
    if (typeof duration !== 'number' || duration <= 0) {
        return res.status(400).json({
            success: false,
            message: "Duration must be a positive number"
        });
    }
    
    if (!Array.isArray(genre) || genre.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Genre must be a non-empty array"
        });
    }
    
    if (!Array.isArray(language) || language.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Language must be a non-empty array"
        });
    }
    
    if (!Array.isArray(cast) || cast.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Cast must be a non-empty array"
        });
    }
    
    if (typeof year !== 'number' || year < 1900 || year > new Date().getFullYear() + 5) {
        return res.status(400).json({
            success: false,
            message: "Year must be between 1900 and " + (new Date().getFullYear() + 5)
        });
    }
    
    next();
};

export const movieEditValidation = (req, res, next) => {
    const { title, description, duration, genre, language, releaseDate, poster, rating, director, cast, year } = req.body;
    
    // For editing, only validate fields that are provided
    if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0)) {
        return res.status(400).json({
            success: false,
            message: "Title must be a non-empty string"
        });
    }
    
    if (description !== undefined && (typeof description !== 'string' || description.trim().length === 0)) {
        return res.status(400).json({
            success: false,
            message: "Description must be a non-empty string"
        });
    }
    
    if (duration !== undefined && (typeof duration !== 'number' || duration <= 0)) {
        return res.status(400).json({
            success: false,
            message: "Duration must be a positive number"
        });
    }
    
    if (genre !== undefined && (!Array.isArray(genre) || genre.length === 0)) {
        return res.status(400).json({
            success: false,
            message: "Genre must be a non-empty array"
        });
    }
    
    if (language !== undefined && (!Array.isArray(language) || language.length === 0)) {
        return res.status(400).json({
            success: false,
            message: "Language must be a non-empty array"
        });
    }
    
    if (cast !== undefined && (!Array.isArray(cast) || cast.length === 0)) {
        return res.status(400).json({
            success: false,
            message: "Cast must be a non-empty array"
        });
    }
    
    if (year !== undefined && (typeof year !== 'number' || year < 1900 || year > new Date().getFullYear() + 5)) {
        return res.status(400).json({
            success: false,
            message: "Year must be between 1900 and " + (new Date().getFullYear() + 5)
        });
    }
    
    next();
};

// Theatre validation schemas
export const theatreAddValidation = (req, res, next) => {
    const { name, address, city, state, zip, phone, email, totalScreens } = req.body;
    
    // Required fields for adding a theatre
    const requiredFields = ['name', 'address', 'city', 'state', 'zip', 'phone', 'email', 'totalScreens'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: `Missing required fields: ${missingFields.join(', ')}`
        });
    }
    
    // Basic validation
    if (typeof name !== 'string' || name.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: "Name must be a non-empty string"
        });
    }
    
    if (typeof address !== 'string' || address.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: "Address must be a non-empty string"
        });
    }
    
    if (typeof city !== 'string' || city.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: "City must be a non-empty string"
        });
    }
    
    if (typeof state !== 'string' || state.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: "State must be a non-empty string"
        });
    }
    
    if (typeof zip !== 'string' || !/^\d{6}$/.test(zip)) {
        return res.status(400).json({
            success: false,
            message: "ZIP code must be 6 digits"
        });
    }
    
    if (typeof phone !== 'string' || !/^[6-9]\d{9}$/.test(phone)) {
        return res.status(400).json({
            success: false,
            message: "Phone number must be a valid 10-digit Indian mobile number"
        });
    }
    
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
            success: false,
            message: "Invalid email format"
        });
    }
    
    if (typeof totalScreens !== 'number' || totalScreens < 1 || totalScreens > 20) {
        return res.status(400).json({
            success: false,
            message: "Total screens must be between 1 and 20"
        });
    }
    
    next();
};

export const theatreEditValidation = (req, res, next) => {
    const { name, address, city, state, zip, phone, email, totalScreens } = req.body;
    
    // For editing, only validate fields that are provided
    if (name !== undefined && (typeof name !== 'string' || name.trim().length === 0)) {
        return res.status(400).json({
            success: false,
            message: "Name must be a non-empty string"
        });
    }
    
    if (address !== undefined && (typeof address !== 'string' || address.trim().length === 0)) {
        return res.status(400).json({
            success: false,
            message: "Address must be a non-empty string"
        });
    }
    
    if (city !== undefined && (typeof city !== 'string' || city.trim().length === 0)) {
        return res.status(400).json({
            success: false,
            message: "City must be a non-empty string"
        });
    }
    
    if (state !== undefined && (typeof state !== 'string' || state.trim().length === 0)) {
        return res.status(400).json({
            success: false,
            message: "State must be a non-empty string"
        });
    }
    
    if (zip !== undefined && (typeof zip !== 'string' || !/^\d{6}$/.test(zip))) {
        return res.status(400).json({
            success: false,
            message: "ZIP code must be 6 digits"
        });
    }
    
    if (phone !== undefined && (typeof phone !== 'string' || !/^[6-9]\d{9}$/.test(phone))) {
        return res.status(400).json({
            success: false,
            message: "Phone number must be a valid 10-digit Indian mobile number"
        });
    }
    
    if (email !== undefined && (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
        return res.status(400).json({
            success: false,
            message: "Invalid email format"
        });
    }
    
    if (totalScreens !== undefined && (typeof totalScreens !== 'number' || totalScreens < 1 || totalScreens > 20)) {
        return res.status(400).json({
            success: false,
            message: "Total screens must be between 1 and 20"
        });
    }
    
    next();
};

// Showtime validation schemas
export const showtimeAddValidation = (req, res, next) => {
    const { movieId, theatreId, screen, showDate, showTime, price, totalSeats } = req.body;
    
    // Required fields for adding a showtime
    const requiredFields = ['movieId', 'theatreId', 'screen', 'showDate', 'showTime', 'price', 'totalSeats'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: `Missing required fields: ${missingFields.join(', ')}`
        });
    }
    
    // Basic validation
    if (typeof movieId !== 'string' || movieId.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: "Movie ID must be a valid string"
        });
    }
    
    if (typeof theatreId !== 'string' || theatreId.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: "Theatre ID must be a valid string"
        });
    }
    
    if (!screen || typeof screen.screenNumber !== 'number' || screen.screenNumber < 1 || screen.screenNumber > 20) {
        return res.status(400).json({
            success: false,
            message: "Screen number must be between 1 and 20"
        });
    }
    
    if (!screen || !['2D', '3D', 'IMAX', '4DX', 'Dolby'].includes(screen.screenType)) {
        return res.status(400).json({
            success: false,
            message: "Screen type must be one of: 2D, 3D, IMAX, 4DX, Dolby"
        });
    }
    
    if (!showDate || isNaN(new Date(showDate).getTime())) {
        return res.status(400).json({
            success: false,
            message: "Show date must be a valid date"
        });
    }
    
    if (typeof showTime !== 'string' || !/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(showTime)) {
        return res.status(400).json({
            success: false,
            message: "Show time must be in HH:MM format"
        });
    }
    
    if (typeof price !== 'number' || price < 50 || price > 5000) {
        return res.status(400).json({
            success: false,
            message: "Price must be between ₹50 and ₹5000"
        });
    }
    
    if (typeof totalSeats !== 'number' || totalSeats < 20 || totalSeats > 500) {
        return res.status(400).json({
            success: false,
            message: "Total seats must be between 20 and 500"
        });
    }
    
    next();
};

export const showtimeEditValidation = (req, res, next) => {
    const { movieId, theatreId, screen, showDate, showTime, price, totalSeats } = req.body;
    
    // For editing, only validate fields that are provided
    if (movieId !== undefined && (typeof movieId !== 'string' || movieId.trim().length === 0)) {
        return res.status(400).json({
            success: false,
            message: "Movie ID must be a valid string"
        });
    }
    
    if (theatreId !== undefined && (typeof theatreId !== 'string' || theatreId.trim().length === 0)) {
        return res.status(400).json({
            success: false,
            message: "Theatre ID must be a valid string"
        });
    }
    
    if (screen !== undefined) {
        if (typeof screen.screenNumber !== 'number' || screen.screenNumber < 1 || screen.screenNumber > 20) {
            return res.status(400).json({
                success: false,
                message: "Screen number must be between 1 and 20"
            });
        }
        
        if (!['2D', '3D', 'IMAX', '4DX', 'Dolby'].includes(screen.screenType)) {
            return res.status(400).json({
                success: false,
                message: "Screen type must be one of: 2D, 3D, IMAX, 4DX, Dolby"
            });
        }
    }
    
    if (showDate !== undefined && isNaN(new Date(showDate).getTime())) {
        return res.status(400).json({
            success: false,
            message: "Show date must be a valid date"
        });
    }
    
    if (showTime !== undefined && (typeof showTime !== 'string' || !/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(showTime))) {
        return res.status(400).json({
            success: false,
            message: "Show time must be in HH:MM format"
        });
    }
    
    if (price !== undefined && (typeof price !== 'number' || price < 50 || price > 5000)) {
        return res.status(400).json({
            success: false,
            message: "Price must be between ₹50 and ₹5000"
        });
    }
    
    if (totalSeats !== undefined && (typeof totalSeats !== 'number' || totalSeats < 20 || totalSeats > 500)) {
        return res.status(400).json({
            success: false,
            message: "Total seats must be between 20 and 500"
        });
    }
    
    next();
};
