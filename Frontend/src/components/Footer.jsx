import React from "react";
import { useNavigate } from "react-router-dom";

function Footer() {
    const navigate = useNavigate();

    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-gradient-to-r from-red-600 to-red-700 text-white">
            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Company Info */}
                    <div className="col-span-1 md:col-span-2">
                        <h3 className="text-2xl font-bold mb-4 flex items-center">
                            🎬 Cinema Booking
                        </h3>
                        <p className="text-red-100 mb-4 leading-relaxed">
                            Your ultimate destination for movie ticket booking. Experience the magic of cinema 
                            with our seamless booking platform, premium seating options, and exclusive movie experiences.
                        </p>
                        <div className="flex space-x-4">
                            <a href="#" className="text-red-200 hover:text-white transition-colors">
                                <span className="sr-only">Facebook</span>
                                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                                </svg>
                            </a>
                            <a href="#" className="text-red-200 hover:text-white transition-colors">
                                <span className="sr-only">Instagram</span>
                                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.62 5.367 11.987 11.988 11.987s11.987-5.367 11.987-11.987C24.014 5.367 18.647.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.49-3.323-1.297C4.198 14.895 3.708 13.744 3.708 12.447s.49-2.448 1.297-3.323c.875-.807 2.026-1.297 3.323-1.297s2.448.49 3.323 1.297c.807.875 1.297 2.026 1.297 3.323s-.49 2.448-1.297 3.323c-.875.807-2.026 1.297-3.323 1.297zm7.718-1.297c-.875.807-2.026 1.297-3.323 1.297s-2.448-.49-3.323-1.297c-.807-.875-1.297-2.026-1.297-3.323s.49-2.448 1.297-3.323c.875-.807 2.026-1.297 3.323-1.297s2.448.49 3.323 1.297c.807.875 1.297 2.026 1.297 3.323s-.49 2.448-1.297 3.323z"/>
                                </svg>
                            </a>
                            <a href="#" className="text-red-200 hover:text-white transition-colors">
                                <span className="sr-only">YouTube</span>
                                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                                </svg>
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
                        <ul className="space-y-2">
                            <li>
                                <button 
                                    onClick={() => navigate("/")}
                                    className="text-red-200 hover:text-white transition-colors text-left"
                                >
                                    Home
                                </button>
                            </li>
                            <li>
                                <button 
                                    onClick={() => navigate("/")}
                                    className="text-red-200 hover:text-white transition-colors text-left"
                                >
                                    Movies
                                </button>
                            </li>
                            <li>
                                <button 
                                    onClick={() => navigate("/")}
                                    className="text-red-200 hover:text-white transition-colors text-left"
                                >
                                    Theatres
                                </button>
                            </li>
                            <li>
                                <button 
                                    onClick={() => navigate("/")}
                                    className="text-red-200 hover:text-white transition-colors text-left"
                                >
                                    About Us
                                </button>
                            </li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h4 className="text-lg font-semibold mb-4">Support</h4>
                        <ul className="space-y-2">
                            <li>
                                <button 
                                    onClick={() => navigate("/")}
                                    className="text-red-200 hover:text-white transition-colors text-left"
                                >
                                    Help Center
                                </button>
                            </li>
                            <li>
                                <button 
                                    onClick={() => navigate("/")}
                                    className="text-red-200 hover:text-white transition-colors text-left"
                                >
                                    Contact Us
                                </button>
                            </li>
                            <li>
                                <button 
                                    onClick={() => navigate("/")}
                                    className="text-red-200 hover:text-white transition-colors text-left"
                                >
                                    Privacy Policy
                                </button>
                            </li>
                            <li>
                                <button 
                                    onClick={() => navigate("/")}
                                    className="text-red-200 hover:text-white transition-colors text-left"
                                >
                                    Terms of Service
                                </button>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className="border-t border-red-500 mt-8 pt-8">
                    <div className="flex flex-col md:flex-row justify-between items-center">
                        <div className="text-red-100 text-sm mb-4 md:mb-0">
                            © {currentYear} Cinema Booking System. All rights reserved.
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-red-100">
                            <span>Made with ❤️ for movie lovers</span>
                            <span>•</span>
                            <span>Powered by React & Node.js</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
