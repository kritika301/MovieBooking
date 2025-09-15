import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getAllMovies } from "../../apicalls/movies";
import { getAllTheatres } from "../../apicalls/theatres";
import { addShowtime } from "../../apicalls/showtimes";
import { toast } from "react-toastify";
import { ShowLoading, HideLoading } from "../../redux/loadersSlice";

function ShowtimeForm({ onClose, onSuccess }) {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.users);
    
    const [formData, setFormData] = useState({
        movieId: "",
        theatreId: "",
        screenNumber: 1,
        screenType: "2D",
        showDate: "",
        showTime: "",
        price: 250,
        totalSeats: 120
    });
    
    const [movies, setMovies] = useState([]);
    const [theatres, setTheatres] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [moviesRes, theatresRes] = await Promise.all([
                getAllMovies(),
                getAllTheatres()
            ]);
            
            if (moviesRes.success) {
                setMovies(moviesRes.data);
            }
            if (theatresRes.success) {
                setTheatres(theatresRes.data);
            }
        } catch (error) {
            toast.error("Failed to fetch data");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Strict validation for adding showtimes
        if (!formData.movieId || !formData.theatreId || !formData.showDate || !formData.showTime) {
            toast.error("Please fill in all required fields");
            return;
        }

        // Additional validation for adding
        const price = parseInt(formData.price);
        const totalSeats = parseInt(formData.totalSeats);
        const screenNumber = parseInt(formData.screenNumber);

        if (price < 50 || price > 5000) {
            toast.error("Price must be between ₹50 and ₹5000");
            return;
        }

        if (totalSeats < 20 || totalSeats > 500) {
            toast.error("Total seats must be between 20 and 500");
            return;
        }

        if (screenNumber < 1 || screenNumber > 20) {
            toast.error("Screen number must be between 1 and 20");
            return;
        }

        // Check if show date is not in the past
        const showDate = new Date(formData.showDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (showDate < today) {
            toast.error("Show date cannot be in the past");
            return;
        }

        try {
            dispatch(ShowLoading());
            
            const showtimeData = {
                movieId: formData.movieId,
                theatreId: formData.theatreId,
                screen: {
                    screenNumber: screenNumber,
                    screenType: formData.screenType
                },
                showDate: formData.showDate,
                showTime: formData.showTime,
                price: price,
                totalSeats: totalSeats
            };

            const response = await addShowtime(showtimeData);
            dispatch(HideLoading());

            if (response.success) {
                toast.success("Showtime created successfully!");
                onSuccess && onSuccess();
                onClose && onClose();
            } else {
                toast.error(response.message || "Failed to create showtime");
            }
        } catch (error) {
            dispatch(HideLoading());
            toast.error("Failed to create showtime");
        }
    };

    const getAvailableDates = () => {
        const dates = [];
        const today = new Date();
        for (let i = 0; i < 30; i++) { // Next 30 days
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            dates.push({
                value: date.toISOString().split('T')[0],
                label: date.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    month: 'long', 
                    day: 'numeric',
                    year: 'numeric'
                })
            });
        }
        return dates;
    };

    const getAvailableTimes = () => {
        return [
            { value: "09:00", label: "9:00 AM" },
            { value: "09:30", label: "9:30 AM" },
            { value: "10:00", label: "10:00 AM" },
            { value: "10:30", label: "10:30 AM" },
            { value: "11:00", label: "11:00 AM" },
            { value: "11:30", label: "11:30 AM" },
            { value: "12:00", label: "12:00 PM" },
            { value: "12:30", label: "12:30 PM" },
            { value: "13:00", label: "1:00 PM" },
            { value: "13:30", label: "1:30 PM" },
            { value: "14:00", label: "2:00 PM" },
            { value: "14:30", label: "2:30 PM" },
            { value: "15:00", label: "3:00 PM" },
            { value: "15:30", label: "3:30 PM" },
            { value: "16:00", label: "4:00 PM" },
            { value: "16:30", label: "4:30 PM" },
            { value: "17:00", label: "5:00 PM" },
            { value: "17:30", label: "5:30 PM" },
            { value: "18:00", label: "6:00 PM" },
            { value: "18:30", label: "6:30 PM" },
            { value: "19:00", label: "7:00 PM" },
            { value: "19:30", label: "7:30 PM" },
            { value: "20:00", label: "8:00 PM" },
            { value: "20:30", label: "8:30 PM" },
            { value: "21:00", label: "9:00 PM" },
            { value: "21:30", label: "9:30 PM" },
            { value: "22:00", label: "10:00 PM" },
            { value: "22:30", label: "10:30 PM" },
            { value: "23:00", label: "11:00 PM" }
        ];
    };

    const getScreenTypes = () => {
        return [
            { value: "2D", label: "2D" },
            { value: "3D", label: "3D" },
            { value: "IMAX", label: "IMAX" },
            { value: "4DX", label: "4DX" },
            { value: "Dolby", label: "Dolby" }
        ];
    };

    if (loading) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading form data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-red-100">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-red-600">Create New Showtime</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 text-2xl"
                        >
                            ×
                        </button>
                    </div>
                    <p className="text-gray-600 mt-2">Add a new showtime for a specific movie and theatre</p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Movie Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Movie <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="movieId"
                            value={formData.movieId}
                            onChange={handleChange}
                            className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                            required
                        >
                            <option value="">Choose a movie</option>
                            {movies.map(movie => (
                                <option key={movie._id} value={movie._id}>
                                    {movie.title} ({movie.year})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Theatre Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Theatre <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="theatreId"
                            value={formData.theatreId}
                            onChange={handleChange}
                            className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                            required
                        >
                            <option value="">Choose a theatre</option>
                            {theatres.map(theatre => (
                                <option key={theatre._id} value={theatre._id}>
                                    {theatre.name} - {theatre.city}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Screen Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Screen Number
                            </label>
                            <input
                                type="number"
                                name="screenNumber"
                                value={formData.screenNumber}
                                onChange={handleChange}
                                min="1"
                                max="20"
                                className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Screen Type
                            </label>
                            <select
                                name="screenType"
                                value={formData.screenType}
                                onChange={handleChange}
                                className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                            >
                                {getScreenTypes().map(type => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Date and Time */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Show Date <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                name="showDate"
                                value={formData.showDate}
                                onChange={handleChange}
                                min={new Date().toISOString().split('T')[0]}
                                max={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                                className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Show Time <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="showTime"
                                value={formData.showTime}
                                onChange={handleChange}
                                className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                required
                            >
                                <option value="">Select time</option>
                                {getAvailableTimes().map(time => (
                                    <option key={time.value} value={time.value}>
                                        {time.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Price and Seats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Ticket Price (₹)
                            </label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                min="100"
                                max="2000"
                                className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Total Seats
                            </label>
                            <input
                                type="number"
                                name="totalSeats"
                                value={formData.totalSeats}
                                onChange={handleChange}
                                min="50"
                                max="500"
                                className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                            />
                        </div>
                    </div>

                    {/* Form Actions */}
                    <div className="flex justify-end gap-4 pt-6 border-t border-red-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                        >
                            Create Showtime
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ShowtimeForm;
