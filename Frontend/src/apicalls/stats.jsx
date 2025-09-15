import { axiosInstance } from "./index";

// Get dashboard statistics (Admin)
export const getDashboardStats = async () => {
    try {
        const res = await axiosInstance.get("/stats/dashboard");
        return res.data;
    } catch (err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Get user statistics
export const getUserStats = async () => {
    try {
        const res = await axiosInstance.get("/stats/user");
        return res.data;
    } catch (err) {
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};
