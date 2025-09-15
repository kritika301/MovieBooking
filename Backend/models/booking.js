import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    showtime: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Showtime',
        required: true,
        index: true
    },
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
    seats: [{
        seatNumber: {
            type: String,
            required: true
        },
        seatType: {
            type: String,
            enum: ['Regular', 'Premium', 'VIP'],
            default: 'Regular'
        },
        price: {
            type: Number,
            required: true,
            min: [0, "Seat price cannot be negative"]
        }
    }],
    totalAmount: {
        type: Number,
        required: true,
        min: [0, "Total amount cannot be negative"]
    },
    bookingDate: {
        type: Date,
        default: Date.now,
        index: true
    },
    showDate: {
        type: Date,
        required: true,
        index: true
    },
    showTime: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Confirmed', 'Cancelled', 'Completed', 'No Show'],
        default: 'Confirmed',
        index: true
    },
    paymentStatus: {
        type: String,
        enum: ['Pending', 'Completed', 'Failed', 'Refunded', 'Partially Refunded'],
        default: 'Pending',
        index: true
    },
    paymentId: {
        type: String,
        default: null,
        index: true
    },
    paymentMethod: {
        type: String,
        enum: ['Credit Card', 'Debit Card', 'Net Banking', 'UPI', 'Wallet', 'Cash'],
        default: 'Credit Card'
    },
    bookingReference: {
        type: String,
        unique: true,
        required: false
    },
    cancellationReason: {
        type: String,
        trim: true
    },
    cancelledAt: {
        type: Date
    },
    refundAmount: {
        type: Number,
        default: 0,
        min: [0, "Refund amount cannot be negative"]
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Compound indexes for efficient queries
bookingSchema.index({ user: 1, status: 1 });
bookingSchema.index({ showDate: 1, status: 1 });
bookingSchema.index({ theatre: 1, showDate: 1 });
bookingSchema.index({ bookingReference: 1 });

// Pre-save middleware to generate booking reference
bookingSchema.pre('save', function(next) {
    // Always generate a booking reference if it doesn't exist
    if (!this.bookingReference) {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        this.bookingReference = `BK${timestamp}${random}`.toUpperCase();
    }
    next();
});

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
