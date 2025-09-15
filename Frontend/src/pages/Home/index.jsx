// import React, { useEffect, useState } from "react";
// import { getCurrentUser } from "../../apicalls/users";
// import { toast } from "react-toastify";
// import { useSelector, useDispatch } from "react-redux";
// import { useNavigate } from "react-router-dom";
// import { SetUser } from "../../redux/usersSlice";

// function Home() {
//     const { user } = useSelector((state) => state.users);
//     const navigate = useNavigate();
//     const dispatch = useDispatch();

//     const handleLogout = () => {
//         localStorage.removeItem("token");
//         dispatch(SetUser(null));
//         navigate("/login");
//     };

//     return (
//         <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100">
//             {/* header/ navbar */}
//             <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-black/5">
//                 <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
//                     <h1 className="text-xl sm: text-2xl font-semibold text-indigo-700">MOVIES</h1>
//                     <div className="flex items-center gap-3">
//                         {user && (
//                             <div className="hidden sm:flex flex-col text-5m text-slate-600 text-right">
//                                 <span className="font-medium">{user.name}</span>

//                             </div>
//                         )}
//                         {/* logout/ */}
//                         <button
//                             onClick={handleLogout}
//                             className="px-4 py-2 rounded-md bg-indigo-600 text-white text-5m hover:bg-indigo-700 active:scale-[.98] transition">
//                             Logout
//                         </button>
//                     </div>
//                 </div>
//             </header>
//         </div>


// );}
// export default Home;


// src/pages/Home/index.jsx

// import React from "react";
// import { useSelector, useDispatch } from "react-redux";
// import { useNavigate } from "react-router-dom";
// import { SetUser } from "../../redux/usersSlice";

// function Home() {
//   const user = useSelector((state) => state.users);
//   const navigate = useNavigate();
//   const dispatch = useDispatch();

//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     dispatch(SetUser(null));
//     navigate("/login");
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 flex flex-col">
//       {/* Header / Navbar */}
//       <header className="bg-white shadow-md border-b border-gray-300">
//         <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
//           <h1 className="text-2xl font-bold text-blue-700">MOVITES</h1>
//           <div className="flex items-center gap-6">
//             {user && (
//               <div className="text-right">
//                 <h1 className="font-medium text-gray-800"
//                 onClick={()=>{
//                     if(user.isAdmin){
//                         navigate("/admin")
//                     }else{
//                         navigate("/profile")
//                     }
//                 }}
//                 >{user.name}</h1>
//               </div>
//             )}
//      




import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { SetUser } from "../../redux/usersSlice";
import { getAllMovies, searchMovies } from "../../apicalls/movies";
import { createSampleData } from "../../apicalls/sampleData";
import { toast } from "react-toastify";
import { ShowLoading, HideLoading } from "../../redux/loadersSlice";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

function Home() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const {user} = useSelector((state) => state.users);
    const [movies, setMovies] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [filteredMovies, setFilteredMovies] = useState([]);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [selectedGenre, setSelectedGenre] = useState("All");
    const [stats, setStats] = useState({
        totalMovies: 0,
        totalBookings: 0,
        activeUsers: 0
    });
    const [searchTimeout, setSearchTimeout] = useState(null);
    const [isSearching, setIsSearching] = useState(false);

    // Check authentication status and fetch movies on component mount
    useEffect(() => {
        const token = localStorage.getItem("token");
        setIsAuthenticated(!!token && !!user);
        fetchMovies();
    }, [user]);

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (searchTimeout) {
                clearTimeout(searchTimeout);
            }
        };
    }, [searchTimeout]);

    const fetchMovies = async () => {
        try {
            dispatch(ShowLoading());
            const response = await getAllMovies();
            dispatch(HideLoading());
            
            if(response.success) {
                setMovies(response.data);
                setFilteredMovies(response.data);
                setStats(prev => ({ ...prev, totalMovies: response.data.length }));
            } else {
                toast.error(response.message || "Failed to fetch movies");
            }
        } catch(error) {
            dispatch(HideLoading());
            toast.error("Failed to fetch movies");
        }
    };

    // Handle search with debouncing
    const handleSearch = (query) => {
        setSearchQuery(query);
        console.log("Searching for:", query);
        
        // Clear existing timeout
        if (searchTimeout) {
            clearTimeout(searchTimeout);
        }
        
        if(query.trim() === "") {
            console.log("Empty query, showing all movies with current genre filter");
            applyFilters(movies);
            return;
        }
        
        // Set new timeout for debounced search
        const timeout = setTimeout(async () => {
            setIsSearching(true);
            try {
                console.log("Calling search API with query:", query);
                const response = await searchMovies(query);
                console.log("Search API response:", response);
                
                if(response.success) {
                    console.log("Search successful, found movies:", response.data.length);
                    // Apply genre filter to search results
                    applyFilters(response.data);
                } else {
                    console.error("Search failed:", response.message);
                    // Fallback to local search
                    const localResults = movies.filter(movie => 
                        movie.title.toLowerCase().includes(query.toLowerCase()) ||
                        movie.description.toLowerCase().includes(query.toLowerCase()) ||
                        movie.genre.toLowerCase().includes(query.toLowerCase())
                    );
                    console.log("Local search results:", localResults.length);
                    // Apply genre filter to local search results
                    applyFilters(localResults);
                }
            } catch(error) {
                console.error("Search error:", error);
                // Fallback to local search
                const localResults = movies.filter(movie => 
                    movie.title.toLowerCase().includes(query.toLowerCase()) ||
                    movie.description.toLowerCase().includes(query.toLowerCase()) ||
                    movie.genre.toLowerCase().includes(query.toLowerCase())
                );
                console.log("Local search fallback results:", localResults.length);
                // Apply genre filter to local search results
                applyFilters(localResults);
            } finally {
                setIsSearching(false);
            }
        }, 300); // 300ms delay
        
        setSearchTimeout(timeout);
    };

    // Apply genre filter
    const handleGenreFilter = (genre) => {
        console.log("Genre filter changed to:", genre);
        setSelectedGenre(genre);
        
        // If there's a search query, apply genre filter to search results
        // Otherwise, apply genre filter to all movies
        if (searchQuery && searchQuery.trim() !== "") {
            // Apply genre filter to current filtered results (search results)
            applyFilters(filteredMovies, genre);
        } else {
            // Apply genre filter to all movies
            applyFilters(movies, genre);
        }
    };

    // Apply both search and genre filters
    const applyFilters = (movieList, genre = selectedGenre) => {
        console.log("Applying filters to movie list:", movieList.length, "movies");
        console.log("Selected genre:", genre);
        console.log("Search query:", searchQuery);
        
        let filtered = [...movieList]; // Create a copy to avoid mutation
        
        // Apply genre filter
        if (genre && genre !== "All") {
            filtered = filtered.filter(movie => 
                movie.genre && movie.genre.toLowerCase() === genre.toLowerCase()
            );
            console.log("After genre filter:", filtered.length, "movies");
        }
        
        // Apply search filter if there's a search query
        if (searchQuery && searchQuery.trim() !== "") {
            filtered = filtered.filter(movie => 
                (movie.title && movie.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (movie.description && movie.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (movie.genre && movie.genre.toLowerCase().includes(searchQuery.toLowerCase()))
            );
            console.log("After search filter:", filtered.length, "movies");
        }
        
        console.log("Final filtered result count:", filtered.length);
        setFilteredMovies(filtered);
    };

    // Get unique genres
    const getUniqueGenres = () => {
        const genres = [...new Set(movies.map(movie => movie.genre))];
        return ["All", ...genres];
    };

    // Reset all filters
    const resetFilters = () => {
        console.log("Resetting all filters");
        setSearchQuery("");
        setSelectedGenre("All");
        setFilteredMovies(movies);
    };

    // 🔹 User button click handler
    const handleUserClick = () => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }
        
        if (user?.isAdmin) {
            navigate("/admin");
        } else {
            navigate("/dashboard");
        }
    };

    // 🔹 Logout handler
    const handleLogout = () => {
        localStorage.removeItem("token"); // token clear
        dispatch(SetUser(null)); // redux user clear
        setIsAuthenticated(false); // update local state
        // Stay on home page after logout
    };

    // 🔹 Create sample data handler
    const handleCreateSampleData = async () => {
        try {
            dispatch(ShowLoading());
            const response = await createSampleData();
            dispatch(HideLoading());
            
            if (response.success) {
                toast.success(`Sample data created! ${response.data.showtimes} showtimes for ${response.data.movies} movies and ${response.data.theatres} theatres.`);
                fetchMovies(); // Refresh movies
            } else {
                toast.error(response.message || "Failed to create sample data");
            }
        } catch (error) {
            dispatch(HideLoading());
            toast.error("Failed to create sample data");
        }
    };

    return (
        
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-white">
            {/* 🔹 Header */}
            {/* Navigation */}
            <Navbar />
            

            {/* 🎬 Amazing Hero Section */}
            <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-gray-900 via-red-900 to-black">
                {/* Animated Background Elements */}
                <div className="absolute inset-0">
                    {/* Floating Movie Icons */}
                    <div className="absolute top-20 left-10 text-red-500 opacity-20 animate-bounce" style={{animationDelay: '0s', animationDuration: '3s'}}>
                        <div className="text-6xl">🎬</div>
                    </div>
                    <div className="absolute top-40 right-20 text-red-400 opacity-30 animate-bounce" style={{animationDelay: '1s', animationDuration: '4s'}}>
                        <div className="text-4xl">🎭</div>
                    </div>
                    <div className="absolute bottom-32 left-20 text-red-300 opacity-25 animate-bounce" style={{animationDelay: '2s', animationDuration: '5s'}}>
                        <div className="text-5xl">🎪</div>
                    </div>
                    <div className="absolute top-60 right-10 text-red-600 opacity-20 animate-bounce" style={{animationDelay: '0.5s', animationDuration: '3.5s'}}>
                        <div className="text-3xl">🎨</div>
                    </div>
                    
                    {/* Animated Stars */}
                    <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white rounded-full animate-pulse opacity-60"></div>
                    <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-red-300 rounded-full animate-pulse opacity-80" style={{animationDelay: '1s'}}></div>
                    <div className="absolute bottom-1/3 left-1/3 w-1.5 h-1.5 bg-yellow-300 rounded-full animate-pulse opacity-70" style={{animationDelay: '2s'}}></div>
                    <div className="absolute bottom-1/4 right-1/4 w-1 h-1 bg-white rounded-full animate-pulse opacity-50" style={{animationDelay: '0.5s'}}></div>
                </div>

                {/* Main Hero Content */}
                <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
                    {/* Main Heading with Typewriter Effect */}
                    <div className="mb-8">
                        <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
                            <span className="block">Experience</span>
                            <span className="block bg-gradient-to-r from-red-400 via-red-500 to-red-600 bg-clip-text text-transparent">
                                Cinema Magic
                            </span>
                            <span className="block text-3xl md:text-4xl text-gray-300 mt-4">
                                Like Never Before
                            </span>
                        </h1>
                    </div>

                    {/* Subtitle with Animation */}
                    <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
                        🎭 Book tickets for the latest blockbusters, enjoy premium seating, 
                        and create unforgettable memories at the movies
                    </p>

                    {/* Interactive CTA Buttons */}
                    <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
                        {!isAuthenticated ? (
                            <>
                                <button
                                    onClick={() => navigate("/register")}
                                    className="group relative px-8 py-4 bg-gradient-to-r from-red-600 to-red-700 text-white font-bold text-lg rounded-full hover:from-red-700 hover:to-red-800 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl shadow-lg"
                                >
                                    <span className="relative z-10 flex items-center gap-2">
                                        🚀 Get Started Free
                                    </span>
                                    <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                </button>
                                <button
                                    onClick={() => navigate("/login")}
                                    className="px-8 py-4 border-2 border-white text-white font-bold text-lg rounded-full hover:bg-white hover:text-red-600 transition-all duration-300 transform hover:scale-105"
                                >
                                    🎫 Sign In
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={() => navigate("/dashboard")}
                                className="group relative px-8 py-4 bg-gradient-to-r from-red-600 to-red-700 text-white font-bold text-lg rounded-full hover:from-red-700 hover:to-red-800 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl shadow-lg"
                            >
                                <span className="relative z-10 flex items-center gap-2">
                                    🎬 Explore Movies
                                </span>
                                <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            </button>
                        )}
                    </div>

                    {/* Feature Highlights */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105">
                            <div className="text-4xl mb-4">🎫</div>
                            <h3 className="text-xl font-bold text-white mb-2">Easy Booking</h3>
                            <p className="text-gray-300 text-sm">Book tickets in just 3 clicks with our intuitive interface</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105">
                            <div className="text-4xl mb-4">💺</div>
                            <h3 className="text-xl font-bold text-white mb-2">Premium Seating</h3>
                            <p className="text-gray-300 text-sm">Choose from regular, premium, and VIP seating options</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105">
                            <div className="text-4xl mb-4">🔒</div>
                            <h3 className="text-xl font-bold text-white mb-2">Secure Payment</h3>
                            <p className="text-gray-300 text-sm">Your payments are 100% secure and encrypted</p>
                        </div>
                    </div>
                </div>

                {/* Scroll Indicator */}
                <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
                    <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
                        <div className="w-1 h-3 bg-white rounded-full mt-2 animate-pulse"></div>
                    </div>
                </div>
            </section>

            {/* 🎬 Trending Movies Carousel */}
            {movies.length > 0 && (
                <section className="py-16 bg-gradient-to-r from-gray-50 to-red-50">
                    <div className="max-w-7xl mx-auto px-6">
                        <div className="text-center mb-12">
                            <h2 className="text-4xl font-bold text-gray-800 mb-4">
                                🔥 Trending Now
                            </h2>
                            <p className="text-xl text-gray-600">
                                Don't miss out on the hottest movies everyone's talking about
                            </p>
                        </div>
                        
                        <div className="relative">
                            <div className="flex overflow-x-auto space-x-6 pb-4 scrollbar-hide">
                                {movies.slice(0, 5).map((movie, index) => (
                                    <div
                                        key={movie._id}
                                        className="flex-shrink-0 w-80 bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:scale-105 group"
                                    >
                                        <div className="relative">
                                            <img
                                                src={movie.poster || "https://via.placeholder.com/400x600?text=Movie+Poster"}
                                                alt={movie.title}
                                                className="w-full h-96 object-cover group-hover:scale-110 transition-transform duration-500"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                                            <div className="absolute bottom-4 left-4 right-4 text-white">
                                                <h3 className="text-xl font-bold mb-2">{movie.title}</h3>
                                                <p className="text-sm text-gray-200 mb-3 line-clamp-2">{movie.description}</p>
                                                <div className="flex items-center justify-between">
                                                    <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                                                        {movie.genre}
                                                    </span>
                                                    <span className="text-yellow-400 text-sm">
                                                        ⭐ {(Math.random() * 2 + 3).toFixed(1)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-4">
                                            <div className="flex items-center justify-between mb-3">
                                                <span className="text-gray-500 text-sm">{movie.duration} min</span>
                                                <span className="text-red-600 font-bold">Now Showing</span>
                                            </div>
                                            {isAuthenticated ? (
                                                <button
                                                    onClick={() => navigate(`/movie/${movie._id}`)}
                                                    className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white py-2 rounded-lg font-semibold hover:from-red-700 hover:to-red-800 transition-all duration-300 transform hover:scale-105"
                                                >
                                                    Book Now
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => navigate("/login")}
                                                    className="w-full bg-gray-600 text-white py-2 rounded-lg font-semibold hover:bg-gray-700 transition-all duration-300"
                                                >
                                                    Login to Book
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* 🔹 Quick Setup Section */}
            {movies.length === 0 && (
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 mx-6 mt-6">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <span className="text-yellow-400 text-2xl">⚠️</span>
                        </div>
                        <div className="ml-3 flex-1">
                            <h3 className="text-lg font-medium text-yellow-800">
                                No movies available
                            </h3>
                            <p className="mt-1 text-sm text-yellow-700">
                                To test the booking flow, you need to create sample data first.
                            </p>
                            <div className="mt-3">
                                <button
                                    onClick={handleCreateSampleData}
                                    className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition font-medium"
                                >
                                    🎬 Create Sample Data
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 🔹 Search and Filter Section */}
            <div className="max-w-6xl mx-auto px-6 mt-8">
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Find Your Perfect Movie</h3>
                    
                    {/* Search Bar */}
                    <div className="mb-6 relative">
                        <input
                            type="text"
                            placeholder="Search movies by title, genre, or actor..."
                            value={searchQuery}
                            onChange={(e) => handleSearch(e.target.value)}
                            className="w-full border-2 border-red-200 rounded-lg px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 text-lg"
                        />
                        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
                            {isSearching ? (
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-600"></div>
                            ) : searchQuery ? (
                                <button
                                    onClick={() => handleSearch("")}
                                    className="text-gray-400 hover:text-red-600 transition-colors"
                                >
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            ) : (
                                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            )}
                        </div>
                    </div>

                    {/* Genre Filter */}
                    <div className="mb-4">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-semibold text-gray-700">Filter by Genre:</h4>
                            {(searchQuery || selectedGenre !== "All") && (
                                <button
                                    onClick={resetFilters}
                                    className="text-red-600 hover:text-red-800 text-sm font-medium transition-colors"
                                >
                                    Clear All Filters
                                </button>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {getUniqueGenres().map((genre) => (
                                <button
                                    key={genre}
                                    onClick={() => handleGenreFilter(genre)}
                                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                                        selectedGenre === genre
                                            ? 'bg-red-600 text-white shadow-lg'
                                            : 'bg-gray-100 text-gray-700 hover:bg-red-100 hover:text-red-600'
                                    }`}
                                >
                                    {genre}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Results Count */}
                    <div className="text-sm text-gray-600">
                        Showing {filteredMovies.length} of {movies.length} movies
                    </div>
                </div>
            </div>

            {/* 🔹 Movies List */}
            <main className="max-w-6xl mx-auto px-6 mt-8">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-red-600 mb-2">
                        {searchQuery ? `Search Results for "${searchQuery}"` : "Now Showing"}
                    </h2>
                    {searchQuery && (
                        <p className="text-gray-600">
                            Found {filteredMovies.length} movie{filteredMovies.length !== 1 ? 's' : ''}
                            {isSearching && <span className="ml-2 text-red-600">Searching...</span>}
                        </p>
                    )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredMovies.length === 0 ? (
                        <div className="col-span-full text-center py-12">
                            <p className="text-gray-500 text-lg">No movies found</p>
                        </div>
                    ) : (
                        filteredMovies.map((movie, index) => (
                            <div
                                key={movie._id || index}
                                className="bg-white rounded-lg shadow-lg border border-red-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105"
                            >
                                <img
                                    src={movie.poster || "https://via.placeholder.com/300x400?text=No+Image"}
                                    alt={movie.title}
                                    className="w-full h-64 object-cover"
                                />
                                <div className="p-4">
                                    <h3 className="text-lg font-bold text-red-600 mb-2">
                                        {movie.title}
                                    </h3>
                                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                        {movie.description}
                                    </p>
                                    <div className="flex justify-between items-center text-sm text-gray-500">
                                        <span>{movie.genre}</span>
                                        <span>{movie.duration} min</span>
                                    </div>
                                    <div className="mt-3 flex justify-between items-center">
                                        <span className="text-red-600 font-semibold">
                                            {new Date(movie.releaseDate).toLocaleDateString()}
                                        </span>
                                        {isAuthenticated ? (
                                            <button
                                                onClick={() => navigate(`/movie/${movie._id}`)}
                                                className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition"
                                            >
                                                Book Now
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => navigate("/login")}
                                                className="bg-gray-600 text-white px-3 py-1 rounded text-sm hover:bg-gray-700 transition"
                                            >
                                                Login to Book
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </main>
            {/* Interactive Features Section */}
            <section className="max-w-6xl mx-auto px-6 py-16">
                <div className="text-center mb-12">
                    <h3 className="text-4xl font-bold text-gray-800 mb-4">
                        ✨ Why Choose Us
                    </h3>
                    <p className="text-xl text-gray-600">
                        Experience the future of movie booking with our cutting-edge features
                    </p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    <div className="group bg-gradient-to-br from-white to-red-50 rounded-2xl shadow-xl border border-red-100 p-8 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-rotate-1">
                        <div className="text-center mb-6">
                            <div className="text-6xl mb-4 animate-bounce group-hover:animate-spin">🎫</div>
                            <h4 className="text-2xl font-bold text-red-600 mb-3">Lightning Fast Booking</h4>
                        </div>
                        <p className="text-gray-600 text-center leading-relaxed">
                            Book your tickets in under 30 seconds with our streamlined interface. 
                            No more waiting in long queues!
                        </p>
                        <div className="mt-6 text-center">
                            <span className="inline-block bg-red-100 text-red-800 px-4 py-2 rounded-full text-sm font-semibold">
                                ⚡ 3-Click Booking
                            </span>
                        </div>
                    </div>
                    
                    <div className="group bg-gradient-to-br from-white to-red-50 rounded-2xl shadow-xl border border-red-100 p-8 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:rotate-1">
                        <div className="text-center mb-6">
                            <div className="text-6xl mb-4 animate-pulse group-hover:animate-bounce">🔒</div>
                            <h4 className="text-2xl font-bold text-red-600 mb-3">Bank-Level Security</h4>
                        </div>
                        <p className="text-gray-600 text-center leading-relaxed">
                            Your data and payments are protected with military-grade encryption. 
                            Your privacy is our priority.
                        </p>
                        <div className="mt-6 text-center">
                            <span className="inline-block bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold">
                                🛡️ 100% Secure
                            </span>
                        </div>
                    </div>
                    
                    <div className="group bg-gradient-to-br from-white to-red-50 rounded-2xl shadow-xl border border-red-100 p-8 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-rotate-1">
                        <div className="text-center mb-6">
                            <div className="text-6xl mb-4 animate-float group-hover:animate-spin">🛠️</div>
                            <h4 className="text-2xl font-bold text-red-600 mb-3">24/7 AI Support</h4>
                        </div>
                        <p className="text-gray-600 text-center leading-relaxed">
                            Get instant help from our AI-powered support system. 
                            Available round the clock, every day of the year.
                        </p>
                        <div className="mt-6 text-center">
                            <span className="inline-block bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold">
                                🤖 AI-Powered
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Interactive Testimonial Section */}
            <section className="bg-gradient-to-r from-red-600 to-red-700 py-16">
                <div className="max-w-6xl mx-auto px-6 text-center">
                    <h3 className="text-4xl font-bold text-white mb-4">
                        💬 What Our Users Say
                    </h3>
                    <p className="text-xl text-red-100 mb-12">
                        Join thousands of satisfied customers who love our platform
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300">
                            <div className="text-yellow-400 text-2xl mb-4">⭐⭐⭐⭐⭐</div>
                            <p className="text-white mb-4 italic">
                                "The best movie booking experience I've ever had! So easy and fast."
                            </p>
                            <div className="text-red-200 font-semibold">- Sarah Johnson</div>
                        </div>
                        
                        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300">
                            <div className="text-yellow-400 text-2xl mb-4">⭐⭐⭐⭐⭐</div>
                            <p className="text-white mb-4 italic">
                                "Amazing interface and super secure payments. Highly recommended!"
                            </p>
                            <div className="text-red-200 font-semibold">- Mike Chen</div>
                        </div>
                        
                        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300">
                            <div className="text-yellow-400 text-2xl mb-4">⭐⭐⭐⭐⭐</div>
                            <p className="text-white mb-4 italic">
                                "Customer support is incredible. They helped me instantly!"
                            </p>
                            <div className="text-red-200 font-semibold">- Emily Davis</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="bg-gradient-to-r from-gray-800 to-gray-900 text-white py-16">
                <div className="max-w-6xl mx-auto px-6">
                    <h3 className="text-3xl font-bold text-center mb-12">Platform Statistics</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="text-4xl font-bold text-red-400 mb-2">{stats.totalMovies}</div>
                            <div className="text-gray-300">Movies Available</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold text-red-400 mb-2">1,250+</div>
                            <div className="text-gray-300">Happy Customers</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold text-red-400 mb-2">50+</div>
                            <div className="text-gray-300">Theatres Partnered</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Newsletter Section */}
            <section className="bg-red-50 py-16">
                <div className="max-w-4xl mx-auto px-6 text-center">
                    <h3 className="text-3xl font-bold text-red-600 mb-4">Stay Updated</h3>
                    <p className="text-gray-600 mb-8 text-lg">
                        Get the latest movie releases, exclusive offers, and booking updates delivered to your inbox.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                        <input
                            type="email"
                            placeholder="Enter your email"
                            className="flex-1 px-4 py-3 border border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                        <button className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors">
                            Subscribe
                        </button>
                    </div>
                </div>
            </section>

            {/* Floating Action Button */}
            <div className="fixed bottom-6 right-6 z-50">
                <button
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="bg-gradient-to-r from-red-600 to-red-700 text-white p-4 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-110 glow"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                    </svg>
                </button>
            </div>

            {/* Footer */}
            <Footer />
        </div>
      
    );
}

export default Home;
