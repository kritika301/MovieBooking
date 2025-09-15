import mongoose from 'mongoose';

const theatreSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        index: true
    },
    address: {
        type: String,
        required: true,
        trim: true
    },
    city: {
        type: String,
        required: true,
        trim: true,
        index: true
    },
    state: {
        type: String,
        required: true,
        trim: true
    },
    zip: {
        type: String,
        required: true,
        trim: true,
        validate: {
            validator: function(v) {
                return /^\d{6}$/.test(v); // Indian PIN code format
            },
            message: "ZIP code must be 6 digits"
        }
    },
    phone: {
        type: String,
        required: true,
        trim: true,
        validate: {
            validator: function(v) {
                return /^[6-9]\d{9}$/.test(v); // Indian mobile number format
            },
            message: "Phone number must be a valid 10-digit Indian mobile number"
        }
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        validate: {
            validator: function(v) {
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
            },
            message: "Invalid email format"
        }
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amenities: {
        type: [String],
        enum: ['Parking', 'Food Court', 'Wheelchair Access', '3D Glasses', 'IMAX', 'Dolby Sound', 'Recliner Seats', 'Online Booking'],
        default: []
    },
    totalScreens: {
        type: Number,
        required: true,
        min: [1, "Theatre must have at least 1 screen"],
        max: [20, "Theatre cannot have more than 20 screens"]
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive', 'Maintenance', 'Closed'],
        default: 'Active'
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Theatre = mongoose.model('Theatre', theatreSchema);
export default Theatre;
