import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateProfile, changePassword } from "../../apicalls/users";
import { SetUser } from "../../redux/usersSlice";
import { toast } from "react-toastify";
import { ShowLoading, HideLoading } from "../../redux/loadersSlice";

function ProfileEditForm({ onClose, onSuccess, user }) {
    const dispatch = useDispatch();
    const [activeTab, setActiveTab] = useState("personal");
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    
    // Profile form data
    const [profileData, setProfileData] = useState({
        name: user?.name || "",
        email: user?.email || "",
        phone: user?.phone || "",
        dateOfBirth: user?.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : "",
        gender: user?.gender || "Prefer not to say",
        address: {
            street: user?.address?.street || "",
            city: user?.address?.city || "",
            state: user?.address?.state || "",
            zipCode: user?.address?.zipCode || "",
            country: user?.address?.country || "India"
        },
        preferences: {
            favoriteGenres: user?.preferences?.favoriteGenres || [],
            preferredLanguage: user?.preferences?.preferredLanguage || "English",
            notificationSettings: {
                emailNotifications: user?.preferences?.notificationSettings?.emailNotifications ?? true,
                smsNotifications: user?.preferences?.notificationSettings?.smsNotifications ?? false,
                promotionalEmails: user?.preferences?.notificationSettings?.promotionalEmails ?? true
            }
        },
        profilePicture: user?.profilePicture || "",
        bio: user?.bio || ""
    });

    // Debug: Log initial user data
    useEffect(() => {
        console.log("Initial user data:", user);
        console.log("Initial profile data:", profileData);
    }, [user]);

    // Password form data
    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const handleProfileInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            if (parent === 'address') {
                setProfileData(prev => ({
                    ...prev,
                    address: {
                        ...prev.address,
                        [child]: value
                    }
                }));
            } else if (parent === 'preferences') {
                if (child === 'favoriteGenres') {
                    const genres = Array.from(e.target.selectedOptions, option => option.value);
                    setProfileData(prev => ({
                        ...prev,
                        preferences: {
                            ...prev.preferences,
                            favoriteGenres: genres
                        }
                    }));
                } else if (child === 'preferredLanguage') {
                    setProfileData(prev => ({
                        ...prev,
                        preferences: {
                            ...prev.preferences,
                            preferredLanguage: value
                        }
                    }));
                }
            } else if (parent === 'notificationSettings') {
                setProfileData(prev => ({
                    ...prev,
                    preferences: {
                        ...prev.preferences,
                        notificationSettings: {
                            ...prev.preferences.notificationSettings,
                            [child]: checked
                        }
                    }
                }));
            }
        } else {
            setProfileData(prev => ({
                ...prev,
                [name]: type === 'checkbox' ? checked : value
            }));
        }
    };

    const handlePasswordInputChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        
        // Only validate required fields
        if (!profileData.name || profileData.name.trim() === '') {
            toast.error("Name is required");
            return;
        }
        
        if (!profileData.email || profileData.email.trim() === '') {
            toast.error("Email is required");
            return;
        }
        
        try {
            dispatch(ShowLoading());
            
            // Simplified data preparation - only send what's needed
            const submitData = {
                name: profileData.name.trim(),
                email: profileData.email.trim(),
                phone: profileData.phone?.trim() || null,
                dateOfBirth: profileData.dateOfBirth || null,
                gender: profileData.gender,
                profilePicture: profileData.profilePicture?.trim() || null,
                bio: profileData.bio?.trim() || null,
                address: {
                    street: profileData.address.street?.trim() || null,
                    city: profileData.address.city?.trim() || null,
                    state: profileData.address.state?.trim() || null,
                    zipCode: profileData.address.zipCode?.trim() || null,
                    country: profileData.address.country || "India"
                },
                preferences: {
                    favoriteGenres: profileData.preferences.favoriteGenres || [],
                    preferredLanguage: profileData.preferences.preferredLanguage || "English",
                    notificationSettings: {
                        emailNotifications: profileData.preferences.notificationSettings.emailNotifications,
                        smsNotifications: profileData.preferences.notificationSettings.smsNotifications,
                        promotionalEmails: profileData.preferences.notificationSettings.promotionalEmails
                    }
                }
            };
            
            console.log("🔍 Submitting profile data:", JSON.stringify(submitData, null, 2));
            
            const response = await updateProfile(submitData);
            dispatch(HideLoading());
            
            if (response.success) {
                toast.success("Profile updated successfully!");
                dispatch(SetUser(response.data));
                onSuccess && onSuccess(response.data);
                onClose && onClose();
            } else {
                console.error("❌ Profile update failed:", response);
                
                // Show detailed error information
                if (response.errors && response.errors.length > 0) {
                    console.log("📋 Validation errors:", response.errors);
                    response.errors.forEach((error, index) => {
                        console.log(`Error ${index + 1}:`, error);
                        toast.error(`Validation Error: ${error}`);
                    });
                } else {
                    toast.error(response.message || "Failed to update profile");
                }
            }
        } catch (error) {
            dispatch(HideLoading());
            console.error("💥 Profile update error:", error);
            toast.error("Network error. Please try again.");
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error("New passwords do not match");
            return;
        }
        
        if (passwordData.newPassword.length < 6) {
            toast.error("New password must be at least 6 characters long");
            return;
        }
        
        try {
            dispatch(ShowLoading());
            const response = await changePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            dispatch(HideLoading());
            
            if (response.success) {
                toast.success("Password changed successfully!");
                setPasswordData({
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: ""
                });
                setShowPasswordForm(false);
            } else {
                toast.error(response.message || "Failed to change password");
            }
        } catch (error) {
            dispatch(HideLoading());
            toast.error("Failed to change password");
        }
    };

    const genres = ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Sci-Fi', 'Thriller', 'Adventure', 'Animation', 'Documentary'];
    const languages = ['English', 'Hindi', 'Tamil', 'Telugu', 'Malayalam', 'Kannada', 'Bengali', 'Marathi', 'Gujarati', 'Punjabi'];
    const genders = ['Male', 'Female', 'Other', 'Prefer not to say'];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-red-100">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-red-600">Edit Profile</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 text-2xl"
                        >
                            ×
                        </button>
                    </div>
                    <p className="text-gray-600 mt-2">Update your personal information and preferences</p>
                </div>

                {/* Tab Navigation */}
                <div className="flex border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab("personal")}
                        className={`px-6 py-3 font-medium text-sm ${
                            activeTab === "personal"
                                ? "text-red-600 border-b-2 border-red-600"
                                : "text-gray-500 hover:text-gray-700"
                        }`}
                    >
                        Personal Info
                    </button>
                    <button
                        onClick={() => setActiveTab("preferences")}
                        className={`px-6 py-3 font-medium text-sm ${
                            activeTab === "preferences"
                                ? "text-red-600 border-b-2 border-red-600"
                                : "text-gray-500 hover:text-gray-700"
                        }`}
                    >
                        Preferences
                    </button>
                    <button
                        onClick={() => setActiveTab("security")}
                        className={`px-6 py-3 font-medium text-sm ${
                            activeTab === "security"
                                ? "text-red-600 border-b-2 border-red-600"
                                : "text-gray-500 hover:text-gray-700"
                        }`}
                    >
                        Security
                    </button>
                </div>

                <form onSubmit={handleProfileSubmit} className="p-6">
                    {/* Personal Information Tab */}
                    {activeTab === "personal" && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={profileData.name}
                                        onChange={handleProfileInputChange}
                                        className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Email Address *
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={profileData.email}
                                        onChange={handleProfileInputChange}
                                        className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={profileData.phone}
                                        onChange={handleProfileInputChange}
                                        placeholder="+91 9876543210"
                                        className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Date of Birth
                                    </label>
                                    <input
                                        type="date"
                                        name="dateOfBirth"
                                        value={profileData.dateOfBirth}
                                        onChange={handleProfileInputChange}
                                        className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Gender
                                    </label>
                                    <select
                                        name="gender"
                                        value={profileData.gender}
                                        onChange={handleProfileInputChange}
                                        className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                    >
                                        {genders.map(gender => (
                                            <option key={gender} value={gender}>{gender}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Profile Picture URL
                                    </label>
                                    <input
                                        type="url"
                                        name="profilePicture"
                                        value={profileData.profilePicture}
                                        onChange={handleProfileInputChange}
                                        placeholder="https://example.com/profile.jpg"
                                        className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Bio
                                </label>
                                <textarea
                                    name="bio"
                                    value={profileData.bio}
                                    onChange={handleProfileInputChange}
                                    rows={3}
                                    maxLength={500}
                                    placeholder="Tell us about yourself..."
                                    className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                />
                                <p className="text-sm text-gray-500 mt-1">
                                    {profileData.bio.length}/500 characters
                                </p>
                            </div>

                            {/* Address Section */}
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Address Information</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Street Address
                                        </label>
                                        <input
                                            type="text"
                                            name="address.street"
                                            value={profileData.address.street}
                                            onChange={handleProfileInputChange}
                                            className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            City
                                        </label>
                                        <input
                                            type="text"
                                            name="address.city"
                                            value={profileData.address.city}
                                            onChange={handleProfileInputChange}
                                            className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            State
                                        </label>
                                        <input
                                            type="text"
                                            name="address.state"
                                            value={profileData.address.state}
                                            onChange={handleProfileInputChange}
                                            className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            ZIP Code
                                        </label>
                                        <input
                                            type="text"
                                            name="address.zipCode"
                                            value={profileData.address.zipCode}
                                            onChange={handleProfileInputChange}
                                            className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Country
                                        </label>
                                        <input
                                            type="text"
                                            name="address.country"
                                            value={profileData.address.country}
                                            onChange={handleProfileInputChange}
                                            className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Preferences Tab */}
                    {activeTab === "preferences" && (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Favorite Movie Genres
                                </label>
                                <select
                                    name="preferences.favoriteGenres"
                                    value={profileData.preferences.favoriteGenres}
                                    onChange={handleProfileInputChange}
                                    multiple
                                    className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                >
                                    {genres.map(genre => (
                                        <option key={genre} value={genre}>{genre}</option>
                                    ))}
                                </select>
                                <p className="text-sm text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple genres</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Preferred Language
                                </label>
                                <select
                                    name="preferences.preferredLanguage"
                                    value={profileData.preferences.preferredLanguage}
                                    onChange={handleProfileInputChange}
                                    className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                >
                                    {languages.map(language => (
                                        <option key={language} value={language}>{language}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Notification Settings</h3>
                                <div className="space-y-3">
                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            name="preferences.notificationSettings.emailNotifications"
                                            checked={profileData.preferences.notificationSettings.emailNotifications}
                                            onChange={handleProfileInputChange}
                                            className="mr-3 h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                                        />
                                        <span className="text-sm text-gray-700">Email notifications for bookings and updates</span>
                                    </label>
                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            name="preferences.notificationSettings.smsNotifications"
                                            checked={profileData.preferences.notificationSettings.smsNotifications}
                                            onChange={handleProfileInputChange}
                                            className="mr-3 h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                                        />
                                        <span className="text-sm text-gray-700">SMS notifications for important updates</span>
                                    </label>
                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            name="preferences.notificationSettings.promotionalEmails"
                                            checked={profileData.preferences.notificationSettings.promotionalEmails}
                                            onChange={handleProfileInputChange}
                                            className="mr-3 h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                                        />
                                        <span className="text-sm text-gray-700">Promotional emails and offers</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Security Tab */}
                    {activeTab === "security" && (
                        <div className="space-y-6">
                            <div className="bg-red-50 p-4 rounded-lg">
                                <h3 className="text-lg font-semibold text-red-800 mb-2">Change Password</h3>
                                <p className="text-sm text-red-700 mb-4">Update your password to keep your account secure</p>
                                <button
                                    type="button"
                                    onClick={() => setShowPasswordForm(!showPasswordForm)}
                                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
                                >
                                    {showPasswordForm ? "Cancel" : "Change Password"}
                                </button>
                            </div>

                            {showPasswordForm && (
                                <div className="border border-gray-200 rounded-lg p-4">
                                    <form onSubmit={handlePasswordSubmit} className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Current Password
                                            </label>
                                            <input
                                                type="password"
                                                name="currentPassword"
                                                value={passwordData.currentPassword}
                                                onChange={handlePasswordInputChange}
                                                className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                New Password
                                            </label>
                                            <input
                                                type="password"
                                                name="newPassword"
                                                value={passwordData.newPassword}
                                                onChange={handlePasswordInputChange}
                                                className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Confirm New Password
                                            </label>
                                            <input
                                                type="password"
                                                name="confirmPassword"
                                                value={passwordData.confirmPassword}
                                                onChange={handlePasswordInputChange}
                                                className="w-full border-2 border-red-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                                                required
                                            />
                                        </div>
                                        <div className="flex gap-4">
                                            <button
                                                type="submit"
                                                className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
                                            >
                                                Update Password
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowPasswordForm(false)}
                                                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Form Actions */}
                    {activeTab !== "security" && (
                        <div className="flex justify-end gap-4 pt-6 border-t border-red-100">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                            >
                                Update Profile
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}

export default ProfileEditForm;
