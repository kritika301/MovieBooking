import Showtime from "../models/showtime.js";
import Movie from "../models/movie.js";
import Theatre from "../models/theatre.js";

// Add a new showtime
export const addShowtime = async(req, res)=>{
   try{
    const { movieId, theatreId, screen, showDate, showTime, price, totalSeats } = req.body;

    // Input validation
    if (!movieId || !theatreId || !screen || !showDate || !showTime || !price || !totalSeats) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    // Check if movie and theatre exist
    const movie = await Movie.findById(movieId);
    const theatre = await Theatre.findById(theatreId);

    if(!movie){
        return res.status(404).json({
            success: false,
            message: "Movie not found"
        });
    }

    if(!theatre){
        return res.status(404).json({
            success: false,
            message: "Theatre not found"
        });
    }

    // Check for duplicate showtime
    const existingShowtime = await Showtime.findOne({
        movie: movieId,
        theatre: theatreId,
        showDate: new Date(showDate),
        showTime: showTime,
        'screen.screenNumber': screen.screenNumber
    });

    if (existingShowtime) {
        return res.status(409).json({
            success: false,
            message: "Showtime already exists for this movie, theatre, date, time, and screen"
        });
    }

    const showtime = new Showtime({
        movie: movieId,
        theatre: theatreId,
        screen: screen,
        showDate: new Date(showDate),
        showTime: showTime,
        price: parseInt(price),
        availableSeats: parseInt(totalSeats),
        totalSeats: parseInt(totalSeats)
    });

    await showtime.save();

    res.status(201).json({
        success: true,
        message: "Showtime added successfully",
        data: showtime
    });
   }
   catch(err){
    console.error("Error adding showtime:", err);
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: "Validation error",
            errors: Object.values(err.errors).map(e => e.message)
        });
    }
    res.status(500).json({
        success: false,
        message: "Internal server error",
    });
   }
};

// Get showtimes for a movie
export const getShowtimesByMovie = async(req, res)=>{
   try{
    const { movieId, city, date } = req.query;
    
    console.log("Showtime query params:", { movieId, city, date });
    
    let query = { movie: movieId, status: 'Active' };
    
    if(date){
        const startDate = new Date(date);
        const endDate = new Date(date);
        endDate.setDate(endDate.getDate() + 1);
        query.showDate = { $gte: startDate, $lt: endDate };
    }

    console.log("MongoDB query:", query);

    const showtimes = await Showtime.find(query)
        .populate('theatre', 'name location city address')
        .populate('movie', 'title poster duration')
        .sort({ showTime: 1 });

    console.log("Found showtimes:", showtimes.length);

    // Filter by city if provided
    let filteredShowtimes = showtimes;
    if(city){
        filteredShowtimes = showtimes.filter(st => 
            st.theatre.city.toLowerCase().includes(city.toLowerCase())
        );
        console.log("Filtered by city:", filteredShowtimes.length);
    }

    res.status(200).json({
        success: true,
        message: "Showtimes fetched successfully",
        data: filteredShowtimes
    });
   }
   catch(err){
    console.error("Error fetching showtimes:", err);
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Get showtimes for a theatre
export const getShowtimesByTheatre = async(req, res)=>{
   try{
    const { theatreId, date } = req.query;
    
    let query = { theatre: theatreId, status: 'Active' };
    
    if(date){
        const startDate = new Date(date);
        const endDate = new Date(date);
        endDate.setDate(endDate.getDate() + 1);
        query.showDate = { $gte: startDate, $lt: endDate };
    }

    const showtimes = await Showtime.find(query)
        .populate('movie', 'title poster duration genre')
        .populate('theatre', 'name location')
        .sort({ showTime: 1 });

    res.status(200).json({
        success: true,
        message: "Showtimes fetched successfully",
        data: showtimes
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Get all showtimes
export const getAllShowtimes = async(req, res)=>{
   try{
    const showtimes = await Showtime.find()
        .populate('movie', 'title poster duration genre')
        .populate('theatre', 'name location city')
        .sort({ showDate: 1, showTime: 1 });

    res.status(200).json({
        success: true,
        message: "All showtimes fetched successfully",
        data: showtimes
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Update showtime
export const updateShowtime = async(req, res)=>{
   try{
    const showtime = await Showtime.findByIdAndUpdate(
        req.params.id, 
        req.body, 
        { new: true, runValidators: true }
    );
    if(!showtime){
        return res.status(404).json({
            success: false,
            message: "Showtime not found"
        });
    }
    res.status(200).json({
        success: true,
        message: "Showtime updated successfully",
        data: showtime
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Delete showtime
export const deleteShowtime = async(req, res)=>{
   try{
    const showtime = await Showtime.findByIdAndDelete(req.params.id);
    if(!showtime){
        return res.status(404).json({
            success: false,
            message: "Showtime not found"
        });
    }
    res.status(200).json({
        success: true,
        message: "Showtime deleted successfully"
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Get booked seats for a showtime
export const getBookedSeats = async(req, res)=>{
   try{
    const { showtimeId } = req.params;
    
    const showtime = await Showtime.findById(showtimeId);
    if(!showtime){
        return res.status(404).json({
            success: false,
            message: "Showtime not found"
        });
    }

    res.status(200).json({
        success: true,
        message: "Booked seats fetched successfully",
        data: {
            bookedSeats: showtime.bookedSeats,
            availableSeats: showtime.availableSeats,
            totalSeats: showtime.totalSeats
        }
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};
