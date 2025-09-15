import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { SetUser } from "../../redux/usersSlice";
import { getAllMovies, deleteMovie, addMovie, updateMovie } from "../../apicalls/movies";
import { getAllTheatres, deleteTheatre, addTheatre, updateTheatre } from "../../apicalls/theatres";
import { getAllBookings } from "../../apicalls/bookings";
import { addShowtime, getAllShowtimes, deleteShowtime, updateShowtime } from "../../apicalls/showtimes";
import { createSampleData, clearSampleData } from "../../apicalls/sampleData";
import { toast } from "react-toastify";
import { ShowLoading, HideLoading } from "../../redux/loadersSlice";
import Navbar from "../../components/Navbar";
import ShowtimeForm from "./ShowtimeForm";
import ShowtimeEditForm from "./ShowtimeEditForm";

// Admin Dashboard
function AdminDashboard() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.users);
    
    // Which tab is currently selected
    const [currentTab, setCurrentTab] = useState("movies");

    // State for data
    const [movies, setMovies] = useState([]);
    const [theatres, setTheatres] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [showtimes, setShowtimes] = useState([]);
    const [activeTab, setActiveTab] = useState("movies");
    
    // Form states
    const [showMovieForm, setShowMovieForm] = useState(false);
    const [showTheatreForm, setShowTheatreForm] = useState(false);
    const [showShowtimeForm, setShowShowtimeForm] = useState(false);
    const [editingMovie, setEditingMovie] = useState(null);
    const [editingTheatre, setEditingTheatre] = useState(null);
    const [editingShowtime, setEditingShowtime] = useState(null);
    const [movieForm, setMovieForm] = useState({
        title: "",
        description: "",
        genre: "",
        duration: "",
        releaseDate: "",
        poster: "",
        language: "",
        year: "",
        director: "",
        rating: "",
        cast: ""
    });
    const [theatreForm, setTheatreForm] = useState({
        name: "",
        address: "",
        city: "",
        state: "",
        zip: "",
        phone: "",
        email: "",
        totalScreens: 1,
        status: "Active"
    });
    const [showtimeForm, setShowtimeForm] = useState({
        movieId: "",
        theatreId: "",
        screenNumber: 1,
        screenType: "2D",
        showDate: "",
        showTime: "",
        price: 250,
        totalSeats: 120,
        status: "Active"
    });

    // Fetch data on component mount
    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        await Promise.all([
            fetchMovies(),
            fetchTheatres(),
            fetchBookings(),
            fetchShowtimes()
        ]);
    };

    const fetchMovies = async () => {
        try {
            const response = await getAllMovies();
            if(response.success) {
                setMovies(response.data);
            }
        } catch(error) {
            toast.error("Failed to fetch movies");
        }
    };

    const fetchTheatres = async () => {
        try {
            const response = await getAllTheatres();
            if(response.success) {
                setTheatres(response.data);
            }
        } catch(error) {
            toast.error("Failed to fetch theatres");
        }
    };

    const fetchBookings = async () => {
        try {
            const response = await getAllBookings();
            if(response.success) {
                setBookings(response.data);
            }
        } catch(error) {
            toast.error("Failed to fetch bookings");
        }
    };

    const fetchShowtimes = async () => {
        try {
            const response = await getAllShowtimes();
            if(response.success) {
                setShowtimes(response.data);
            }
        } catch(error) {
            toast.error("Failed to fetch showtimes");
        }
    };

    // Handle logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        dispatch(SetUser(null));
        navigate("/login");
    };

    // Handle delete movie
    const handleDeleteMovie = async (movieId) => {
        if (window.confirm("Delete this movie?")) {
            try {
                dispatch(ShowLoading());
                const response = await deleteMovie(movieId);
                dispatch(HideLoading());
                
                if(response.success) {
                    toast.success("Movie deleted successfully");
                    fetchMovies(); // Refresh the list
                } else {
                    toast.error(response.message || "Failed to delete movie");
                }
            } catch(error) {
                dispatch(HideLoading());
                toast.error("Failed to delete movie");
            }
        }
    };

    // Handle delete theatre
    const handleDeleteTheatre = async (theatreId) => {
        if (window.confirm("Delete this theatre?")) {
            try {
                dispatch(ShowLoading());
                const response = await deleteTheatre(theatreId);
                dispatch(HideLoading());
                
                if(response.success) {
                    toast.success("Theatre deleted successfully");
                    fetchTheatres(); // Refresh the list
                } else {
                    toast.error(response.message || "Failed to delete theatre");
                }
            } catch(error) {
                dispatch(HideLoading());
                toast.error("Failed to delete theatre");
            }
        }
    };

    // Handle delete showtime
    const handleDeleteShowtime = async (showtimeId) => {
        if (window.confirm("Delete this showtime?")) {
            try {
                dispatch(ShowLoading());
                const response = await deleteShowtime(showtimeId);
                dispatch(HideLoading());
                
                if(response.success) {
                    toast.success("Showtime deleted successfully");
                    fetchShowtimes(); // Refresh the list
                } else {
                    toast.error(response.message || "Failed to delete showtime");
                }
            } catch(error) {
                dispatch(HideLoading());
                toast.error("Failed to delete showtime");
            }
        }
    };

    // Create comprehensive sample data
    const createSampleDataHandler = async () => {
        try {
            dispatch(ShowLoading());
            const response = await createSampleData();
            dispatch(HideLoading());
            
            if (response.success) {
                toast.success(`Sample data created successfully! Created ${response.data.showtimes} showtimes for ${response.data.movies} movies and ${response.data.theatres} theatres.`);
                // Refresh all data
                fetchData();
            } else {
                toast.error(response.message || "Failed to create sample data");
            }
        } catch (error) {
            dispatch(HideLoading());
            toast.error("Failed to create sample data");
            console.error("Error creating sample data:", error);
        }
    };

    // Clear all sample data
    const clearSampleDataHandler = async () => {
        if (!window.confirm("Are you sure you want to clear ALL data? This action cannot be undone.")) {
            return;
        }

        try {
            dispatch(ShowLoading());
            const response = await clearSampleData();
            dispatch(HideLoading());
            
            if (response.success) {
                toast.success("All sample data cleared successfully");
                // Refresh all data
                fetchData();
            } else {
                toast.error(response.message || "Failed to clear sample data");
            }
        } catch (error) {
            dispatch(HideLoading());
            toast.error("Failed to clear sample data");
            console.error("Error clearing sample data:", error);
        }
    };

    // Handle movie form submission
    const handleMovieSubmit = async (e) => {
        e.preventDefault();
        try {
            dispatch(ShowLoading());
            
            // Format data for API - convert strings to arrays where needed
            const formattedData = {
                ...movieForm,
                genre: movieForm.genre ? [movieForm.genre] : [],
                language: movieForm.language ? [movieForm.language] : [],
                cast: movieForm.cast ? movieForm.cast.split(',').map(name => name.trim()) : [],
                year: parseInt(movieForm.year),
                duration: parseInt(movieForm.duration)
            };
            
            const response = await addMovie(formattedData);
            dispatch(HideLoading());
            
            if(response.success) {
                toast.success("Movie added successfully");
                setShowMovieForm(false);
                setMovieForm({
                    title: "",
                    description: "",
                    genre: "",
                    duration: "",
                    releaseDate: "",
                    poster: "",
                    language: "",
                    year: "",
                    director: "",
                    rating: "",
                    cast: ""
                });
                fetchMovies();
            } else {
                toast.error(response.message || "Failed to add movie");
            }
        } catch(error) {
            dispatch(HideLoading());
            toast.error("Failed to add movie");
        }
    };

    // Handle theatre form submission
    const handleTheatreSubmit = async (e) => {
        e.preventDefault();
        try {
            dispatch(ShowLoading());
            const response = await addTheatre(theatreForm);
            dispatch(HideLoading());
            
            if(response.success) {
                toast.success("Theatre added successfully");
                setShowTheatreForm(false);
                setTheatreForm({
                    name: "",
                    address: "",
                    city: "",
                    state: "",
                    zip: "",
                    phone: "",
                    email: "",
                    status: "Active"
                });
                fetchTheatres();
            } else {
                toast.error(response.message || "Failed to add theatre");
            }
        } catch(error) {
            dispatch(HideLoading());
            toast.error("Failed to add theatre");
        }
    };

    // Handle form input changes
    const handleMovieInputChange = (e) => {
        setMovieForm({
            ...movieForm,
            [e.target.name]: e.target.value
        });
    };

    const handleTheatreInputChange = (e) => {
        setTheatreForm({
            ...theatreForm,
            [e.target.name]: e.target.value
        });
    };

    const handleShowtimeInputChange = (e) => {
        setShowtimeForm({
            ...showtimeForm,
            [e.target.name]: e.target.value
        });
    };

    // Edit functions
    const handleEditMovie = (movie) => {
        setEditingMovie(movie);
        setMovieForm({
            title: movie.title,
            description: movie.description,
            genre: Array.isArray(movie.genre) ? movie.genre[0] : movie.genre,
            duration: movie.duration,
            releaseDate: movie.releaseDate ? new Date(movie.releaseDate).toISOString().split('T')[0] : "",
            poster: movie.poster,
            language: Array.isArray(movie.language) ? movie.language[0] : movie.language,
            year: movie.year,
            director: movie.director,
            rating: movie.rating,
            cast: Array.isArray(movie.cast) ? movie.cast.join(', ') : movie.cast
        });
        setShowMovieForm(true);
    };

    const handleEditTheatre = (theatre) => {
        setEditingTheatre(theatre);
        setTheatreForm({
            name: theatre.name,
            address: theatre.address,
            city: theatre.city,
            state: theatre.state,
            zip: theatre.zip,
            phone: theatre.phone || "",
            email: theatre.email || "",
            totalScreens: theatre.totalScreens || 1,
            status: theatre.status
        });
        setShowTheatreForm(true);
    };

    const handleEditShowtime = (showtime) => {
        setEditingShowtime(showtime);
        setShowtimeForm({
            movieId: showtime.movie?._id || "",
            theatreId: showtime.theatre?._id || "",
            screenNumber: showtime.screen?.screenNumber || 1,
            screenType: showtime.screen?.screenType || "2D",
            showDate: showtime.showDate ? new Date(showtime.showDate).toISOString().split('T')[0] : "",
            showTime: showtime.showTime,
            price: showtime.price,
            totalSeats: showtime.totalSeats,
            status: showtime.status
        });
        setShowShowtimeForm(true);
    };

    // Update functions
    const handleUpdateMovie = async (e) => {
        e.preventDefault();
        try {
            dispatch(ShowLoading());
            
            // Format data for API - convert strings to arrays where needed
            const formattedData = {
                ...movieForm,
                genre: movieForm.genre ? [movieForm.genre] : [],
                language: movieForm.language ? [movieForm.language] : [],
                cast: movieForm.cast ? movieForm.cast.split(',').map(name => name.trim()) : [],
                year: parseInt(movieForm.year),
                duration: parseInt(movieForm.duration)
            };
            
            const response = await updateMovie(editingMovie._id, formattedData);
            dispatch(HideLoading());
            
            if(response.success) {
                toast.success("Movie updated successfully");
                setShowMovieForm(false);
                setEditingMovie(null);
                setMovieForm({
                    title: "",
                    description: "",
                    genre: "",
                    duration: "",
                    releaseDate: "",
                    poster: "",
                    language: "",
                    year: "",
                    director: "",
                    rating: "",
                    cast: ""
                });
                fetchMovies();
            } else {
                toast.error(response.message || "Failed to update movie");
            }
        } catch(error) {
            dispatch(HideLoading());
            toast.error("Failed to update movie");
        }
    };

    const handleUpdateTheatre = async (e) => {
        e.preventDefault();
        try {
            dispatch(ShowLoading());
            const response = await updateTheatre(editingTheatre._id, theatreForm);
            dispatch(HideLoading());
            
            if(response.success) {
                toast.success("Theatre updated successfully");
                setShowTheatreForm(false);
                setEditingTheatre(null);
                setTheatreForm({
                    name: "",
                    address: "",
                    city: "",
                    state: "",
                    zip: "",
                    phone: "",
                    email: "",
                    totalScreens: 1,
                    status: "Active"
                });
                fetchTheatres();
            } else {
                toast.error(response.message || "Failed to update theatre");
            }
        } catch(error) {
            dispatch(HideLoading());
            toast.error("Failed to update theatre");
        }
    };

    const handleUpdateShowtime = async (e) => {
        e.preventDefault();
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

            const response = await updateShowtime(editingShowtime._id, showtimeData);
            dispatch(HideLoading());
            
            if(response.success) {
                toast.success("Showtime updated successfully");
                setShowShowtimeForm(false);
                setEditingShowtime(null);
                setShowtimeForm({
                    movieId: "",
                    theatreId: "",
                    screenNumber: 1,
                    screenType: "2D",
                    showDate: "",
                    showTime: "",
                    price: 250,
                    totalSeats: 120,
                    status: "Active"
                });
                fetchShowtimes();
            } else {
                toast.error(response.message || "Failed to update showtime");
            }
        } catch(error) {
            dispatch(HideLoading());
            toast.error("Failed to update showtime");
        }
    };

    const handleShowtimeSubmit = async (e) => {
        e.preventDefault();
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
                totalSeats: parseInt(showtimeForm.totalSeats)
            };

            const response = await addShowtime(showtimeData);
            dispatch(HideLoading());
            
            if(response.success) {
                toast.success("Showtime created successfully");
                setShowShowtimeForm(false);
                setShowtimeForm({
                    movieId: "",
                    theatreId: "",
                    screenNumber: 1,
                    screenType: "2D",
                    showDate: "",
                    showTime: "",
                    price: 250,
                    totalSeats: 120,
                    status: "Active"
                });
                fetchShowtimes();
            } else {
                toast.error(response.message || "Failed to create showtime");
            }
        } catch(error) {
            dispatch(HideLoading());
            toast.error("Failed to create showtime");
        }
    };


    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-white">
            {/* Navigation */}
            <Navbar />

            <div className="max-w-7xl mx-auto p-6 flex gap-6">
                {/* Left Sidebar */}
                <div className="w-64 bg-white rounded-lg shadow-lg border border-red-100 h-fit">
                    <nav className="p-4">
                        <button 
                            onClick={() => setActiveTab("movies")}
                            className={`w-full text-left p-4 rounded-lg mb-3 flex items-center gap-3 ${
                                activeTab === "movies" 
                                    ? "bg-red-600 text-white shadow-lg" 
                                    : "hover:bg-red-50 text-gray-700 hover:text-red-600"
                            }`}
                        >
                            <span className="text-xl">🎬</span>
                            <span className="font-medium">Movies ({movies.length})</span>
                        </button>
                        <button 
                            onClick={() => setActiveTab("theatres")}
                            className={`w-full text-left p-4 rounded-lg mb-3 flex items-center gap-3 ${
                                activeTab === "theatres" 
                                    ? "bg-red-600 text-white shadow-lg" 
                                    : "hover:bg-red-50 text-gray-700 hover:text-red-600"
                            }`}
                        >
                            <span className="text-xl">🏢</span>
                            <span className="font-medium">Theatres ({theatres.length})</span>
                        </button>
                        <button 
                            onClick={() => setActiveTab("showtimes")}
                            className={`w-full text-left p-4 rounded-lg mb-3 flex items-center gap-3 ${
                                activeTab === "showtimes" 
                                    ? "bg-red-600 text-white shadow-lg" 
                                    : "hover:bg-red-50 text-gray-700 hover:text-red-600"
                            }`}
                        >
                            <span className="text-xl">⏰</span>
                            <span className="font-medium">Showtimes ({showtimes.length})</span>
                        </button>
                        <button 
                            onClick={() => setActiveTab("bookings")}
                            className={`w-full text-left p-4 rounded-lg mb-3 flex items-center gap-3 ${
                                activeTab === "bookings" 
                                    ? "bg-red-600 text-white shadow-lg" 
                                    : "hover:bg-red-50 text-gray-700 hover:text-red-600"
                            }`}
                        >
                            <span className="text-xl">🎫</span>
                            <span className="font-medium">Bookings ({bookings.length})</span>
                        </button>
                    </nav>
                </div>

                {/* Main Content Area */}
                <div className="flex-1">
                    {/* Movies Tab */}
                    {activeTab === "movies" && (
                        <div className="bg-white rounded-lg shadow-lg border border-red-100">
                            <div className="p-6 flex justify-between items-center border-b border-red-100">
                                <h2 className="text-2xl font-bold text-red-600">Movies Management</h2>
                                <div className="flex gap-3">
                                    <button 
                                        onClick={createSampleDataHandler}
                                        className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-medium"
                                    >
                                        🎬 Create Sample Data
                                    </button>
                                    <button 
                                        onClick={clearSampleDataHandler}
                                        className="bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition font-medium"
                                    >
                                        🗑️ Clear All Data
                                    </button>
                                <button 
                                        onClick={() => navigate("/admin/movies/add")}
                                        className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition font-medium"
                                >
                                        ➕ Add Movie
                                </button>
                                </div>
                            </div>

                            {/* Movies Grid */}
                            <div className="p-6">
                                {movies.length === 0 ? (
                                    <div className="text-center py-12">
                                        <div className="text-red-600 text-6xl mb-4">🎬</div>
                                        <p className="text-gray-500 text-lg mb-4">No movies found</p>
                                        <button 
                                            onClick={() => navigate("/admin/movies/add")}
                                            className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition"
                                        >
                                            Add Your First Movie
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {movies.map((movie) => (
                                            <div key={movie._id} className="border border-red-100 rounded-lg p-4 hover:shadow-lg transition">
                                                <img 
                                                    src={movie.poster || "https://via.placeholder.com/300x400?text=No+Image"} 
                                                    alt={movie.title}
                                                    className="w-full h-48 object-cover rounded-lg mb-4"
                                                />
                                                <h3 className="text-lg font-bold text-red-600 mb-2">{movie.title}</h3>
                                                <p className="text-sm text-gray-600 mb-2 line-clamp-2">{movie.description}</p>
                                                <div className="flex justify-between items-center text-sm text-gray-500 mb-3">
                                                    <span>{movie.genre}</span>
                                                    <span>{movie.duration} min</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-red-600 font-semibold">
                                                        {new Date(movie.releaseDate).toLocaleDateString()}
                                                    </span>
                                                    <div className="flex gap-2">
                                                        <button 
                                                            onClick={() => handleEditMovie(movie)} 
                                                            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDeleteMovie(movie._id)} 
                                                            className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Theatres Tab */}
                    {activeTab === "theatres" && (
                        <div className="bg-white rounded-lg shadow-lg border border-red-100">
                            <div className="p-6 flex justify-between items-center border-b border-red-100">
                                <h2 className="text-2xl font-bold text-red-600">Theatres Management</h2>
                                <button 
                                    onClick={() => setShowTheatreForm(true)}
                                    className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition font-medium"
                                >
                                    ➕ Add Theatre
                                </button>
                            </div>
                            <div className="p-6">
                                {theatres.length === 0 ? (
                                    <div className="text-center py-12">
                                        <div className="text-red-600 text-6xl mb-4">🏢</div>
                                        <p className="text-gray-500 text-lg mb-4">No theatres found</p>
                                <button 
                                    onClick={() => navigate("/admin/theatres")}
                                            className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition"
                                        >
                                            Add Your First Theatre
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {theatres.map((theatre) => (
                                            <div key={theatre._id} className="border border-red-100 rounded-lg p-4 hover:shadow-lg transition">
                                                <h3 className="text-lg font-bold text-red-600 mb-2">{theatre.name}</h3>
                                                <p className="text-sm text-gray-600 mb-2">{theatre.address}</p>
                                                <p className="text-sm text-gray-500 mb-3">{theatre.city}, {theatre.state}</p>
                                                <div className="flex justify-between items-center text-sm text-gray-500 mb-2">
                                                    <span>📞 {theatre.phone || 'No phone'}</span>
                                                    <span className={`px-2 py-1 rounded text-xs ${
                                                        theatre.status === 'Active' 
                                                            ? 'bg-green-100 text-green-800'
                                                            : theatre.status === 'Inactive'
                                                            ? 'bg-red-100 text-red-800'
                                                            : 'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                        {theatre.status}
                                                    </span>
                                                </div>
                                                <div className="text-sm text-gray-500 mb-3">
                                                    <span>🎬 {theatre.totalScreens || 1} Screen{(theatre.totalScreens || 1) > 1 ? 's' : ''}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-red-600 font-semibold text-sm">
                                                        {theatre.email || 'No email'}
                                                    </span>
                                                    <div className="flex gap-2">
                                                        <button 
                                                            onClick={() => handleEditTheatre(theatre)} 
                                                            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDeleteTheatre(theatre._id)} 
                                                            className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Bookings Tab */}
                    {activeTab === "bookings" && (
                        <div className="bg-white rounded-lg shadow-lg border border-red-100">
                            <div className="p-6 border-b border-red-100">
                                <h2 className="text-2xl font-bold text-red-600">Bookings Management</h2>
                            </div>
                            <div className="p-6">
                                {bookings.length === 0 ? (
                                    <div className="text-center py-12">
                                        <div className="text-red-600 text-6xl mb-4">🎫</div>
                                        <p className="text-gray-500 text-lg">No bookings found</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {bookings.map((booking) => (
                                            <div key={booking._id} className="border border-red-100 rounded-lg p-4 hover:shadow-md transition">
                                                <div className="flex justify-between items-start">
                                                    <div className="flex-1">
                                                        <h3 className="text-lg font-semibold text-red-600">
                                                            {booking.movie?.title}
                                                        </h3>
                                                        <p className="text-gray-600">
                                                            {booking.theatre?.name} - {booking.theatre?.location}
                                                        </p>
                                                        <p className="text-sm text-gray-500">
                                                            {new Date(booking.showDate).toLocaleDateString()} at {booking.showTime}
                                                        </p>
                                                        <p className="text-sm text-gray-500">
                                                            Seats: {booking.seats?.map(seat => seat.seatNumber).join(", ")}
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
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Showtimes Tab */}
                    {activeTab === "showtimes" && (
                        <div className="bg-white rounded-lg shadow-lg border border-red-100">
                            <div className="p-6 flex justify-between items-center border-b border-red-100">
                                <h2 className="text-2xl font-bold text-red-600">Showtimes Management</h2>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowShowtimeForm(true)}
                                        className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition font-medium"
                                    >
                                        ➕ Add Showtime
                                    </button>
                                    <button
                                        onClick={createSampleDataHandler}
                                        className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-medium"
                                    >
                                        🎬 Create Sample Data
                                    </button>
                                </div>
                            </div>
                            <div className="p-6">
                                {showtimes.length === 0 ? (
                                    <div className="text-center py-12">
                                        <div className="text-red-600 text-6xl mb-4">⏰</div>
                                        <h3 className="text-2xl font-bold text-gray-800 mb-4">No Showtimes Found</h3>
                                        <p className="text-gray-600 mb-8">
                                            Create and manage showtimes for your movies across different theatres
                                        </p>
                                        <div className="space-y-4">
                                            <button
                                                onClick={() => setShowShowtimeForm(true)}
                                                className="bg-red-600 text-white px-8 py-4 rounded-lg hover:bg-red-700 transition font-medium text-lg mr-4"
                                            >
                                                ➕ Create New Showtime
                                            </button>
                                            <button
                                                onClick={createSampleDataHandler}
                                                className="bg-green-600 text-white px-8 py-4 rounded-lg hover:bg-green-700 transition font-medium text-lg"
                                            >
                                                🎬 Create Sample Showtimes
                                            </button>
                                        </div>
                                        <div className="mt-8 p-6 bg-blue-50 rounded-lg">
                                            <h4 className="text-lg font-semibold text-blue-800 mb-3">Quick Setup Guide:</h4>
                                            <div className="text-left space-y-2 text-blue-700">
                                                <p>1. <strong>Add Movies:</strong> First ensure you have movies in your database</p>
                                                <p>2. <strong>Add Theatres:</strong> Create theatres where movies will be shown</p>
                                                <p>3. <strong>Create Showtimes:</strong> Link movies to theatres with specific dates and times</p>
                                                <p>4. <strong>Set Pricing:</strong> Configure ticket prices for different screen types</p>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {showtimes.map((showtime) => (
                                            <div key={showtime._id} className="border border-red-100 rounded-lg p-4 hover:shadow-md transition">
                                                <div className="flex justify-between items-start">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-4 mb-3">
                                                            <img 
                                                                src={showtime.movie?.poster || "https://via.placeholder.com/60x80?text=No+Image"} 
                                                                alt={showtime.movie?.title}
                                                                className="w-15 h-20 object-cover rounded-lg"
                                                            />
                                                            <div>
                                                                <h3 className="text-lg font-semibold text-red-600">
                                                                    {showtime.movie?.title}
                                                                </h3>
                                                                <p className="text-gray-600">
                                                                    {showtime.theatre?.name} - {showtime.theatre?.city}
                                                                </p>
                                                                <p className="text-sm text-gray-500">
                                                                    Screen {showtime.screen?.screenNumber} ({showtime.screen?.screenType})
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-6 text-sm text-gray-600">
                                                            <span>📅 {new Date(showtime.showDate).toLocaleDateString()}</span>
                                                            <span>🕐 {showtime.showTime}</span>
                                                            <span>💰 ₹{showtime.price}</span>
                                                            <span>🪑 {showtime.availableSeats}/{showtime.totalSeats} seats</span>
                                                            <span className={`px-2 py-1 rounded text-xs ${
                                                                showtime.status === 'Active' 
                                                                    ? 'bg-green-100 text-green-800'
                                                                    : showtime.status === 'Cancelled'
                                                                    ? 'bg-red-100 text-red-800'
                                                                    : showtime.status === 'Full'
                                                                    ? 'bg-orange-100 text-orange-800'
                                                                    : 'bg-gray-100 text-gray-800'
                                                            }`}>
                                                                {showtime.status}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="flex gap-2">
                                                            <button 
                                                                onClick={() => handleEditShowtime(showtime)} 
                                                                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button 
                                                                onClick={() => handleDeleteShowtime(showtime._id)} 
                                                                className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition"
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Movie Form Modal */}
            {showMovieForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-bold text-red-600">
                                {editingMovie ? "Edit Movie" : "Add New Movie"}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowMovieForm(false);
                                    setEditingMovie(null);
                                    setMovieForm({
                                        title: "",
                                        description: "",
                                        genre: "",
                                        duration: "",
                                        releaseDate: "",
                                        poster: "",
                                        language: "",
                                        year: "",
                                        director: "",
                                        rating: "",
                                        cast: ""
                                    });
                                }}
                                className="text-gray-500 hover:text-gray-700 text-2xl"
                            >
                                ×
                            </button>
                        </div>
                        
                        <form onSubmit={editingMovie ? handleUpdateMovie : handleMovieSubmit} className="space-y-6">
                            {/* Basic Information */}
                            <div className="bg-red-50 p-4 rounded-lg">
                                <h4 className="text-lg font-semibold text-red-600 mb-4">Basic Information</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Movie Title *</label>
                                        <input
                                            type="text"
                                            name="title"
                                            value={movieForm.title}
                                            onChange={handleMovieInputChange}
                                            className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                            required
                                        />
                            </div>
                            <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Genre *</label>
                                        <select
                                            name="genre"
                                            value={movieForm.genre}
                                            onChange={handleMovieInputChange}
                                            className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                            required
                                        >
                                            <option value="">Select Genre</option>
                                            <option value="Action">Action</option>
                                            <option value="Comedy">Comedy</option>
                                            <option value="Drama">Drama</option>
                                            <option value="Horror">Horror</option>
                                            <option value="Romance">Romance</option>
                                            <option value="Sci-Fi">Sci-Fi</option>
                                            <option value="Thriller">Thriller</option>
                                            <option value="Adventure">Adventure</option>
                                            <option value="Animation">Animation</option>
                                            <option value="Documentary">Documentary</option>
                                        </select>
                                    </div>
                                </div>
                                
                                <div className="mt-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                                    <textarea
                                        name="description"
                                        value={movieForm.description}
                                        onChange={handleMovieInputChange}
                                        rows={4}
                                        className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Movie Details */}
                            <div className="bg-blue-50 p-4 rounded-lg">
                                <h4 className="text-lg font-semibold text-blue-600 mb-4">Movie Details</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes) *</label>
                                        <input
                                            type="number"
                                            name="duration"
                                            value={movieForm.duration}
                                            onChange={handleMovieInputChange}
                                            className="w-full border-2 border-blue-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        />
                            </div>
                                <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Release Date *</label>
                                        <input
                                            type="date"
                                            name="releaseDate"
                                            value={movieForm.releaseDate}
                                            onChange={handleMovieInputChange}
                                            className="w-full border-2 border-blue-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        />
                                </div>
                                <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Language *</label>
                                        <select
                                            name="language"
                                            value={movieForm.language}
                                            onChange={handleMovieInputChange}
                                            className="w-full border-2 border-blue-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        >
                                            <option value="">Select Language</option>
                                            <option value="English">English</option>
                                            <option value="Hindi">Hindi</option>
                                            <option value="Tamil">Tamil</option>
                                            <option value="Telugu">Telugu</option>
                                            <option value="Malayalam">Malayalam</option>
                                            <option value="Kannada">Kannada</option>
                                            <option value="Bengali">Bengali</option>
                                            <option value="Marathi">Marathi</option>
                                            <option value="Gujarati">Gujarati</option>
                                            <option value="Punjabi">Punjabi</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Additional Required Fields */}
                            <div className="bg-purple-50 p-4 rounded-lg">
                                <h4 className="text-lg font-semibold text-purple-600 mb-4">Additional Information</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Year *</label>
                                        <input
                                            type="number"
                                            name="year"
                                            value={movieForm.year}
                                            onChange={handleMovieInputChange}
                                            className="w-full border-2 border-purple-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            placeholder="e.g., 2024"
                                            min="1900"
                                            max="2030"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Director *</label>
                                        <input
                                            type="text"
                                            name="director"
                                            value={movieForm.director}
                                            onChange={handleMovieInputChange}
                                            className="w-full border-2 border-purple-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            placeholder="e.g., Christopher Nolan"
                                            required
                                        />
                                    </div>
                                </div>
                                
                                <div className="mt-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Rating *</label>
                                    <select
                                        name="rating"
                                        value={movieForm.rating}
                                        onChange={handleMovieInputChange}
                                        className="w-full border-2 border-purple-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        required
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
                                
                                <div className="mt-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Cast *</label>
                                    <input
                                        type="text"
                                        name="cast"
                                        value={movieForm.cast}
                                        onChange={handleMovieInputChange}
                                        className="w-full border-2 border-purple-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        placeholder="e.g., Tom Hanks, Emma Stone, Ryan Gosling"
                                        required
                                    />
                                    <p className="text-sm text-gray-500 mt-1">Enter cast members separated by commas</p>
                                </div>
                            </div>

                            {/* Poster */}
                            <div className="bg-green-50 p-4 rounded-lg">
                                <h4 className="text-lg font-semibold text-green-600 mb-4">Poster</h4>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Poster URL *</label>
                                    <input
                                        type="url"
                                        name="poster"
                                        value={movieForm.poster}
                                        onChange={handleMovieInputChange}
                                        placeholder="https://example.com/poster.jpg"
                                        className="w-full border-2 border-green-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                                        required
                                    />
                                    {movieForm.poster && (
                                        <div className="mt-3">
                                            <img
                                                src={movieForm.poster}
                                                alt="Poster preview"
                                                className="w-32 h-48 object-cover rounded-lg border border-green-200"
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="submit"
                                    className="flex-1 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition font-medium"
                                >
                                    {editingMovie ? "Update Movie" : "Add Movie"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowMovieForm(false);
                                        setEditingMovie(null);
                                        setMovieForm({
                                            title: "",
                                            description: "",
                                            genre: "",
                                            duration: "",
                                            releaseDate: "",
                                            poster: "",
                                            language: ""
                                        });
                                    }}
                                    className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 transition font-medium"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                                </div>
                            </div>
            )}

            {/* Theatre Form Modal */}
            {showTheatreForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-bold text-red-600">
                                {editingTheatre ? "Edit Theatre" : "Add New Theatre"}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowTheatreForm(false);
                                    setEditingTheatre(null);
                                    setTheatreForm({
                                        name: "",
                                        address: "",
                                        city: "",
                                        state: "",
                                        zip: "",
                                        phone: "",
                                        email: "",
                                        totalScreens: 1,
                                        status: "Active"
                                    });
                                }}
                                className="text-gray-500 hover:text-gray-700 text-2xl"
                            >
                                ×
                            </button>
                        </div>
                        
                        <form onSubmit={editingTheatre ? handleUpdateTheatre : handleTheatreSubmit} className="space-y-6">
                            {/* Basic Information */}
                            <div className="bg-red-50 p-4 rounded-lg">
                                <h4 className="text-lg font-semibold text-red-600 mb-4">Basic Information</h4>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Theatre Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={theatreForm.name}
                                        onChange={handleTheatreInputChange}
                                        className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        required
                                    />
                                </div>
                                
                                <div className="mt-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
                                    <textarea
                                        name="address"
                                        value={theatreForm.address}
                                        onChange={handleTheatreInputChange}
                                        rows={2}
                                        className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        required
                                    />
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                                        <input
                                            type="text"
                                            name="city"
                                            value={theatreForm.city}
                                            onChange={handleTheatreInputChange}
                                            className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                            required
                                        />
                                    </div>
                                <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">State *</label>
                                        <input
                                            type="text"
                                            name="state"
                                            value={theatreForm.state}
                                            onChange={handleTheatreInputChange}
                                            className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                            required
                                        />
                                </div>
                                <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">ZIP Code *</label>
                                        <input
                                            type="text"
                                            name="zip"
                                            value={theatreForm.zip}
                                            onChange={handleTheatreInputChange}
                                            className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                            required
                                        />
                                </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={theatreForm.phone}
                                            onChange={handleTheatreInputChange}
                                            className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        />
                            </div>
                            <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={theatreForm.email}
                                            onChange={handleTheatreInputChange}
                                            className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Total Screens */}
                            <div className="bg-blue-50 p-4 rounded-lg">
                                <h4 className="text-lg font-semibold text-blue-600 mb-4">Theatre Details</h4>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Total Screens *</label>
                                    <input
                                        type="number"
                                        name="totalScreens"
                                        value={theatreForm.totalScreens}
                                        onChange={handleTheatreInputChange}
                                        min="1"
                                        max="20"
                                        className="w-full border-2 border-blue-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                    <p className="text-sm text-gray-500 mt-1">Number of screens in this theatre (1-20)</p>
                                </div>
                            </div>

                            {/* Status */}
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="text-lg font-semibold text-gray-600 mb-4">Status</h4>
                                <select
                                    name="status"
                                    value={theatreForm.status}
                                    onChange={handleTheatreInputChange}
                                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gray-500"
                                >
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                    <option value="Maintenance">Maintenance</option>
                                </select>
                            </div>
                            
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="submit"
                                    className="flex-1 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition font-medium"
                                >
                                    {editingTheatre ? "Update Theatre" : "Add Theatre"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowTheatreForm(false);
                                        setEditingTheatre(null);
                                        setTheatreForm({
                                            name: "",
                                            address: "",
                                            city: "",
                                            state: "",
                                            zip: "",
                                            phone: "",
                                            email: "",
                                            totalScreens: 1,
                                            status: "Active"
                                        });
                                    }}
                                    className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 transition font-medium"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Showtime Form Modal */}
            {showShowtimeForm && (
                <ShowtimeEditForm
                    onClose={() => {
                        setShowShowtimeForm(false);
                        setEditingShowtime(null);
                        setShowtimeForm({
                            movieId: "",
                            theatreId: "",
                            screenNumber: 1,
                            screenType: "2D",
                            showDate: "",
                            showTime: "",
                            price: 250,
                            totalSeats: 120,
                            status: "Active"
                        });
                    }}
                    onSuccess={() => {
                        setShowShowtimeForm(false);
                        setEditingShowtime(null);
                        setShowtimeForm({
                            movieId: "",
                            theatreId: "",
                            screenNumber: 1,
                            screenType: "2D",
                            showDate: "",
                            showTime: "",
                            price: 250,
                            totalSeats: 120,
                            status: "Active"
                        });
                        fetchData(); // Refresh data after creating/updating showtime
                    }}
                    editingShowtime={editingShowtime}
                    showtimeForm={showtimeForm}
                    setShowtimeForm={setShowtimeForm}
                    handleShowtimeInputChange={handleShowtimeInputChange}
                />
            )}

        </div>
    );
}

export default AdminDashboard;
