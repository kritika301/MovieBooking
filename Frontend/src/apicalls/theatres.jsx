import { axiosInstance } from "./index";

// Get all theatres
export const getAllTheatres = async() => {
    try {
        const res = await axiosInstance.get("/theatres");
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Get theatre by ID
export const getTheatreById = async(theatreId) => {
    try {
        const res = await axiosInstance.get(`/theatres/${theatreId}`);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Search theatres by city
export const searchTheatresByCity = async(city) => {
    try {
        const res = await axiosInstance.get(`/theatres/search?city=${city}`);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Add theatre (Admin)
export const addTheatre = async(theatreData) => {
    try {
        const res = await axiosInstance.post("/theatres/add-theatre", theatreData);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Update theatre (Admin)
export const updateTheatre = async(theatreId, theatreData) => {
    try {
        const res = await axiosInstance.put(`/theatres/${theatreId}`, theatreData);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Delete theatre (Admin)
export const deleteTheatre = async(theatreId) => {
    try {
        const res = await axiosInstance.delete(`/theatres/${theatreId}`);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};
