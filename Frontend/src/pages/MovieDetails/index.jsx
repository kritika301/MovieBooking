import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { getMovieById, searchMovies } from "../../apicalls/movies";
import { getShowtimesByMovie, getBookedSeats } from "../../apicalls/showtimes";
import { createShowtimesForMovie } from "../../apicalls/sampleData";
import { createBooking } from "../../apicalls/bookings";
import { toast } from "react-toastify";
import { ShowLoading, HideLoading } from "../../redux/loadersSlice";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

function MovieDetails() {
    const { movieId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.users);
    const [movie, setMovie] = useState(null);
    const [showtimes, setShowtimes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showBookingFlow, setShowBookingFlow] = useState(false);
    const [selectedShowtime, setSelectedShowtime] = useState(null);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [bookingStep, setBookingStep] = useState(1); // 1: Showtime, 2: Seats, 3: Payment
    const [bookedSeats, setBookedSeats] = useState([]);

    useEffect(() => {
        fetchMovieDetails();
    }, [movieId]);

    useEffect(() => {
        if (movie) {
            fetchShowtimes();
        }
    }, [movie]);

    const fetchMovieDetails = async () => {
        try {
            dispatch(ShowLoading());
            const response = await getMovieById(movieId);
            dispatch(HideLoading());
            
            if (response.success) {
                setMovie(response.data);
            } else {
                toast.error(response.message || "Failed to fetch movie details");
                navigate("/");
            }
        } catch (error) {
            dispatch(HideLoading());
            toast.error("Failed to fetch movie details");
            navigate("/");
        }
    };


    const fetchShowtimes = async () => {
        try {
            setLoading(true);
            console.log("Fetching showtimes for movie:", movieId);
            const response = await getShowtimesByMovie(movieId);
            setLoading(false);
            
            console.log("Showtimes response:", response);
            
            if (response.success) {
                setShowtimes(response.data || []);
                if (response.data && response.data.length === 0) {
                    console.log("No showtimes available for this movie");
                }
            } else {
                console.error("Failed to fetch showtimes:", response.message);
                toast.error(response.message || "Failed to fetch showtimes");
            }
        } catch (error) {
            setLoading(false);
            console.error("Failed to fetch showtimes:", error);
            toast.error("Failed to fetch showtimes");
        }
    };

    const handleBookNow = async (showtime) => {
        if (!user) {
            toast.error("Please login to book tickets");
            navigate("/login");
            return;
        }
        setSelectedShowtime(showtime);
        setShowBookingFlow(true);
        setBookingStep(2); // Go to seat selection
        
        // Fetch booked seats for this showtime
        await fetchBookedSeats(showtime._id);
    };

    const fetchBookedSeats = async (showtimeId) => {
        try {
            const response = await getBookedSeats(showtimeId);
            if (response.success) {
                setBookedSeats(response.data.bookedSeats);
            } else {
                console.error("Failed to fetch booked seats:", response.message);
                setBookedSeats([]);
            }
        } catch (error) {
            console.error("Error fetching booked seats:", error);
            setBookedSeats([]);
        }
    };

    const handleStartBooking = () => {
        if (!user) {
            toast.error("Please login to book tickets");
            navigate("/login");
            return;
        }
        setShowBookingFlow(true);
        setBookingStep(1);
    };

    const handleSeatSelection = (seats) => {
        setSelectedSeats(seats);
        setBookingStep(3); // Go to payment
    };

    const handlePaymentComplete = (bookingData) => {
        // Navigate to booking success page
        navigate("/booking-success", { state: { bookingId: bookingData._id } });
    };

    const handleCreateBooking = async () => {
        if (!selectedShowtime || selectedSeats.length === 0) {
            toast.error("Please select a showtime and seats");
            return;
        }

        try {
            dispatch(ShowLoading());
            
            // Prepare booking data
            const bookingData = {
                showtimeId: selectedShowtime._id,
                seats: selectedSeats.map(seat => ({
                    seatNumber: seat.number,
                    seatType: seat.type === 'premium' ? 'Premium' : 'Regular',
                    price: Math.round(selectedShowtime.price * (seat.type === 'premium' ? 1.5 : 1))
                })),
                totalAmount: calculateTotal()
            };

            console.log("Creating booking with data:", bookingData);
            
            const response = await createBooking(bookingData);
            console.log("Booking creation response:", response);
            dispatch(HideLoading());

            if (response.success) {
                toast.success("Booking created successfully!");
                console.log("Booking created successfully, navigating to success page");
                navigate("/booking-success", { 
                    state: { 
                        bookingId: response.data._id,
                        bookingReference: response.data.bookingReference,
                        movie: movie,
                        showtime: selectedShowtime,
                        seats: selectedSeats,
                        totalAmount: calculateTotal()
                    } 
                });
            } else {
                console.error("Booking creation failed:", response.message);
                toast.error(response.message || "Failed to create booking");
            }
        } catch (error) {
            dispatch(HideLoading());
            console.error("Error creating booking:", error);
            toast.error("Failed to create booking");
        }
    };

    const resetBookingFlow = () => {
        setShowBookingFlow(false);
        setSelectedShowtime(null);
        setSelectedSeats([]);
        setBookedSeats([]);
        setBookingStep(1);
    };

    const handleCreateShowtimes = async () => {
        try {
            dispatch(ShowLoading());
            const response = await createShowtimesForMovie(movieId);
            dispatch(HideLoading());
            
            if (response.success) {
                toast.success(`Created ${response.data.createdShowtimes} showtimes for ${movie.title}!`);
                fetchShowtimes(); // Refresh showtimes
            } else {
                toast.error(response.message || "Failed to create showtimes");
            }
        } catch (error) {
            dispatch(HideLoading());
            toast.error("Failed to create showtimes");
        }
    };

    const getAvailableDates = () => {
        const dates = [];
        const today = new Date();
        for (let i = 0; i < 7; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            dates.push(date.toISOString().split('T')[0]);
        }
        return dates;
    };

    // Generate seat layout
    const generateSeatLayout = (totalSeats = 120) => {
        const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
        const seatsPerRow = Math.ceil(totalSeats / rows.length);
        const layout = [];

        rows.forEach((row, rowIndex) => {
            const rowSeats = [];
            for (let i = 1; i <= seatsPerRow; i++) {
                const seatNumber = `${row}${i}`;
                const seatIndex = (rowIndex * seatsPerRow) + i - 1;
                
                // Check if this seat is actually booked
                const isOccupied = bookedSeats.includes(seatNumber);
                const seatType = i <= 3 || i >= seatsPerRow - 2 ? 'premium' : 'regular';
                
                rowSeats.push({
                    id: seatNumber,
                    number: seatNumber,
                    type: seatType,
                    occupied: isOccupied,
                    selected: selectedSeats.find(s => s.id === seatNumber) ? true : false
                });
            }
            layout.push({
                row: row,
                seats: rowSeats
            });
        });

        return layout;
    };

    const handleSeatClick = (seat) => {
        if (seat.occupied) return;

        const newSelectedSeats = [...selectedSeats];
        const seatIndex = newSelectedSeats.findIndex(s => s.id === seat.id);

        if (seatIndex > -1) {
            newSelectedSeats.splice(seatIndex, 1);
        } else {
            if (newSelectedSeats.length >= 6) {
                toast.error("Maximum 6 seats can be selected");
                return;
            }
            newSelectedSeats.push(seat);
        }

        setSelectedSeats(newSelectedSeats);
    };

    const calculateTotal = () => {
        return selectedSeats.reduce((total, seat) => {
            const basePrice = selectedShowtime?.price || 250;
            const multiplier = seat.type === 'premium' ? 1.5 : 1;
            return total + (basePrice * multiplier);
        }, 0);
    };

    if (!movie) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-red-50 to-white flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading movie details...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-white">
            <Navbar />
            {/* Header */}
            <header className="bg-red-600 text-white px-6 py-4 flex items-center justify-between shadow-lg">
                <button
                    onClick={() => navigate("/")}
                    className="flex items-center gap-2 text-white hover:text-red-200 transition"
                >
                    <span className="text-xl">←</span>
                    <span>Back to Movies</span>
                </button>
                <h1 className="text-xl font-bold">Movie Details</h1>
                <div className="w-20"></div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Movie Hero Section */}
                <div className="bg-white rounded-2xl shadow-2xl overflow-hidden mb-8">
                    <div className="md:flex">
                        <div className="md:w-1/3">
                            <img
                                src={movie.poster || "https://via.placeholder.com/400x600?text=No+Image"}
                                alt={movie.title}
                                className="w-full h-96 md:h-full object-cover"
                            />
                        </div>
                        <div className="md:w-2/3 p-8">
                            <div className="flex items-start justify-between mb-6">
                                <div>
                                    <h1 className="text-4xl font-bold text-red-600 mb-2">{movie.title}</h1>
                                    <div className="flex items-center gap-4 text-gray-600 mb-4">
                                        <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-medium">
                                            {movie.genre}
                                        </span>
                                        <span className="text-sm">{movie.duration} min</span>
                                        <span className="text-sm">{movie.language}</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold text-red-600 mb-2">
                                        {new Date(movie.releaseDate).toLocaleDateString()}
                                    </div>
                                    <div className="flex items-center gap-1 text-yellow-500">
                                        {[...Array(5)].map((_, i) => (
                                            <span key={i} className="text-xl">★</span>
                                        ))}
                                        <span className="ml-2 text-gray-600">(4.5)</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="mb-6">
                                <h3 className="text-xl font-semibold text-gray-800 mb-3">Synopsis</h3>
                                <p className="text-gray-600 leading-relaxed">{movie.description}</p>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                <div className="text-center p-4 bg-red-50 rounded-lg">
                                    <div className="text-2xl font-bold text-red-600">4.5</div>
                                    <div className="text-sm text-gray-600">Rating</div>
                                </div>
                                <div className="text-center p-4 bg-red-50 rounded-lg">
                                    <div className="text-2xl font-bold text-red-600">{movie.duration}</div>
                                    <div className="text-sm text-gray-600">Minutes</div>
                                </div>
                                <div className="text-center p-4 bg-red-50 rounded-lg">
                                    <div className="text-2xl font-bold text-red-600">PG-13</div>
                                    <div className="text-sm text-gray-600">Certificate</div>
                                </div>
                                <div className="text-center p-4 bg-red-50 rounded-lg">
                                    <div className="text-2xl font-bold text-red-600">2D/3D</div>
                                    <div className="text-sm text-gray-600">Format</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Integrated Booking Flow */}
                {!showBookingFlow ? (
                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <h2 className="text-2xl font-bold text-red-600 mb-6">Book Your Tickets</h2>
                        
                        {/* Quick Booking Button */}
                        <div className="text-center py-12">
                            <div className="text-red-600 text-6xl mb-4">🎬</div>
                            <h3 className="text-2xl font-bold text-gray-800 mb-4">Ready to Book?</h3>
                            <p className="text-gray-600 mb-8">Start your booking journey with our integrated booking flow</p>
                            <button
                                onClick={handleStartBooking}
                                className="bg-red-600 text-white px-8 py-4 rounded-lg hover:bg-red-700 transition font-medium text-lg"
                            >
                                🎫 Start Booking Process
                            </button>
                        </div>

                        {/* Showtimes Preview */}
                        {showtimes.length > 0 && (
                            <div className="mt-8">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Available Showtimes ({showtimes.length})</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {showtimes.slice(0, 6).map(showtime => (
                                        <div key={showtime._id} className="border border-red-200 rounded-lg p-4 hover:border-red-300 transition">
                                            <div className="text-center">
                                                <h4 className="font-semibold text-red-600">{showtime.theatre.name}</h4>
                                                <p className="text-sm text-gray-600">{showtime.theatre.city}</p>
                                                <p className="text-sm text-gray-500 mb-2">
                                                    {new Date(showtime.showDate).toLocaleDateString()} at {showtime.showTime}
                                                </p>
                                                <p className="text-lg font-bold text-red-600 mt-2">₹{showtime.price}</p>
                                                <p className="text-xs text-gray-500">{showtime.availableSeats} seats available</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {showtimes.length > 6 && (
                                    <p className="text-center text-gray-500 mt-4">
                                        And {showtimes.length - 6} more showtimes available...
                                    </p>
                                )}
                            </div>
                        )}

                        {/* No Showtimes Message */}
                        {showtimes.length === 0 && (
                            <div className="text-center py-12">
                                <div className="text-red-600 text-6xl mb-4">🎬</div>
                                <h3 className="text-2xl font-bold text-gray-800 mb-4">No Showtimes Available</h3>
                                <p className="text-gray-600 text-lg mb-6">
                                    We're sorry, but there are currently no showtimes available for this movie. 
                                    Please check back later or contact the theatre for more information.
                                </p>
                                {user?.isAdmin && (
                                    <div className="space-y-3">
                                        <button
                                            onClick={handleCreateShowtimes}
                                            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition mr-3"
                                        >
                                            🎬 Create Showtimes for This Movie
                                        </button>
                                        <button
                                            onClick={() => navigate("/admin")}
                                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                                        >
                                            🎬 Admin Panel
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    /* Integrated Booking Flow Steps */
                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        {/* Progress Steps */}
                        <div className="flex items-center justify-center mb-8">
                            <div className="flex items-center space-x-4">
                                <div className={`flex items-center justify-center w-10 h-10 rounded-full ${bookingStep >= 1 ? 'bg-red-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                                    1
                                </div>
                                <div className={`w-16 h-1 ${bookingStep >= 2 ? 'bg-red-600' : 'bg-gray-300'}`}></div>
                                <div className={`flex items-center justify-center w-10 h-10 rounded-full ${bookingStep >= 2 ? 'bg-red-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                                    2
                                </div>
                                <div className={`w-16 h-1 ${bookingStep >= 3 ? 'bg-red-600' : 'bg-gray-300'}`}></div>
                                <div className={`flex items-center justify-center w-10 h-10 rounded-full ${bookingStep >= 3 ? 'bg-red-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                                    3
                                </div>
                            </div>
                        </div>

                        {/* Step 1: Showtime Selection */}
                        {bookingStep === 1 && (
                            <div>
                                <h2 className="text-2xl font-bold text-red-600 mb-6">Step 1: Select Showtime</h2>
                                
                                {/* Showtimes List */}
                                {loading ? (
                                    <div className="text-center py-8">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto mb-4"></div>
                                        <p className="text-gray-600">Loading showtimes...</p>
                                    </div>
                                ) : showtimes.length === 0 ? (
                                    <div className="text-center py-12">
                                        <div className="text-red-600 text-6xl mb-4">🎬</div>
                                        <h3 className="text-2xl font-bold text-gray-800 mb-4">No Showtimes Available</h3>
                                        <p className="text-gray-600 text-lg mb-6">
                                            We're sorry, but there are currently no showtimes available for this movie. 
                                            Please check back later or contact the theatre for more information.
                                        </p>
                                        {user?.isAdmin && (
                                            <div className="space-y-3">
                                                <button
                                                    onClick={handleCreateShowtimes}
                                                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition mr-3"
                                                >
                                                    🎬 Create Showtimes for This Movie
                                                </button>
                                                <button
                                                    onClick={() => navigate("/admin")}
                                                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                                                >
                                                    🎬 Admin Panel
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="mb-6">
                                            <h3 className="text-lg font-semibold text-gray-800 mb-2">
                                                Available Showtimes ({showtimes.length})
                                            </h3>
                                            <p className="text-gray-600">
                                                Choose your preferred showtime and theatre to continue with booking
                                            </p>
                                        </div>
                                        {showtimes.map(showtime => (
                                            <div key={showtime._id} className="border-2 border-red-100 rounded-lg p-6 hover:border-red-300 transition cursor-pointer"
                                                 onClick={() => handleBookNow(showtime)}>
                                                <div className="flex items-center justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-4 mb-2">
                                                            <h3 className="text-xl font-bold text-red-600">{showtime.theatre.name}</h3>
                                                            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                                                                {showtime.screen.screenType}
                                                            </span>
                                                        </div>
                                                        <p className="text-gray-600 mb-2">{showtime.theatre.address}, {showtime.theatre.city}</p>
                                                        <div className="flex items-center gap-6 text-sm text-gray-500">
                                                            <span>📅 {new Date(showtime.showDate).toLocaleDateString()}</span>
                                                            <span>🕐 {showtime.showTime}</span>
                                                            <span>💺 {showtime.availableSeats} seats available</span>
                                                            <span>💰 ₹{showtime.price}</span>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="text-2xl font-bold text-red-600 mb-2">₹{showtime.price}</div>
                                                        <div className="bg-red-600 text-white px-6 py-3 rounded-lg font-medium">
                                                            Select This Showtime
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Step 2: Seat Selection */}
                        {bookingStep === 2 && selectedShowtime && (
                            <div>
                                <h2 className="text-2xl font-bold text-red-600 mb-6">Step 2: Select Seats</h2>
                                
                                {/* Showtime Info */}
                                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                                    <div className="flex items-center gap-6">
                                        <img
                                            src={movie.poster || "https://via.placeholder.com/80x120?text=Poster"}
                                            alt={movie.title}
                                            className="w-16 h-24 object-cover rounded"
                                        />
                                        <div>
                                            <h3 className="font-bold text-lg text-gray-800">{movie.title}</h3>
                                            <p className="text-gray-600">{selectedShowtime.theatre.name}</p>
                                            <p className="text-gray-500 text-sm">
                                                {new Date(selectedShowtime.showDate).toLocaleDateString()} • {selectedShowtime.showTime}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Seat Layout */}
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    <div className="lg:col-span-2">
                                        <div className="bg-gray-800 text-white text-center py-4 rounded-lg mb-6">
                                            <div className="text-lg font-bold">SCREEN</div>
                                        </div>

                                        <div className="space-y-2">
                                            {generateSeatLayout().map((row) => (
                                                <div key={row.row} className="flex items-center justify-center gap-2">
                                                    <div className="w-8 text-center font-bold text-gray-600">{row.row}</div>
                                                    <div className="flex gap-1">
                                                        {row.seats.map((seat) => (
                                                            <button
                                                                key={seat.id}
                                                                onClick={() => handleSeatClick(seat)}
                                                                disabled={seat.occupied}
                                                                className={`w-8 h-8 rounded text-xs font-medium transition-all ${
                                                                    seat.occupied
                                                                        ? 'bg-gray-400 cursor-not-allowed'
                                                                        : seat.selected
                                                                        ? 'bg-red-600 text-white'
                                                                        : seat.type === 'premium'
                                                                        ? 'bg-yellow-200 text-yellow-800 hover:bg-yellow-300'
                                                                        : 'bg-green-200 text-green-800 hover:bg-green-300'
                                                                }`}
                                                            >
                                                                {seat.number.slice(-1)}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Legend */}
                                        <div className="mt-6 flex justify-center gap-6">
                                            <div className="flex items-center gap-2">
                                                <div className="w-4 h-4 bg-green-200 rounded"></div>
                                                <span className="text-sm text-gray-600">Available</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="w-4 h-4 bg-yellow-200 rounded"></div>
                                                <span className="text-sm text-gray-600">Premium</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="w-4 h-4 bg-red-600 rounded"></div>
                                                <span className="text-sm text-gray-600">Selected</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="w-4 h-4 bg-gray-400 rounded"></div>
                                                <span className="text-sm text-gray-600">Occupied</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Booking Summary */}
                                    <div className="lg:col-span-1">
                                        <div className="bg-gray-50 rounded-lg p-6 sticky top-8">
                                            <h3 className="text-xl font-bold text-red-600 mb-4">Booking Summary</h3>
                                            
                                            <div className="space-y-3 mb-4">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Movie</span>
                                                    <span className="font-medium">{movie.title}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Theatre</span>
                                                    <span className="font-medium">{selectedShowtime.theatre.name}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Date & Time</span>
                                                    <span className="font-medium">
                                                        {new Date(selectedShowtime.showDate).toLocaleDateString()} {selectedShowtime.showTime}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="border-t pt-4 mb-4">
                                                <div className="space-y-2">
                                                    {selectedSeats.map((seat, index) => (
                                                        <div key={index} className="flex justify-between">
                                                            <span className="text-gray-600">
                                                                Seat {seat.number} ({seat.type})
                                                            </span>
                                                            <span className="font-medium">
                                                                ₹{Math.round(selectedShowtime.price * (seat.type === 'premium' ? 1.5 : 1))}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                                
                                                {selectedSeats.length > 0 && (
                                                    <div className="border-t pt-4 mt-4">
                                                        <div className="flex justify-between text-lg font-bold">
                                                            <span>Total</span>
                                                            <span className="text-red-600">₹{calculateTotal()}</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <button
                                                onClick={() => setBookingStep(3)}
                                                disabled={selectedSeats.length === 0}
                                                className={`w-full py-3 rounded-lg font-bold text-lg transition-all ${
                                                    selectedSeats.length === 0
                                                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                        : 'bg-red-600 text-white hover:bg-red-700 hover:scale-105'
                                                }`}
                                            >
                                                {selectedSeats.length === 0 ? 'Select Seats' : `Proceed to Payment (${selectedSeats.length} seats)`}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Payment */}
                        {bookingStep === 3 && selectedShowtime && selectedSeats.length > 0 && (
                            <div>
                                <h2 className="text-2xl font-bold text-red-600 mb-6">Step 3: Payment</h2>
                                
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    {/* Payment Form */}
                                    <div className="bg-gray-50 rounded-lg p-6">
                                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Payment Details</h3>
                                        
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
                                                <input
                                                    type="text"
                                                    placeholder="1234 5678 9012 3456"
                                                    className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                                />
                                            </div>
                                            
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                                                    <input
                                                        type="text"
                                                        placeholder="MM/YY"
                                                        className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                                                    <input
                                                        type="text"
                                                        placeholder="123"
                                                        className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                                    />
                                                </div>
                                            </div>
                                            
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">Cardholder Name</label>
                                                <input
                                                    type="text"
                                                    placeholder="John Doe"
                                                    className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Payment Summary */}
                                    <div className="bg-gray-50 rounded-lg p-6">
                                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Payment Summary</h3>
                                        
                                        <div className="space-y-3 mb-4">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Movie</span>
                                                <span className="font-medium">{movie.title}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Theatre</span>
                                                <span className="font-medium">{selectedShowtime.theatre.name}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Date & Time</span>
                                                <span className="font-medium">
                                                    {new Date(selectedShowtime.showDate).toLocaleDateString()} {selectedShowtime.showTime}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="border-t pt-4 space-y-2">
                                            {selectedSeats.map((seat, index) => (
                                                <div key={index} className="flex justify-between">
                                                    <span className="text-gray-600">
                                                        Seat {seat.number} ({seat.type})
                                                    </span>
                                                    <span className="font-medium">
                                                        ₹{Math.round(selectedShowtime.price * (seat.type === 'premium' ? 1.5 : 1))}
                                                    </span>
                                                </div>
                                            ))}
                                            <div className="flex justify-between text-lg font-bold border-t pt-2">
                                                <span>Total Amount</span>
                                                <span className="text-red-600">₹{calculateTotal()}</span>
                                            </div>
                                        </div>

                                        <button
                                            onClick={handleCreateBooking}
                                            className="w-full mt-6 py-4 rounded-lg font-bold text-lg bg-red-600 text-white hover:bg-red-700 hover:scale-105 transition-all"
                                        >
                                            💳 Pay ₹{calculateTotal()}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Navigation Buttons */}
                        <div className="flex justify-between mt-8">
                            <button
                                onClick={resetBookingFlow}
                                className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition"
                            >
                                Cancel Booking
                            </button>
                            
                            {bookingStep > 1 && (
                                <button
                                    onClick={() => setBookingStep(bookingStep - 1)}
                                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                                >
                                    ← Previous Step
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
            <Footer />
        </div>
    );
}

export default MovieDetails;
