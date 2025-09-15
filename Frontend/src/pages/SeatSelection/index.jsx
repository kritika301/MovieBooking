import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { getBookingById } from "../../apicalls/bookings";
import { getAllShowtimes, getBookedSeats } from "../../apicalls/showtimes";
import { toast } from "react-toastify";
import { ShowLoading, HideLoading } from "../../redux/loadersSlice";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

function SeatSelection() {
    const { showtimeId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.users);
    const [showtime, setShowtime] = useState(null);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [seatLayout, setSeatLayout] = useState([]);
    const [bookedSeats, setBookedSeats] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            toast.error("Please login to book tickets");
            navigate("/login");
            return;
        }
        fetchShowtimeDetails();
    }, [showtimeId, user]);

    const fetchShowtimeDetails = async () => {
        try {
            dispatch(ShowLoading());
            setLoading(true);
            
            // Fetch showtime details and booked seats in parallel
            const [showtimeResponse, bookedSeatsResponse] = await Promise.all([
                getAllShowtimes(),
                getBookedSeats(showtimeId)
            ]);
            dispatch(HideLoading());
            
            if (showtimeResponse.success) {
                const foundShowtime = showtimeResponse.data.find(st => st._id === showtimeId);
                if (foundShowtime) {
                    setShowtime(foundShowtime);
                } else {
                    toast.error("Showtime not found");
                    navigate("/");
                }
            } else {
                toast.error("Failed to fetch showtime details");
                navigate("/");
            }

            if (bookedSeatsResponse.success) {
                setBookedSeats(bookedSeatsResponse.data.bookedSeats || []);
            } else {
                console.warn("Failed to fetch booked seats:", bookedSeatsResponse.message);
                setBookedSeats([]);
            }

            // Generate seat layout after both showtime and booked seats are fetched
            const foundShowtime = showtimeResponse.success ? 
                showtimeResponse.data.find(st => st._id === showtimeId) : null;
            if (foundShowtime) {
                generateSeatLayout(foundShowtime.totalSeats || 120);
            }
            
            setLoading(false);
        } catch (error) {
            dispatch(HideLoading());
            setLoading(false);
            toast.error("Failed to fetch showtime details");
            navigate("/");
        }
    };

    const generateSeatLayout = (totalSeats = 120) => {
        const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
        const seatsPerRow = Math.ceil(totalSeats / rows.length);
        const layout = [];

        rows.forEach((row, rowIndex) => {
            const rowSeats = [];
            for (let i = 1; i <= seatsPerRow; i++) {
                const seatNumber = `${row}${i}`;
                // Check if seat is actually booked from the bookedSeats array
                const isOccupied = bookedSeats.includes(seatNumber);
                const seatType = i <= 3 || i >= seatsPerRow - 2 ? 'premium' : 'regular';
                
                rowSeats.push({
                    id: seatNumber,
                    number: seatNumber,
                    type: seatType,
                    occupied: isOccupied,
                    selected: false
                });
            }
            layout.push({
                row: row,
                seats: rowSeats
            });
        });

        setSeatLayout(layout);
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
            const basePrice = showtime?.price || 250;
            const multiplier = seat.type === 'premium' ? 1.5 : 1;
            return total + (basePrice * multiplier);
        }, 0);
    };

    const handleProceedToPayment = () => {
        if (selectedSeats.length === 0) {
            toast.error("Please select at least one seat");
            return;
        }

        const bookingData = {
            showtimeId: showtimeId,
            seats: selectedSeats.map(seat => ({
                seatNumber: seat.number,
                seatType: seat.type
            })),
            totalAmount: calculateTotal()
        };

        navigate("/payment", { state: { bookingData, showtime } });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-red-50 to-white">
                <Navbar />
                <div className="flex items-center justify-center min-h-screen">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading seat selection...</p>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-white">
            <Navbar />
            {/* Header */}
            <header className="bg-red-600 text-white px-6 py-4 flex items-center justify-between shadow-lg">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-white hover:text-red-200 transition"
                >
                    <span className="text-xl">←</span>
                    <span>Back</span>
                </button>
                <h1 className="text-xl font-bold">Select Seats</h1>
                <div className="w-20"></div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Movie Info */}
                <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
                    <div className="flex items-center gap-6">
                        <img
                            src={showtime?.movie?.poster || "https://via.placeholder.com/100x150?text=Poster"}
                            alt={showtime?.movie?.title}
                            className="w-24 h-36 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold text-red-600 mb-2">{showtime?.movie?.title}</h2>
                            <div className="flex items-center gap-4 text-gray-600 mb-2">
                                <span>{showtime?.theatre?.name}</span>
                                <span>•</span>
                                <span>{showtime?.theatre?.city}</span>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                                <span>📅 {new Date(showtime?.showDate).toLocaleDateString()}</span>
                                <span>🕐 {showtime?.showTime}</span>
                                <span>🎬 Screen {showtime?.screen?.screenNumber} ({showtime?.screen?.screenType})</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Seat Layout */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl shadow-xl p-8">
                            <h3 className="text-xl font-bold text-red-600 mb-6 text-center">Select Your Seats</h3>
                            
                            {/* Screen */}
                            <div className="bg-gray-800 text-white text-center py-4 rounded-lg mb-8">
                                <div className="text-lg font-bold">SCREEN</div>
                            </div>

                            {/* Seat Layout */}
                            <div className="space-y-4">
                                {seatLayout.map((row) => (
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
                                                            : selectedSeats.find(s => s.id === seat.id)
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
                            <div className="mt-8 flex justify-center gap-6">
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
                    </div>

                    {/* Booking Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-xl p-6 sticky top-8">
                            <h3 className="text-xl font-bold text-red-600 mb-6">Booking Summary</h3>
                            
                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Movie</span>
                                    <span className="font-medium">{showtime?.movie?.title}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Theatre</span>
                                    <span className="font-medium">{showtime?.theatre?.name}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Date & Time</span>
                                    <span className="font-medium">
                                        {new Date(showtime?.showDate).toLocaleDateString()} {showtime?.showTime}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Screen</span>
                                    <span className="font-medium">
                                        {showtime?.screen?.screenNumber} ({showtime?.screen?.screenType})
                                    </span>
                                </div>
                            </div>

                            <div className="border-t pt-4 mb-6">
                                <div className="space-y-2">
                                    {selectedSeats.map((seat, index) => (
                                        <div key={index} className="flex justify-between">
                                            <span className="text-gray-600">
                                                Seat {seat.number} ({seat.type})
                                            </span>
                                            <span className="font-medium">
                                                ₹{Math.round((showtime?.price || 250) * (seat.type === 'premium' ? 1.5 : 1))}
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
                                onClick={handleProceedToPayment}
                                disabled={selectedSeats.length === 0}
                                className={`w-full py-4 rounded-lg font-bold text-lg transition-all ${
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
            <Footer />
        </div>
    );
}

export default SeatSelection;
