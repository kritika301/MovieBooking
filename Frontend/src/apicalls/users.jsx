
import { axiosInstance } from "./index";

//Register a new user
export const RegisterUser = async(payload)=>{
    try{
        const res = await axiosInstance.post("/users/register", payload );
        // API success response
        return res.data;   // return data 
    }
    catch(err){
        // Normalize error shape for the UI popup handler
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

//Login a new user
export const LoginUser = async(payload)=>{
    try{
         const res = await axiosInstance.post("/users/login", payload);
         return res.data;
    }
    catch(err){
         // Normalize error response (fix typo err.res -> err.response)
         const message = err?.response?.data?.message || err?.message || "Request failed";
         return { success: false, message };
    }
};


//Get current user
export const getCurrentUser = async()=>{
    try{
        const res = await axiosInstance.get("/users/getUser");
        return res.data;
    }
    catch(err){
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Google Login
// Sends the Google ID token (credential) to backend which returns our JWT
export const LoginWithGoogle = async(credential)=>{
    try{
        const res = await axiosInstance.post("/users/google-login", { credential });
        return res.data;
    }
    catch(err){
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Update user profile
export const updateProfile = async(profileData)=>{
    try{
        const res = await axiosInstance.put("/users/update-profile", profileData);
        return res.data;
    }
    catch(err){
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

// Change password
export const changePassword = async(passwordData)=>{
    try{
        const res = await axiosInstance.put("/users/change-password", passwordData);
        return res.data;
    }
    catch(err){
        const message = err?.response?.data?.message || err?.message || "Request failed";
        return { success: false, message };
    }
};

