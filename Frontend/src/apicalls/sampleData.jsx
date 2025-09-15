import { axiosInstance } from "./index";

// Create sample data
export const createSampleData = async() => {
    try {
        const res = await axiosInstance.post("/sample-data/create");
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Clear sample data
export const clearSampleData = async() => {
    try {
        const res = await axiosInstance.delete("/sample-data/clear");
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Create showtimes for a specific movie
export const createShowtimesForMovie = async(movieId) => {
    try {
        const res = await axiosInstance.post(`/sample-data/movie/${movieId}/showtimes`);
        return res.data;
    } catch(err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};
