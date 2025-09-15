import { axiosInstance } from "./index";

// Get all showtimes
export const getAllShowtimes = async() => {
    try {
        const res = await axiosInstance.get("/showtimes");
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Get showtimes by movie
export const getShowtimesByMovie = async(movieId, city, date) => {
    try {
        let url = `/showtimes/movie?movieId=${movieId}`;
        if(city) url += `&city=${city}`;
        if(date) url += `&date=${date}`;
        
        const res = await axiosInstance.get(url);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Get showtimes by theatre
export const getShowtimesByTheatre = async(theatreId, date) => {
    try {
        let url = `/showtimes/theatre?theatreId=${theatreId}`;
        if(date) url += `&date=${date}`;
        
        const res = await axiosInstance.get(url);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Add showtime (Admin)
export const addShowtime = async(showtimeData) => {
    try {
        const res = await axiosInstance.post("/showtimes/add-showtime", showtimeData);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Update showtime (Admin)
export const updateShowtime = async(showtimeId, showtimeData) => {
    try {
        const res = await axiosInstance.put(`/showtimes/${showtimeId}`, showtimeData);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Delete showtime (Admin)
export const deleteShowtime = async(showtimeId) => {
    try {
        const res = await axiosInstance.delete(`/showtimes/${showtimeId}`);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Get booked seats for a showtime
export const getBookedSeats = async(showtimeId) => {
    try {
        const res = await axiosInstance.get(`/showtimes/${showtimeId}/booked-seats`);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};
