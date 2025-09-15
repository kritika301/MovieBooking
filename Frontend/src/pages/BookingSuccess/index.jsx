import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getBookingById } from "../../apicalls/bookings";
import { toast } from "react-toastify";
import { ShowLoading, HideLoading } from "../../redux/loadersSlice";
import { useDispatch } from "react-redux";
import html2canvas from "html2canvas";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

function BookingSuccess() {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.users);
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const { bookingId, bookingReference, movie, showtime, seats, totalAmount } = location.state || {};

    useEffect(() => {
        // If we have booking data passed via state, use it directly
        if (movie && showtime && seats && totalAmount) {
            console.log("Booking data from state:", { movie, showtime, seats, totalAmount });
            setBooking({
                _id: bookingId,
                bookingReference: bookingReference,
                movie: movie,
                showtime: showtime,
                seats: seats.map(seat => ({
                    seatNumber: seat.number || seat.seatNumber,
                    seatType: seat.type === 'premium' ? 'Premium' : 'Regular',
                    price: seat.price || Math.round(showtime.price * (seat.type === 'premium' ? 1.5 : 1))
                })),
                totalAmount: totalAmount,
                showDate: showtime.showDate,
                showTime: showtime.showTime,
                theatre: showtime.theatre
            });
            setLoading(false);
            return;
        }

        // Otherwise, fetch from API
        if (!bookingId) {
            toast.error("Invalid booking reference");
            navigate("/");
            return;
        }
        fetchBookingDetails();
    }, [bookingId, movie, showtime, seats, totalAmount]);

    const fetchBookingDetails = async () => {
        try {
            dispatch(ShowLoading());
            const response = await getBookingById(bookingId);
            dispatch(HideLoading());
            
            if (response.success) {
                setBooking(response.data);
            } else {
                toast.error("Failed to fetch booking details");
                navigate("/");
            }
        } catch (error) {
            dispatch(HideLoading());
            toast.error("Failed to fetch booking details");
            navigate("/");
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadTicket = async () => {
        try {
            // Get theatre and screen info with fallbacks
            const theatreName = booking.theatre?.name || booking.showtime?.theatre?.name || 'Unknown Theatre';
            const theatreLocation = booking.theatre?.location || booking.showtime?.theatre?.location || '';
            const screenNumber = booking.showtime?.screen?.screenNumber || 'Unknown';
            const screenType = booking.showtime?.screen?.screenType || 'Standard';
            
            // Create ticket element
            const ticketElement = document.createElement('div');
            ticketElement.id = 'ticket-template';
            ticketElement.style.cssText = `
                width: 400px;
                background: linear-gradient(135deg, #dc2626, #b91c1c);
                color: white;
                padding: 20px;
                border-radius: 15px;
                font-family: 'Arial', sans-serif;
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                position: absolute;
                top: -9999px;
                left: -9999px;
            `;
            
            ticketElement.innerHTML = `
                <div style="text-align: center; margin-bottom: 20px;">
                    <h1 style="font-size: 28px; font-weight: bold; margin: 0; text-shadow: 2px 2px 4px rgba(0,0,0,0.3);">
                        🎬 CINEMA TICKET
                    </h1>
                    <div style="height: 3px; background: white; margin: 10px 0; border-radius: 2px;"></div>
                </div>
                
                <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 10px; margin-bottom: 15px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span style="font-weight: bold;">Booking ID:</span>
                        <span style="font-family: monospace; background: rgba(255,255,255,0.2); padding: 2px 8px; border-radius: 4px;">
                            ${(booking.bookingReference || booking._id).slice(-8).toUpperCase()}
                        </span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span style="font-weight: bold;">Movie:</span>
                        <span style="text-align: right; max-width: 200px;">${booking.movie?.title}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span style="font-weight: bold;">Theatre:</span>
                        <span style="text-align: right; max-width: 200px;">${theatreName}${theatreLocation ? ` - ${theatreLocation}` : ''}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span style="font-weight: bold;">Date:</span>
                        <span>${new Date(booking.showDate).toLocaleDateString()}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span style="font-weight: bold;">Time:</span>
                        <span>${booking.showTime}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span style="font-weight: bold;">Screen:</span>
                        <span>${screenNumber} (${screenType})</span>
                    </div>
                </div>
                
                <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 10px; margin-bottom: 15px;">
                    <h3 style="margin: 0 0 10px 0; font-size: 16px;">Selected Seats:</h3>
                    <div style="display: flex; flex-wrap: wrap; gap: 5px;">
                        ${booking.seats.map(seat => `
                            <span style="background: rgba(255,255,255,0.2); padding: 4px 8px; border-radius: 6px; font-size: 12px;">
                                ${seat.seatNumber} (${seat.seatType}) - ₹${seat.price}
                            </span>
                        `).join('')}
                    </div>
                </div>
                
                <div style="background: rgba(255,255,255,0.2); padding: 15px; border-radius: 10px; text-align: center;">
                    <div style="font-size: 20px; font-weight: bold; margin-bottom: 5px;">
                        Total Amount: ₹${booking.totalAmount}
                    </div>
                    <div style="font-size: 14px; opacity: 0.9;">
                        Payment Status: ${booking.paymentStatus || 'Completed'}
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 15px; font-size: 12px; opacity: 0.8;">
                    Thank you for your booking! 🎉
                </div>
            `;
            
            // Add to DOM temporarily
            document.body.appendChild(ticketElement);
            
            // Generate image
            const canvas = await html2canvas(ticketElement, {
                backgroundColor: null,
                scale: 2,
                useCORS: true,
                allowTaint: true
            });
            
            // Remove from DOM
            document.body.removeChild(ticketElement);
            
            // Download image
            const link = document.createElement('a');
            link.download = `ticket-${booking.bookingReference || booking._id}.png`;
            link.href = canvas.toDataURL('image/png');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            toast.success("Ticket downloaded as PNG successfully!");
        } catch (error) {
            console.error("Error downloading ticket:", error);
            toast.error("Failed to download ticket");
        }
    };

    const handleBookMore = () => {
        navigate("/");
    };

    const handleViewBookings = () => {
        navigate("/profile");
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-red-50 to-white">
                <Navbar />
                <div className="flex items-center justify-center min-h-screen">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading booking details...</p>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    if (!booking) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-red-50 to-white">
                <Navbar />
                <div className="flex items-center justify-center min-h-screen">
                    <div className="text-center">
                        <div className="text-red-600 text-6xl mb-4">❌</div>
                        <p className="text-gray-600 text-lg">Booking not found</p>
                        <button
                            onClick={() => navigate("/")}
                            className="mt-4 bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition"
                        >
                            Go Home
                        </button>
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
                <h1 className="text-xl font-bold">Booking Confirmed</h1>
                <button
                    onClick={() => navigate("/")}
                    className="text-white hover:text-red-200 transition"
                >
                    🏠 Home
                </button>
            </header>

            <div className="max-w-4xl mx-auto px-6 py-8">
                {/* Success Message */}
                <div className="text-center mb-8">
                    <div className="text-green-600 text-8xl mb-4">✅</div>
                    <h1 className="text-4xl font-bold text-green-600 mb-2">Booking Confirmed!</h1>
                    <p className="text-gray-600 text-lg">Your tickets have been booked successfully</p>
                    <div className="bg-green-100 border border-green-300 rounded-lg p-4 mt-4 inline-block">
                        <p className="text-green-800 font-medium">
                            Booking ID: <span className="font-mono">{booking._id.slice(-8).toUpperCase()}</span>
                        </p>
                    </div>
                </div>

                {/* Booking Details */}
                <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
                    <h2 className="text-2xl font-bold text-red-600 mb-6">Booking Details</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Movie Info */}
                        <div className="flex items-start gap-4">
                            <img
                                src={booking.movie?.poster || "https://via.placeholder.com/120x180?text=Poster"}
                                alt={booking.movie?.title}
                                className="w-24 h-36 object-cover rounded-lg"
                            />
                            <div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">{booking.movie?.title}</h3>
                                <p className="text-gray-600 mb-2">{booking.movie?.description}</p>
                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                    <span>🎬 {booking.movie?.genre}</span>
                                    <span>⏱️ {booking.movie?.duration} min</span>
                                </div>
                            </div>
                        </div>

                        {/* Show Details */}
                        <div className="space-y-4">
                            <div>
                                <h4 className="font-semibold text-gray-800 mb-2">Show Information</h4>
                                <div className="space-y-2 text-gray-600">
                                    <p><span className="font-medium">Theatre:</span> {booking.theatre?.name || booking.showtime?.theatre?.name || 'Unknown Theatre'}</p>
                                    <p><span className="font-medium">Location:</span> {booking.theatre?.address || booking.showtime?.theatre?.address || 'Unknown Address'}, {booking.theatre?.city || booking.showtime?.theatre?.city || 'Unknown City'}</p>
                                    <p><span className="font-medium">Date:</span> {new Date(booking.showDate).toLocaleDateString()}</p>
                                    <p><span className="font-medium">Time:</span> {booking.showTime}</p>
                                    <p><span className="font-medium">Screen:</span> {booking.showtime?.screen?.screenNumber || 'Unknown'} ({booking.showtime?.screen?.screenType || 'Standard'})</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Seat Details */}
                    <div className="mt-8 pt-6 border-t">
                        <h4 className="font-semibold text-gray-800 mb-4">Selected Seats</h4>
                        {booking.seats && booking.seats.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {booking.seats.map((seat, index) => (
                                    <div
                                        key={index}
                                        className="bg-red-100 text-red-800 px-3 py-2 rounded-lg font-medium"
                                    >
                                        {seat.seatNumber || seat.number} ({seat.seatType || seat.type})
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500">No seat information available</p>
                        )}
                    </div>

                    {/* Price Breakdown */}
                    <div className="mt-8 pt-6 border-t">
                        <h4 className="font-semibold text-gray-800 mb-4">Price Breakdown</h4>
                        <div className="space-y-2">
                            {booking.seats.map((seat, index) => (
                                <div key={index} className="flex justify-between">
                                    <span className="text-gray-600">
                                        Seat {seat.seatNumber} ({seat.seatType})
                                    </span>
                                    <span className="font-medium">
                                        ₹{Math.round(booking.showtime?.price * (seat.seatType === 'Premium' ? 1.5 : 1))}
                                    </span>
                                </div>
                            ))}
                            <div className="flex justify-between text-lg font-bold border-t pt-2">
                                <span>Total Amount</span>
                                <span className="text-red-600">₹{booking.totalAmount}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                        onClick={handleDownloadTicket}
                        className="bg-green-600 text-white px-8 py-4 rounded-lg hover:bg-green-700 transition font-medium flex items-center justify-center gap-2"
                    >
                        📥 Download Ticket
                    </button>
                    <button
                        onClick={handleViewBookings}
                        className="bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition font-medium flex items-center justify-center gap-2"
                    >
                        🎫 View My Bookings
                    </button>
                    <button
                        onClick={handleBookMore}
                        className="bg-red-600 text-white px-8 py-4 rounded-lg hover:bg-red-700 transition font-medium flex items-center justify-center gap-2"
                    >
                        🎬 Book More Movies
                    </button>
                </div>

                {/* Important Notes */}
                <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                    <h4 className="font-semibold text-yellow-800 mb-3">Important Notes</h4>
                    <ul className="text-yellow-700 space-y-2 text-sm">
                        <li>• Please arrive at the theatre 15 minutes before showtime</li>
                        <li>• Bring a valid ID for verification</li>
                        <li>• Tickets are non-refundable but can be cancelled up to 2 hours before showtime</li>
                        <li>• A confirmation email has been sent to your registered email address</li>
                    </ul>
                </div>
            </div>
            <Footer />
        </div>
    );
}

export default BookingSuccess;
