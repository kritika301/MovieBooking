import Movie from "../models/movie.js";
import Theatre from "../models/theatre.js";
import Showtime from "../models/showtime.js";
import Booking from "../models/booking.js";

// Add a new movie
export const addMovie = async(req, res)=>{
   try{
    const movie = new Movie(req.body);
    await movie.save();
    res.status(201).json({
        success: true,
        message: "Movie added successfully",
        data: movie
    });
   }
   catch(err){
    console.error("Error adding movie:", err);
    res.status(500).json({
        success: false,
        message: "Failed to add movie",
    });
   }
};

// Get all movies
export const getAllMovies = async(req, res)=>{
   try{
    const movies = await Movie.find().sort({ createdAt: -1 });
    res.status(200).json({
        success: true,
        message: "Movies fetched successfully",
        data: movies
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Get movie by ID
export const getMovieById = async(req, res)=>{
   try{
    const movie = await Movie.findById(req.params.id);
    if(!movie){
        return res.status(404).json({
            success: false,
            message: "Movie not found"
        });
    }
    res.status(200).json({
        success: true,
        message: "Movie fetched successfully",
        data: movie
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Update movie
export const updateMovie = async(req, res)=>{
   try{
    const movie = await Movie.findByIdAndUpdate(
        req.params.id, 
        req.body, 
        { new: true }
    );
    if(!movie){
        return res.status(404).json({
            success: false,
            message: "Movie not found"
        });
    }
    res.status(200).json({
        success: true,
        message: "Movie updated successfully",
        data: movie
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Delete movie
export const deleteMovie = async(req, res)=>{
   try{
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if(!movie){
        return res.status(404).json({
            success: false,
            message: "Movie not found"
        });
    }
    res.status(200).json({
        success: true,
        message: "Movie deleted successfully"
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Search movies
export const searchMovies = async(req, res)=>{
   try{
    const { query, genre, language } = req.query;
    let searchCriteria = {};
    
    if(query){
        searchCriteria.$or = [
            { title: { $regex: query, $options: 'i' } },
            { description: { $regex: query, $options: 'i' } }
        ];
    }
    if(genre){
        searchCriteria.genre = { $in: [new RegExp(genre, 'i')] };
    }
    if(language){
        searchCriteria.language = { $in: [new RegExp(language, 'i')] };
    }
    
    const movies = await Movie.find(searchCriteria).sort({ createdAt: -1 });
    res.status(200).json({
        success: true,
        message: "Search results fetched successfully",
        data: movies
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};