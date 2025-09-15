import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getAllMovies } from "../../apicalls/movies";
import { getAllTheatres } from "../../apicalls/theatres";
import { addShowtime, updateShowtime } from "../../apicalls/showtimes";
import { toast } from "react-toastify";
import { ShowLoading, HideLoading } from "../../redux/loadersSlice";

function ShowtimeEditForm({ onClose, onSuccess, editingShowtime, showtimeForm, setShowtimeForm, handleShowtimeInputChange }) {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.users);
    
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // More relaxed validation for editing - only validate if fields are provided
        if (showtimeForm.price !== undefined) {
            const price = parseInt(showtimeForm.price);
            if (price < 50 || price > 5000) {
                toast.error("Price must be between ₹50 and ₹5000");
                return;
            }
        }

        if (showtimeForm.totalSeats !== undefined) {
            const totalSeats = parseInt(showtimeForm.totalSeats);
            if (totalSeats < 20 || totalSeats > 500) {
                toast.error("Total seats must be between 20 and 500");
                return;
            }
        }

        if (showtimeForm.screenNumber !== undefined) {
            const screenNumber = parseInt(showtimeForm.screenNumber);
            if (screenNumber < 1 || screenNumber > 20) {
                toast.error("Screen number must be between 1 and 20");
                return;
            }
        }

        // For editing, allow past dates if they're already set
        if (showtimeForm.showDate && !editingShowtime) {
            const showDate = new Date(showtimeForm.showDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (showDate < today) {
                toast.error("Show date cannot be in the past");
                return;
            }
        }

        try {
            dispatch(ShowLoading());
            
            const showtimeData = {
                movieId: showtimeForm.movieId,
                theatreId: showtimeForm.theatreId,
                screen: {
                    screenNumber: parseInt(showtimeForm.screenNumber),
                    screenType: showtimeForm.screenType
                },
                showDate: showtimeForm.showDate,
                showTime: showtimeForm.showTime,
                price: parseInt(showtimeForm.price),
                totalSeats: parseInt(showtimeForm.totalSeats),
                status: showtimeForm.status
            };

            const response = editingShowtime 
                ? await updateShowtime(editingShowtime._id, showtimeData)
                : await addShowtime(showtimeData);
            
            dispatch(HideLoading());

            if (response.success) {
                toast.success(editingShowtime ? "Showtime updated successfully!" : "Showtime created successfully!");
                onSuccess && onSuccess();
                onClose && onClose();
            } else {
                toast.error(response.message || `Failed to ${editingShowtime ? 'update' : 'create'} showtime`);
            }
        } catch (error) {
            dispatch(HideLoading());
            toast.error(`Failed to ${editingShowtime ? 'update' : 'create'} showtime`);
        }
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
                        <h2 className="text-2xl font-bold text-red-600">
                            {editingShowtime ? "Edit Showtime" : "Create New Showtime"}
                        </h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 text-2xl"
                        >
                            ×
                        </button>
                    </div>
                    <p className="text-gray-600 mt-2">
                        {editingShowtime ? "Update showtime details" : "Add a new showtime for a specific movie and theatre"}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Movie Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Movie <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="movieId"
                            value={showtimeForm.movieId}
                            onChange={handleShowtimeInputChange}
                            className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                            required
                        >
                            <option value="">Choose a movie</option>
                            {movies.map(movie => (
                                <option key={movie._id} value={movie._id}>
                                    {movie.title} ({new Date(movie.releaseDate).getFullYear()})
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
                            value={showtimeForm.theatreId}
                            onChange={handleShowtimeInputChange}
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
                                value={showtimeForm.screenNumber}
                                onChange={handleShowtimeInputChange}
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
                                value={showtimeForm.screenType}
                                onChange={handleShowtimeInputChange}
                                className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                            >
                                <option value="2D">2D</option>
                                <option value="3D">3D</option>
                                <option value="IMAX">IMAX</option>
                                <option value="4DX">4DX</option>
                                <option value="Dolby">Dolby</option>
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
                                value={showtimeForm.showDate}
                                onChange={handleShowtimeInputChange}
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
                                value={showtimeForm.showTime}
                                onChange={handleShowtimeInputChange}
                                className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                required
                            >
                                <option value="">Select time</option>
                                <option value="09:00">9:00 AM</option>
                                <option value="09:30">9:30 AM</option>
                                <option value="10:00">10:00 AM</option>
                                <option value="10:30">10:30 AM</option>
                                <option value="11:00">11:00 AM</option>
                                <option value="11:30">11:30 AM</option>
                                <option value="12:00">12:00 PM</option>
                                <option value="12:30">12:30 PM</option>
                                <option value="13:00">1:00 PM</option>
                                <option value="13:30">1:30 PM</option>
                                <option value="14:00">2:00 PM</option>
                                <option value="14:30">2:30 PM</option>
                                <option value="15:00">3:00 PM</option>
                                <option value="15:30">3:30 PM</option>
                                <option value="16:00">4:00 PM</option>
                                <option value="16:30">4:30 PM</option>
                                <option value="17:00">5:00 PM</option>
                                <option value="17:30">5:30 PM</option>
                                <option value="18:00">6:00 PM</option>
                                <option value="18:30">6:30 PM</option>
                                <option value="19:00">7:00 PM</option>
                                <option value="19:30">7:30 PM</option>
                                <option value="20:00">8:00 PM</option>
                                <option value="20:30">8:30 PM</option>
                                <option value="21:00">9:00 PM</option>
                                <option value="21:30">9:30 PM</option>
                                <option value="22:00">10:00 PM</option>
                                <option value="22:30">10:30 PM</option>
                                <option value="23:00">11:00 PM</option>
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
                                value={showtimeForm.price}
                                onChange={handleShowtimeInputChange}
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
                                value={showtimeForm.totalSeats}
                                onChange={handleShowtimeInputChange}
                                min="50"
                                max="500"
                                className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                            />
                        </div>
                    </div>

                    {/* Status */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Status
                        </label>
                        <select
                            name="status"
                            value={showtimeForm.status}
                            onChange={handleShowtimeInputChange}
                            className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                        >
                            <option value="Active">Active</option>
                            <option value="Cancelled">Cancelled</option>
                            <option value="Full">Full</option>
                            <option value="Inactive">Inactive</option>
                        </select>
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
                            {editingShowtime ? "Update Showtime" : "Create Showtime"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ShowtimeEditForm;
