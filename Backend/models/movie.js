import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        index: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    duration: {
        type: Number, // duration in minutes
        required: true
    },
    genre: {
        type: [String], // Array of genres
        required: true
    },
    language: {
        type: [String], // Array of languages
        required: true
    },
    releaseDate: {
        type: Date,
        required: true
    },
    poster: {
        type: String, // URL or file path of the poster image
        required: true
    },
    trailer: {
        type: String // YouTube or other video URL
    },
    rating: {
        type: String,
        enum: ['G', 'PG', 'PG-13', 'R', 'NC-17', 'U', 'U/A', 'A'],
        required: true
    },
    director: {
        type: String,
        required: true,
        trim: true
    },
    cast: {
        type: [String], // Array of cast members
        required: true
    },
    year: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['Upcoming', 'Now Showing', 'Ended'],
        default: 'Now Showing'
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Movie = mongoose.model('Movie', movieSchema);

export default Movie;
