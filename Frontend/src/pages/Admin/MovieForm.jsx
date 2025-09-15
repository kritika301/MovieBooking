import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addMovie } from "../../apicalls/movies";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { ShowLoading, HideLoading } from "../../redux/loadersSlice";

// Movie Form - Add new movies
function MovieForm() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    
    // Form data state
    const [movieData, setMovieData] = useState({
        title: "",
        description: "",
        releaseDate: "",
        duration: "",
        genre: "",
        language: "",
        poster: "",
        year: "",
        director: "",
        rating: "",
        cast: ""
    });

    // Handle input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setMovieData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Strict validation for adding movies
        if (!movieData.title || !movieData.description || !movieData.releaseDate || 
            !movieData.duration || !movieData.genre || !movieData.language || !movieData.poster ||
            !movieData.year || !movieData.director || !movieData.rating || !movieData.cast) {
            toast.error("Please fill in all required fields!");
            return;
        }
        
        // Additional validation for adding
        const duration = parseInt(movieData.duration);
        const year = parseInt(movieData.year);
        
        if (duration < 60 || duration > 300) {
            toast.error("Duration must be between 60 and 300 minutes!");
            return;
        }
        
        if (year < 1900 || year > new Date().getFullYear() + 5) {
            toast.error("Year must be between 1900 and " + (new Date().getFullYear() + 5));
            return;
        }
        
        try {
            dispatch(ShowLoading());
            
            // Format data for API - convert strings to arrays where needed
            const formattedData = {
                ...movieData,
                genre: movieData.genre ? [movieData.genre] : [],
                language: movieData.language ? [movieData.language] : [],
                cast: movieData.cast ? movieData.cast.split(',').map(name => name.trim()) : [],
                year: year,
                duration: duration
            };
            
            const response = await addMovie(formattedData);
            dispatch(HideLoading());
            
            if(response.success) {
                toast.success("Movie added successfully!");
                navigate("/admin");
            } else {
                toast.error(response.message || "Failed to add movie");
            }
        } catch(error) {
            dispatch(HideLoading());
            toast.error("Failed to add movie");
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-white py-8">
            <div className="max-w-2xl mx-auto px-4">
                
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-red-600">🎬 Add New Movie</h1>
                    <button
                        onClick={() => navigate("/admin")}
                        className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition font-medium"
                    >
                        ← Back to Dashboard
                    </button>
                </div>

                {/* Form */}
                <div className="bg-white rounded-lg shadow-lg border border-red-100 p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        
                        {/* Movie Title */}
                        <div>
                            <label className="block text-sm font-medium text-red-600 mb-2">
                                Movie Title *
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={movieData.title}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border-2 border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                                placeholder="Enter movie title"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-red-600 mb-2">
                                Description *
                            </label>
                            <textarea
                                name="description"
                                value={movieData.description}
                                onChange={handleInputChange}
                                rows={4}
                                className="w-full px-4 py-3 border-2 border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                                placeholder="Enter movie description"
                            />
                        </div>

                        {/* Poster URL */}
                        <div>
                            <label className="block text-sm font-medium text-red-600 mb-2">
                                Poster URL *
                            </label>
                            <input
                                type="text"
                                name="poster"
                                value={movieData.poster}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border-2 border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                                placeholder="https://example.com/poster.jpg"
                            />
                        </div>

                        {/* Release Date and Duration */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-red-600 mb-2">
                                    Release Date *
                                </label>
                                <input
                                    type="date"
                                    name="releaseDate"
                                    value={movieData.releaseDate}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border-2 border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-red-600 mb-2">
                                    Duration (minutes) *
                                </label>
                                <input
                                    type="number"
                                    name="duration"
                                    value={movieData.duration}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border-2 border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                                    placeholder="e.g., 150"
                                />
                            </div>
                        </div>

                        {/* Genre and Language */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-red-600 mb-2">
                                    Genre *
                                </label>
                                <select
                                    name="genre"
                                    value={movieData.genre}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border-2 border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                                >
                                    <option value="">Select Genre</option>
                                    <option value="Action">Action</option>
                                    <option value="Comedy">Comedy</option>
                                    <option value="Drama">Drama</option>
                                    <option value="Horror">Horror</option>
                                    <option value="Romance">Romance</option>
                                    <option value="Thriller">Thriller</option>
                                    <option value="Sci-Fi">Sci-Fi</option>
                                    <option value="Fantasy">Fantasy</option>
                                    <option value="Animation">Animation</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-red-600 mb-2">
                                    Language *
                                </label>
                                <input
                                    type="text"
                                    name="language"
                                    value={movieData.language}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border-2 border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                                    placeholder="e.g., English, Hindi, Tamil"
                                />
                            </div>
                        </div>

                        {/* Year and Director */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-red-600 mb-2">
                                    Year *
                                </label>
                                <input
                                    type="number"
                                    name="year"
                                    value={movieData.year}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border-2 border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                                    placeholder="e.g., 2024"
                                    min="1900"
                                    max="2030"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-red-600 mb-2">
                                    Director *
                                </label>
                                <input
                                    type="text"
                                    name="director"
                                    value={movieData.director}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border-2 border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                                    placeholder="e.g., Christopher Nolan"
                                />
                            </div>
                        </div>

                        {/* Rating */}
                        <div>
                            <label className="block text-sm font-medium text-red-600 mb-2">
                                Rating *
                            </label>
                            <select
                                name="rating"
                                value={movieData.rating}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border-2 border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                            >
                                <option value="">Select Rating</option>
                                <option value="G">G - General Audiences</option>
                                <option value="PG">PG - Parental Guidance</option>
                                <option value="PG-13">PG-13 - Parents Strongly Cautioned</option>
                                <option value="R">R - Restricted</option>
                                <option value="NC-17">NC-17 - Adults Only</option>
                                <option value="U">U - Universal</option>
                                <option value="U/A">U/A - Parental Guidance</option>
                                <option value="A">A - Adults Only</option>
                            </select>
                        </div>

                        {/* Cast */}
                        <div>
                            <label className="block text-sm font-medium text-red-600 mb-2">
                                Cast *
                            </label>
                            <input
                                type="text"
                                name="cast"
                                value={movieData.cast}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border-2 border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                                placeholder="e.g., Tom Hanks, Emma Stone, Ryan Gosling"
                            />
                            <p className="text-sm text-gray-500 mt-1">Enter cast members separated by commas</p>
                        </div>

                        {/* Submit Buttons */}
                        <div className="flex gap-4 pt-6">
                            <button
                                type="submit"
                                className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-all duration-300 hover:scale-105"
                            >
                                🎬 Add Movie
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate("/admin")}
                                className="px-8 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-medium transition-all duration-300"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default MovieForm;
