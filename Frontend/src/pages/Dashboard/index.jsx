import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { SetUser } from "../../redux/usersSlice";
import { getUserBookings } from "../../apicalls/bookings";
import { getAllMovies } from "../../apicalls/movies";
import { getDashboardStats, getUserStats } from "../../apicalls/stats";
import { toast } from "react-toastify";
import { ShowLoading, HideLoading } from "../../redux/loadersSlice";
import Navbar from "../../components/Navbar";

function Dashboard() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.users);
    const [bookings, setBookings] = useState([]);
    const [recentMovies, setRecentMovies] = useState([]);
    const [userStats, setUserStats] = useState({
        totalBookings: 0,
        totalSpent: 0,
        favoriteGenre: 'Action',
        recentBookings: 0
    });
    const [adminStats, setAdminStats] = useState({
        totalMovies: 0,
        activeTheatres: 0,
        totalRevenue: 0,
        totalBookings: 0,
        recentBookings: 0
    });

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            dispatch(ShowLoading());
            
            // Fetch data based on user role
            const promises = [
                getUserBookings(),
                getAllMovies(),
                getUserStats()
            ];
            
            // Add admin stats if user is admin
            if (user?.isAdmin) {
                promises.push(getDashboardStats());
            }
            
            const responses = await Promise.all(promises);
            dispatch(HideLoading());

            const [bookingsResponse, moviesResponse, userStatsResponse, adminStatsResponse] = responses;

            if (bookingsResponse.success) {
                setBookings(bookingsResponse.data);
            }

            if (moviesResponse.success) {
                setRecentMovies(moviesResponse.data.slice(0, 6));
            }

            if (userStatsResponse.success) {
                setUserStats(userStatsResponse.data);
            }

            if (user?.isAdmin && adminStatsResponse?.success) {
                setAdminStats(adminStatsResponse.data);
            }
        } catch (error) {
            dispatch(HideLoading());
            console.error("Error fetching user data:", error);
            toast.error("Failed to fetch user data");
        }
    };


    const handleLogout = () => {
        localStorage.removeItem("token");
        dispatch(SetUser(null));
        navigate("/");
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getBookingStatusColor = (status) => {
        switch (status) {
            case 'Confirmed': return 'bg-green-100 text-green-800';
            case 'Cancelled': return 'bg-red-100 text-red-800';
            case 'Completed': return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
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

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-white">
            {/* Navigation */}
            <Navbar />

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Welcome Section */}
                <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-3xl font-bold text-red-600 mb-2">
                                {user?.isAdmin ? 'Admin Dashboard' : `Welcome back, ${user?.name}!`} 👋
                            </h2>
                            <p className="text-gray-600 text-lg">
                                {user?.isAdmin 
                                    ? 'Manage your movie booking platform' 
                                    : 'Ready for your next movie adventure?'
                                }
                            </p>
                        </div>
                        <div className="text-right">
                            <div className="text-sm text-gray-500">
                                {user?.isAdmin ? 'Admin since' : 'Member since'}
                            </div>
                            <div className="text-lg font-semibold text-gray-800">
                                {user?.createdAt ? formatDate(user.createdAt) : 'N/A'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {user?.isAdmin ? (
                        <>
                            <div className="bg-white rounded-2xl shadow-xl p-6 text-center">
                                <div className="text-4xl font-bold text-red-600 mb-2">{adminStats.totalMovies}</div>
                                <div className="text-gray-600">Total Movies</div>
                            </div>
                            <div className="bg-white rounded-2xl shadow-xl p-6 text-center">
                                <div className="text-4xl font-bold text-red-600 mb-2">{adminStats.activeTheatres}</div>
                                <div className="text-gray-600">Active Theatres</div>
                            </div>
                            <div className="bg-white rounded-2xl shadow-xl p-6 text-center">
                                <div className="text-4xl font-bold text-red-600 mb-2">₹{adminStats.totalRevenue?.toLocaleString() || 0}</div>
                                <div className="text-gray-600">Total Revenue</div>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="bg-white rounded-2xl shadow-xl p-6 text-center">
                                <div className="text-4xl font-bold text-red-600 mb-2">{userStats.totalBookings}</div>
                                <div className="text-gray-600">Total Bookings</div>
                            </div>
                            <div className="bg-white rounded-2xl shadow-xl p-6 text-center">
                                <div className="text-4xl font-bold text-red-600 mb-2">₹{userStats.totalSpent?.toLocaleString() || 0}</div>
                                <div className="text-gray-600">Total Spent</div>
                            </div>
                            <div className="bg-white rounded-2xl shadow-xl p-6 text-center">
                                <div className="text-4xl font-bold text-red-600 mb-2">{userStats.favoriteGenre}</div>
                                <div className="text-gray-600">Favorite Genre</div>
                            </div>
                        </>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Recent Bookings */}
                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold text-red-600">Recent Bookings</h3>
                            <button
                                onClick={() => navigate("/profile")}
                                className="text-red-600 hover:text-red-700 font-medium"
                            >
                                View All
                            </button>
                        </div>
                        
                        {bookings.length === 0 ? (
                            <div className="text-center py-8">
                                <div className="text-red-600 text-6xl mb-4">🎫</div>
                                <p className="text-gray-500 text-lg mb-4">No bookings yet</p>
                                <button
                                    onClick={() => navigate("/")}
                                    className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition"
                                >
                                    Book Your First Movie
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {bookings.slice(0, 3).map((booking) => (
                                    <div key={booking._id} className="border border-red-100 rounded-lg p-4 hover:shadow-md transition">
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <h4 
                                                    className="font-semibold text-red-600 cursor-pointer hover:text-red-800 hover:underline transition-colors"
                                                    onClick={() => handleViewBooking(booking)}
                                                >
                                                    {booking.movie?.title}
                                                </h4>
                                                <p className="text-sm text-gray-600">{booking.theatre?.name}</p>
                                                <p className="text-xs text-gray-500">
                                                    {formatDate(booking.showDate)} • {booking.showTime}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-lg font-bold text-red-600">₹{booking.totalAmount}</div>
                                                <span className={`px-2 py-1 rounded text-xs ${getBookingStatusColor(booking.status)}`}>
                                                    {booking.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Recommended Movies */}
                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold text-red-600">Recommended for You</h3>
                            <button
                                onClick={() => navigate("/")}
                                className="text-red-600 hover:text-red-700 font-medium"
                            >
                                Browse All
                            </button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            {recentMovies.map((movie) => (
                                <div
                                    key={movie._id}
                                    onClick={() => navigate(`/movie/${movie._id}`)}
                                    className="cursor-pointer group"
                                >
                                    <img
                                        src={movie.poster || "https://via.placeholder.com/150x200?text=No+Image"}
                                        alt={movie.title}
                                        className="w-full h-32 object-cover rounded-lg mb-2 group-hover:scale-105 transition"
                                    />
                                    <h4 className="font-semibold text-sm text-gray-800 group-hover:text-red-600 transition">
                                        {movie.title}
                                    </h4>
                                    <p className="text-xs text-gray-500">{movie.genre}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="mt-8 bg-white rounded-2xl shadow-xl p-8">
                    <h3 className="text-2xl font-bold text-red-600 mb-6">Quick Actions</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {user?.isAdmin ? (
                            <>
                                <button
                                    onClick={() => navigate("/admin")}
                                    className="p-6 bg-red-50 rounded-lg hover:bg-red-100 transition text-center group"
                                >
                                    <div className="text-3xl mb-2 group-hover:scale-110 transition">🎬</div>
                                    <div className="font-semibold text-red-600">Manage Movies</div>
                                </button>
                                <button
                                    onClick={() => navigate("/admin")}
                                    className="p-6 bg-blue-50 rounded-lg hover:bg-blue-100 transition text-center group"
                                >
                                    <div className="text-3xl mb-2 group-hover:scale-110 transition">🏢</div>
                                    <div className="font-semibold text-blue-600">Manage Theatres</div>
                                </button>
                                <button
                                    onClick={() => navigate("/admin")}
                                    className="p-6 bg-green-50 rounded-lg hover:bg-green-100 transition text-center group"
                                >
                                    <div className="text-3xl mb-2 group-hover:scale-110 transition">📊</div>
                                    <div className="font-semibold text-green-600">View Analytics</div>
                                </button>
                                <button
                                    onClick={() => navigate("/profile")}
                                    className="p-6 bg-purple-50 rounded-lg hover:bg-purple-100 transition text-center group"
                                >
                                    <div className="text-3xl mb-2 group-hover:scale-110 transition">⚙️</div>
                                    <div className="font-semibold text-purple-600">Settings</div>
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={() => navigate("/")}
                                    className="p-6 bg-red-50 rounded-lg hover:bg-red-100 transition text-center group"
                                >
                                    <div className="text-3xl mb-2 group-hover:scale-110 transition">🎬</div>
                                    <div className="font-semibold text-red-600">Browse Movies</div>
                                </button>
                                <button
                                    onClick={() => navigate("/profile")}
                                    className="p-6 bg-blue-50 rounded-lg hover:bg-blue-100 transition text-center group"
                                >
                                    <div className="text-3xl mb-2 group-hover:scale-110 transition">🎫</div>
                                    <div className="font-semibold text-blue-600">My Bookings</div>
                                </button>
                                <button
                                    onClick={() => navigate("/")}
                                    className="p-6 bg-green-50 rounded-lg hover:bg-green-100 transition text-center group"
                                >
                                    <div className="text-3xl mb-2 group-hover:scale-110 transition">🔍</div>
                                    <div className="font-semibold text-green-600">Search Movies</div>
                                </button>
                                <button
                                    onClick={() => navigate("/profile")}
                                    className="p-6 bg-purple-50 rounded-lg hover:bg-purple-100 transition text-center group"
                                >
                                    <div className="text-3xl mb-2 group-hover:scale-110 transition">⚙️</div>
                                    <div className="font-semibold text-purple-600">Settings</div>
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
