import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,              
        minlength: [2, "Name must be at least 2 characters"]
    },

    email: {
        type: String,
        required: [true,"Email is required"],
        unique: true,
        lowercase: true,
        validate: {      //validate mongoose m built-in option h field k liye jiska use custom validation lagane m use hota h 
            validator: function(value){
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); //regular expression
            },
            message: "Invalid email format"
        }
    },

    password: {
        type: String,
        required: true,
        minlength: [6, "Password must be at least 6 characters"]
    },

    // Additional profile fields
    phone: {
        type: String,
        trim: true,
        default: null
    },

    dateOfBirth: {
        type: Date,
        default: null
    },

    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other', 'Prefer not to say'],
        default: 'Prefer not to say'
    },

    address: {
        street: {
            type: String,
            trim: true
        },
        city: {
            type: String,
            trim: true
        },
        state: {
            type: String,
            trim: true
        },
        zipCode: {
            type: String,
            trim: true
        },
        country: {
            type: String,
            trim: true,
            default: 'India'
        }
    },

    preferences: {
        favoriteGenres: [{
            type: String,
            enum: ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Sci-Fi', 'Thriller', 'Adventure', 'Animation', 'Documentary']
        }],
        preferredLanguage: {
            type: String,
            enum: ['English', 'Hindi', 'Tamil', 'Telugu', 'Malayalam', 'Kannada', 'Bengali', 'Marathi', 'Gujarati', 'Punjabi'],
            default: 'English'
        },
        notificationSettings: {
            emailNotifications: {
                type: Boolean,
                default: true
            },
            smsNotifications: {
                type: Boolean,
                default: false
            },
            promotionalEmails: {
                type: Boolean,
                default: true
            }
        }
    },

    profilePicture: {
        type: String,
        default: null
    },

    bio: {
        type: String,
        trim: true,
        default: null
    },

    isAdmin: {
        type: Boolean,
        required: true,
        default: false,
    },

    isEmailVerified: {
        type: Boolean,
        default: false
    },

    lastLogin: {
        type: Date,
        default: Date.now
    }

}, {
    timestamps: true,
});

const User = mongoose.model("User", userSchema);
export default User;