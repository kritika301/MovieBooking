import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { SetUser } from "../../redux/usersSlice";
import { getUserBookings, cancelBooking } from "../../apicalls/bookings";
import { getCurrentUser } from "../../apicalls/users";
import { toast } from "react-toastify";
import { ShowLoading, HideLoading } from "../../redux/loadersSlice";
import Navbar from "../../components/Navbar";
import ProfileEditForm from "./ProfileEditForm";

function Profile() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.users);
    const [bookings, setBookings] = useState([]);
    const [showEditForm, setShowEditForm] = useState(false);
    const [detailedUser, setDetailedUser] = useState(null);

    useEffect(() => {
        fetchUserBookings();
        fetchDetailedUser();
    }, []);

    const fetchDetailedUser = async () => {
        try {
            const response = await getCurrentUser();
            if (response.success) {
                setDetailedUser(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch detailed user info:", error);
        }
    };

    const fetchUserBookings = async () => {
        try {
            dispatch(ShowLoading());
            const response = await getUserBookings();
            dispatch(HideLoading());
            
            if(response.success) {
                setBookings(response.data);
            } else {
                toast.error(response.message || "Failed to fetch bookings");
            }
        } catch(error) {
            dispatch(HideLoading());
            toast.error("Failed to fetch bookings");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        dispatch(SetUser(null));
        navigate("/login");
    };

    const handleEditProfile = () => {
        setShowEditForm(true);
    };

    const handleProfileUpdate = (updatedUser) => {
        setDetailedUser(updatedUser);
        dispatch(SetUser(updatedUser));
        setShowEditForm(false);
    };

    const handleCancelBooking = async (bookingId) => {
        if (!window.confirm("Are you sure you want to cancel this booking?")) {
            return;
        }

        try {
            dispatch(ShowLoading());
            const response = await cancelBooking(bookingId);
            dispatch(HideLoading());
            
            if (response.success) {
                toast.success("Booking cancelled successfully");
                fetchUserBookings();
            } else {
                toast.error(response.message || "Failed to cancel booking");
            }
        } catch (error) {
            dispatch(HideLoading());
            toast.error("Failed to cancel booking");
        }
    };

    const handleViewBooking = (booking) => {
        navigate("/booking-success", { 
            state: { 
                bookingId: booking._id,
                bookingReference: booking.bookingReference,
                movie: booking.movie,
                showtime: booking.showtime,
                seats: booking.seats,
                totalAmount: booking.totalAmount
            } 
        });
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatTime = (timeString) => {
        return timeString;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-white">
            {/* Navigation */}
            <Navbar />

            <div className="max-w-6xl mx-auto px-6 py-8">
                {/* User Info */}
                <div className="bg-white rounded-lg shadow-lg border border-red-100 p-6 mb-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-red-600">Profile Information</h2>
                        <button
                            onClick={handleEditProfile}
                            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition font-medium"
                        >
                            ✏️ Edit Profile
                        </button>
                    </div>
                    
                    {/* Profile Picture and Basic Info */}
                    <div className="flex items-start gap-6 mb-6">
                        <div className="flex-shrink-0">
                            {detailedUser?.profilePicture ? (
                                <img
                                    src={detailedUser.profilePicture}
                                    alt="Profile"
                                    className="w-24 h-24 rounded-full object-cover border-4 border-red-100"
                                />
                            ) : (
                                <div className="w-24 h-24 rounded-full bg-red-100 flex items-center justify-center border-4 border-red-200">
                                    <span className="text-3xl text-red-600 font-bold">
                                        {user?.name?.charAt(0)?.toUpperCase() || "U"}
                                    </span>
                                </div>
                            )}
                        </div>
                        <div className="flex-1">
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">{user?.name}</h3>
                            <p className="text-gray-600 mb-2">{user?.email}</p>
                            <div className="flex items-center gap-4">
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                    user?.isAdmin 
                                        ? "bg-red-100 text-red-800" 
                                        : "bg-blue-100 text-blue-800"
                                }`}>
                                    {user?.isAdmin ? "Admin" : "User"}
                                </span>
                                <span className="text-sm text-gray-500">
                                    Member since {user?.createdAt ? formatDate(user.createdAt) : "N/A"}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Detailed Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Personal Information */}
                        <div className="space-y-4">
                            <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">Personal Info</h4>
                            <div>
                                <label className="block text-sm font-medium text-gray-600">Phone</label>
                                <p className="text-gray-900">{detailedUser?.phone || "Not provided"}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-600">Date of Birth</label>
                                <p className="text-gray-900">
                                    {detailedUser?.dateOfBirth ? formatDate(detailedUser.dateOfBirth) : "Not provided"}
                                </p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-600">Gender</label>
                                <p className="text-gray-900">{detailedUser?.gender || "Not specified"}</p>
                            </div>
                        </div>

                        {/* Address Information */}
                        <div className="space-y-4">
                            <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">Address</h4>
                            {detailedUser?.address?.street ? (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-600">Street</label>
                                        <p className="text-gray-900">{detailedUser.address.street}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-600">City, State</label>
                                        <p className="text-gray-900">
                                            {detailedUser.address.city}, {detailedUser.address.state}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-600">ZIP Code</label>
                                        <p className="text-gray-900">{detailedUser.address.zipCode}</p>
                                    </div>
                                </>
                            ) : (
                                <p className="text-gray-500 italic">No address information provided</p>
                            )}
                        </div>

                        {/* Preferences */}
                        <div className="space-y-4">
                            <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">Preferences</h4>
                            <div>
                                <label className="block text-sm font-medium text-gray-600">Favorite Genres</label>
                                <p className="text-gray-900">
                                    {detailedUser?.preferences?.favoriteGenres?.length > 0 
                                        ? detailedUser.preferences.favoriteGenres.join(", ")
                                        : "None selected"
                                    }
                                </p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-600">Preferred Language</label>
                                <p className="text-gray-900">{detailedUser?.preferences?.preferredLanguage || "English"}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-600">Bio</label>
                                <p className="text-gray-900 text-sm">
                                    {detailedUser?.bio || "No bio provided"}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Notification Settings */}
                    {detailedUser?.preferences?.notificationSettings && (
                        <div className="mt-6 pt-6 border-t border-gray-200">
                            <h4 className="text-lg font-semibold text-gray-800 mb-4">Notification Settings</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="flex items-center">
                                    <span className={`w-3 h-3 rounded-full mr-3 ${
                                        detailedUser.preferences.notificationSettings.emailNotifications 
                                            ? "bg-green-500" 
                                            : "bg-gray-300"
                                    }`}></span>
                                    <span className="text-sm text-gray-700">Email Notifications</span>
                                </div>
                                <div className="flex items-center">
                                    <span className={`w-3 h-3 rounded-full mr-3 ${
                                        detailedUser.preferences.notificationSettings.smsNotifications 
                                            ? "bg-green-500" 
                                            : "bg-gray-300"
                                    }`}></span>
                                    <span className="text-sm text-gray-700">SMS Notifications</span>
                                </div>
                                <div className="flex items-center">
                                    <span className={`w-3 h-3 rounded-full mr-3 ${
                                        detailedUser.preferences.notificationSettings.promotionalEmails 
                                            ? "bg-green-500" 
                                            : "bg-gray-300"
                                    }`}></span>
                                    <span className="text-sm text-gray-700">Promotional Emails</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Bookings */}
                <div className="bg-white rounded-lg shadow-lg border border-red-100 p-6">
                    <h2 className="text-2xl font-bold text-red-600 mb-4">My Bookings</h2>
                    
                    {bookings.length === 0 ? (
                        <div className="text-center py-8">
                            <div className="text-red-600 text-6xl mb-4">🎫</div>
                            <p className="text-gray-500 text-lg">No bookings found</p>
                            <button
                                onClick={() => navigate("/")}
                                className="mt-4 bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
                            >
                                Browse Movies
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {bookings.map((booking) => (
                                <div key={booking._id} className="border border-red-100 rounded-lg p-4 hover:shadow-md transition">
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <h3 
                                                className="text-lg font-semibold text-red-600 cursor-pointer hover:text-red-800 hover:underline transition-colors"
                                                onClick={() => handleViewBooking(booking)}
                                            >
                                                {booking.movie?.title}
                                            </h3>
                                            <p className="text-gray-600">
                                                {booking.theatre?.name} - {booking.theatre?.location}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {formatDate(booking.showDate)} at {formatTime(booking.showTime)}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                Seats: {booking.seats.map(seat => seat.seatNumber).join(", ")}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-bold text-red-600">
                                                ₹{booking.totalAmount}
                                            </p>
                                            <span className={`px-2 py-1 rounded text-xs ${
                                                booking.status === 'Confirmed' 
                                                    ? 'bg-green-100 text-green-800'
                                                    : booking.status === 'Cancelled'
                                                    ? 'bg-red-100 text-red-800'
                                                    : 'bg-gray-100 text-gray-800'
                                            }`}>
                                                {booking.status}
                                            </span>
                                            {booking.status === 'Confirmed' && (
                                                <div className="mt-2">
                                                    <button
                                                        onClick={() => handleCancelBooking(booking._id)}
                                                        className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700 transition"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Profile Edit Form Modal */}
            {showEditForm && (
                <ProfileEditForm
                    onClose={() => setShowEditForm(false)}
                    onSuccess={handleProfileUpdate}
                    user={detailedUser || user}
                />
            )}
        </div>
    );
}

export default Profile;