import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { createBooking } from "../../apicalls/bookings";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { ShowLoading, HideLoading } from "../../redux/loadersSlice";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

function Payment() {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.users);
    const { bookingData, showtime } = location.state || {};
    const [paymentMethod, setPaymentMethod] = useState('card');
    const [cardDetails, setCardDetails] = useState({
        cardNumber: '',
        expiryDate: '',
        cvv: '',
        cardName: ''
    });
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!bookingData || !showtime) {
            toast.error("Invalid booking data");
            navigate("/");
        }
    }, [bookingData, showtime, navigate]);

    const handleCardInputChange = (e) => {
        const { name, value } = e.target;
        let formattedValue = value;

        if (name === 'cardNumber') {
            formattedValue = value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
        } else if (name === 'expiryDate') {
            formattedValue = value.replace(/\D/g, '').replace(/(\d{2})(?=\d)/g, '$1/');
        } else if (name === 'cvv') {
            formattedValue = value.replace(/\D/g, '').slice(0, 3);
        }

        setCardDetails(prev => ({
            ...prev,
            [name]: formattedValue
        }));
    };

    const handlePayment = async () => {
        if (!cardDetails.cardNumber || !cardDetails.expiryDate || !cardDetails.cvv || !cardDetails.cardName) {
            toast.error("Please fill all card details");
            return;
        }

        setProcessing(true);
        
        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 2000));

        try {
            dispatch(ShowLoading());
            const response = await createBooking(bookingData);
            dispatch(HideLoading());

            if (response.success) {
                toast.success("Booking confirmed successfully!");
                navigate("/booking-success", { state: { bookingId: response.data._id } });
            } else {
                toast.error(response.message || "Payment failed");
            }
        } catch (error) {
            dispatch(HideLoading());
            toast.error("Payment failed. Please try again.");
        } finally {
            setProcessing(false);
        }
    };

    if (!bookingData || !showtime) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-red-50 to-white">
                <Navbar />
                <div className="flex items-center justify-center min-h-screen">
                    <div className="text-center">
                        <div className="text-red-600 text-6xl mb-4">❌</div>
                        <p className="text-gray-600 text-lg">Invalid booking data</p>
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
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-white hover:text-red-200 transition"
                >
                    <span className="text-xl">←</span>
                    <span>Back</span>
                </button>
                <h1 className="text-xl font-bold">Payment</h1>
                <div className="w-20"></div>
            </header>

            <div className="max-w-6xl mx-auto px-6 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Payment Form */}
                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <h2 className="text-2xl font-bold text-red-600 mb-6">Payment Details</h2>
                        
                        {/* Payment Method Selection */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-3">Payment Method</label>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => setPaymentMethod('card')}
                                    className={`p-4 border-2 rounded-lg text-center transition ${
                                        paymentMethod === 'card'
                                            ? 'border-red-600 bg-red-50 text-red-600'
                                            : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    <div className="text-2xl mb-2">💳</div>
                                    <div className="font-medium">Credit/Debit Card</div>
                                </button>
                                <button
                                    onClick={() => setPaymentMethod('upi')}
                                    className={`p-4 border-2 rounded-lg text-center transition ${
                                        paymentMethod === 'upi'
                                            ? 'border-red-600 bg-red-50 text-red-600'
                                            : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    <div className="text-2xl mb-2">📱</div>
                                    <div className="font-medium">UPI</div>
                                </button>
                            </div>
                        </div>

                        {/* Card Payment Form */}
                        {paymentMethod === 'card' && (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
                                    <input
                                        type="text"
                                        name="cardNumber"
                                        value={cardDetails.cardNumber}
                                        onChange={handleCardInputChange}
                                        placeholder="1234 5678 9012 3456"
                                        className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        maxLength="19"
                                    />
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                                        <input
                                            type="text"
                                            name="expiryDate"
                                            value={cardDetails.expiryDate}
                                            onChange={handleCardInputChange}
                                            placeholder="MM/YY"
                                            className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                            maxLength="5"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                                        <input
                                            type="text"
                                            name="cvv"
                                            value={cardDetails.cvv}
                                            onChange={handleCardInputChange}
                                            placeholder="123"
                                            className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                            maxLength="3"
                                        />
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Cardholder Name</label>
                                    <input
                                        type="text"
                                        name="cardName"
                                        value={cardDetails.cardName}
                                        onChange={handleCardInputChange}
                                        placeholder="John Doe"
                                        className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                    />
                                </div>
                            </div>
                        )}

                        {/* UPI Payment Form */}
                        {paymentMethod === 'upi' && (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">UPI ID</label>
                                    <input
                                        type="text"
                                        placeholder="yourname@paytm"
                                        className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                    />
                                </div>
                                <div className="text-sm text-gray-600">
                                    You will be redirected to your UPI app for payment
                                </div>
                            </div>
                        )}

                        {/* Security Notice */}
                        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                            <div className="flex items-center gap-2 text-green-800">
                                <span className="text-lg">🔒</span>
                                <span className="text-sm font-medium">Your payment is secure and encrypted</span>
                            </div>
                        </div>
                    </div>

                    {/* Booking Summary */}
                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <h2 className="text-2xl font-bold text-red-600 mb-6">Booking Summary</h2>
                        
                        {/* Movie Info */}
                        <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                            <img
                                src={showtime.movie?.poster || "https://via.placeholder.com/80x120?text=Poster"}
                                alt={showtime.movie?.title}
                                className="w-16 h-24 object-cover rounded"
                            />
                            <div>
                                <h3 className="font-bold text-lg text-gray-800">{showtime.movie?.title}</h3>
                                <p className="text-gray-600 text-sm">{showtime.theatre?.name}</p>
                                <p className="text-gray-500 text-sm">
                                    {new Date(showtime.showDate).toLocaleDateString()} • {showtime.showTime}
                                </p>
                            </div>
                        </div>

                        {/* Seat Details */}
                        <div className="space-y-3 mb-6">
                            <h4 className="font-semibold text-gray-800">Selected Seats</h4>
                            {bookingData.seats.map((seat, index) => (
                                <div key={index} className="flex justify-between items-center">
                                    <span className="text-gray-600">
                                        Seat {seat.seatNumber} ({seat.seatType})
                                    </span>
                                    <span className="font-medium">
                                        ₹{Math.round(showtime.price * (seat.seatType === 'premium' ? 1.5 : 1))}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Price Breakdown */}
                        <div className="border-t pt-4 space-y-2">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Subtotal</span>
                                <span className="font-medium">₹{bookingData.totalAmount}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Convenience Fee</span>
                                <span className="font-medium">₹{Math.round(bookingData.totalAmount * 0.05)}</span>
                            </div>
                            <div className="flex justify-between text-lg font-bold border-t pt-2">
                                <span>Total</span>
                                <span className="text-red-600">₹{Math.round(bookingData.totalAmount * 1.05)}</span>
                            </div>
                        </div>

                        {/* Payment Button */}
                        <button
                            onClick={handlePayment}
                            disabled={processing}
                            className={`w-full mt-6 py-4 rounded-lg font-bold text-lg transition-all ${
                                processing
                                    ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                                    : 'bg-red-600 text-white hover:bg-red-700 hover:scale-105'
                            }`}
                        >
                            {processing ? (
                                <div className="flex items-center justify-center gap-2">
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    Processing Payment...
                                </div>
                            ) : (
                                `Pay ₹${Math.round(bookingData.totalAmount * 1.05)}`
                            )}
                        </button>

                        {/* Terms */}
                        <p className="text-xs text-gray-500 mt-4 text-center">
                            By proceeding, you agree to our Terms of Service and Privacy Policy
                        </p>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
}

export default Payment;
