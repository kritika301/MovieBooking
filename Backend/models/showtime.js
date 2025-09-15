import mongoose from 'mongoose';

const showtimeSchema = new mongoose.Schema({
    movie: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Movie',
        required: true,
        index: true
    },
    theatre: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Theatre',
        required: true,
        index: true
    },
    screen: {
        screenNumber: {
            type: Number,
            required: true,
            min: [1, "Screen number must be at least 1"],
            max: [20, "Screen number cannot exceed 20"]
        },
        screenType: {
            type: String,
            enum: ['2D', '3D', 'IMAX', '4DX', 'Dolby'],
            default: '2D'
        }
    },
    showDate: {
        type: Date,
        required: true,
        index: true,
        validate: {
            validator: function(v) {
                return v >= new Date().setHours(0, 0, 0, 0); // Cannot be in the past
            },
            message: "Show date cannot be in the past"
        }
    },
    showTime: {
        type: String,
        required: true, // Format: "14:30" for 2:30 PM
        validate: {
            validator: function(v) {
                return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v);
            },
            message: "Show time must be in HH:MM format"
        }
    },
    price: {
        type: Number,
        required: true,
        min: [50, "Price must be at least ₹50"],
        max: [5000, "Price cannot exceed ₹5000"]
    },
    availableSeats: {
        type: Number,
        required: true,
        min: [0, "Available seats cannot be negative"],
        validate: {
            validator: function(v) {
                return v <= this.totalSeats;
            },
            message: "Available seats cannot exceed total seats"
        }
    },
    totalSeats: {
        type: Number,
        required: true,
        min: [20, "Total seats must be at least 20"],
        max: [500, "Total seats cannot exceed 500"]
    },
    bookedSeats: {
        type: [String], // Array of seat numbers that are booked
        default: []
    },
    status: {
        type: String,
        enum: ['Active', 'Cancelled', 'Full', 'Completed'],
        default: 'Active'
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Compound index for efficient queries
showtimeSchema.index({ movie: 1, theatre: 1, showDate: 1, showTime: 1 });
showtimeSchema.index({ showDate: 1, status: 1 });
showtimeSchema.index({ theatre: 1, showDate: 1 });

const Showtime = mongoose.model('Showtime', showtimeSchema);
export default Showtime;
