import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { SetUser } from "../redux/usersSlice";
import { toast } from "react-toastify";

function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.users);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const isAuthenticated = !!user;

    const handleLogout = () => {
        localStorage.removeItem("token");
        dispatch(SetUser(null));
        toast.success("Logged out successfully");
        navigate("/");
        setIsMenuOpen(false);
    };

    const handleNavigation = (path) => {
        navigate(path);
        setIsMenuOpen(false);
    };

    const isActive = (path) => {
        return location.pathname === path;
    };

    return (
        <nav className="bg-red-600 text-white shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <div 
                        className="flex items-center cursor-pointer"
                        onClick={() => navigate("/")}
                    >
                        <div className="text-2xl font-bold">🎬 MovieHub</div>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-8">
                        <button
                            onClick={() => navigate("/")}
                            className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                                isActive("/") 
                                    ? "bg-red-700 text-white" 
                                    : "text-red-100 hover:bg-red-700 hover:text-white"
                            }`}
                        >
                            Home
                        </button>

                        {isAuthenticated ? (
                            <>
                                <button
                                    onClick={() => navigate("/dashboard")}
                                    className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                                        isActive("/dashboard") 
                                            ? "bg-red-700 text-white" 
                                            : "text-red-100 hover:bg-red-700 hover:text-white"
                                    }`}
                                >
                                    Dashboard
                                </button>

                                {user?.isAdmin && (
                                    <button
                                        onClick={() => navigate("/admin")}
                                        className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                                            isActive("/admin") 
                                                ? "bg-red-700 text-white" 
                                                : "text-red-100 hover:bg-red-700 hover:text-white"
                                        }`}
                                    >
                                        Admin Panel
                                    </button>
                                )}

                                <button
                                    onClick={() => navigate("/profile")}
                                    className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                                        isActive("/profile") 
                                            ? "bg-red-700 text-white" 
                                            : "text-red-100 hover:bg-red-700 hover:text-white"
                                    }`}
                                >
                                    Profile
                                </button>

                                {/* User Dropdown */}
                                <div className="relative group">
                                    <button className="flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium text-red-100 hover:bg-red-700 hover:text-white transition">
                                        <span>👤</span>
                                        <span>{user?.name}</span>
                                        <span>▼</span>
                                    </button>
                                    
                                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                        <button
                                            onClick={() => handleNavigation("/profile")}
                                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                        >
                                            View Profile
                                        </button>
                                        <button
                                            onClick={() => handleNavigation("/dashboard")}
                                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                        >
                                            My Dashboard
                                        </button>
                                        {user?.isAdmin && (
                                            <button
                                                onClick={() => handleNavigation("/admin")}
                                                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                            >
                                                Admin Panel
                                            </button>
                                        )}
                                        <hr className="my-1" />
                                        <button
                                            onClick={handleLogout}
                                            className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                        >
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={() => navigate("/login")}
                                    className="px-3 py-2 rounded-md text-sm font-medium text-red-100 hover:bg-red-700 hover:text-white transition"
                                >
                                    Login
                                </button>
                                <button
                                    onClick={() => navigate("/register")}
                                    className="px-4 py-2 bg-white text-red-600 rounded-md text-sm font-medium hover:bg-red-50 transition"
                                >
                                    Sign Up
                                </button>
                            </>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="text-red-100 hover:text-white focus:outline-none focus:text-white"
                        >
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                {isMenuOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Mobile Navigation */}
                {isMenuOpen && (
                    <div className="md:hidden">
                        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-red-700 rounded-lg mt-2">
                            <button
                                onClick={() => handleNavigation("/")}
                                className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition ${
                                    isActive("/") 
                                        ? "bg-red-600 text-white" 
                                        : "text-red-100 hover:bg-red-600 hover:text-white"
                                }`}
                            >
                                Home
                            </button>

                            {isAuthenticated ? (
                                <>
                                    <button
                                        onClick={() => handleNavigation("/dashboard")}
                                        className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition ${
                                            isActive("/dashboard") 
                                                ? "bg-red-600 text-white" 
                                                : "text-red-100 hover:bg-red-600 hover:text-white"
                                        }`}
                                    >
                                        Dashboard
                                    </button>

                                    {user?.isAdmin && (
                                        <button
                                            onClick={() => handleNavigation("/admin")}
                                            className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition ${
                                                isActive("/admin") 
                                                    ? "bg-red-600 text-white" 
                                                    : "text-red-100 hover:bg-red-600 hover:text-white"
                                            }`}
                                        >
                                            Admin Panel
                                        </button>
                                    )}

                                    <button
                                        onClick={() => handleNavigation("/profile")}
                                        className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition ${
                                            isActive("/profile") 
                                                ? "bg-red-600 text-white" 
                                                : "text-red-100 hover:bg-red-600 hover:text-white"
                                        }`}
                                    >
                                        Profile
                                    </button>

                                    <div className="border-t border-red-600 pt-2">
                                        <div className="px-3 py-2 text-sm text-red-200">
                                            Welcome, {user?.name}
                                        </div>
                                        <button
                                            onClick={handleLogout}
                                            className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-100 hover:bg-red-600 hover:text-white transition"
                                        >
                                            Logout
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={() => handleNavigation("/login")}
                                        className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-100 hover:bg-red-600 hover:text-white transition"
                                    >
                                        Login
                                    </button>
                                    <button
                                        onClick={() => handleNavigation("/register")}
                                        className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-100 hover:bg-red-600 hover:text-white transition"
                                    >
                                        Sign Up
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}

export default Navbar;
