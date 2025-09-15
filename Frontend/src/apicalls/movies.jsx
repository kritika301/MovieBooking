import { axiosInstance } from "./index";

// Get all movies
export const getAllMovies = async() => {
    try {
        const res = await axiosInstance.get("/movies");
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Get movie by ID
export const getMovieById = async(movieId) => {
    try {
        const res = await axiosInstance.get(`/movies/${movieId}`);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Search movies
export const searchMovies = async(query) => {
    try {
        const res = await axiosInstance.get(`/movies/search?query=${query}`);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Add movie (Admin)
export const addMovie = async(movieData) => {
    try {
        const res = await axiosInstance.post("/movies/add-movie", movieData);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Update movie (Admin)
export const updateMovie = async(movieId, movieData) => {
    try {
        const res = await axiosInstance.put(`/movies/${movieId}`, movieData);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Delete movie (Admin)
export const deleteMovie = async(movieId) => {
    try {
        const res = await axiosInstance.delete(`/movies/${movieId}`);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};
