import { axiosInstance } from "./index";

// Create a new booking
export const createBooking = async(bookingData) => {
    try {
        const res = await axiosInstance.post("/bookings/create", bookingData);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Get user's bookings
export const getUserBookings = async() => {
    try {
        const res = await axiosInstance.get("/bookings/my-bookings");
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Get booking by ID
export const getBookingById = async(bookingId) => {
    try {
        const res = await axiosInstance.get(`/bookings/${bookingId}`);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Cancel booking
export const cancelBooking = async(bookingId) => {
    try {
        const res = await axiosInstance.put(`/bookings/${bookingId}/cancel`);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Get all bookings (Admin)
export const getAllBookings = async() => {
    try {
        const res = await axiosInstance.get("/bookings/admin/all");
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};
