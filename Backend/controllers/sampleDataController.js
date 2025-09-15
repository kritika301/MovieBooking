import Movie from "../models/movie.js";
import Theatre from "../models/theatre.js";
import Showtime from "../models/showtime.js";
import User from "../models/user.js";

// Create comprehensive sample data for testing
export const createSampleData = async (req, res) => {
    try {
        console.log("Creating sample data...");

        // 1. Create sample movies
        const sampleMovies = [
            {
                title: "Avengers: Endgame",
                description: "After the devastating events of Avengers: Infinity War, the universe is in ruins. With the help of remaining allies, the Avengers assemble once more to reverse Thanos' actions and restore balance to the universe.",
                genre: ["Action", "Adventure", "Drama"],
                duration: 181,
                releaseDate: new Date("2019-04-26"),
                poster: "https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pBxih.jpg",
                language: ["English"],
                rating: "PG-13",
                director: "Anthony Russo, Joe Russo",
                cast: ["Robert Downey Jr.", "Chris Evans", "Mark Ruffalo", "Chris Hemsworth"],
                year: 2019,
                trailer: "https://www.youtube.com/watch?v=TcMBFSGVi1c"
            },
            {
                title: "Spider-Man: No Way Home",
                description: "With Spider-Man's identity now revealed, Peter asks Doctor Strange for help. When a spell goes wrong, dangerous foes from other worlds start to appear, forcing Peter to discover what it truly means to be Spider-Man.",
                genre: ["Action", "Adventure", "Fantasy"],
                duration: 148,
                releaseDate: new Date("2021-12-17"),
                poster: "https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg",
                language: ["English"],
                rating: "PG-13",
                director: "Jon Watts",
                cast: ["Tom Holland", "Zendaya", "Benedict Cumberbatch", "Jacob Batalon"],
                year: 2021,
                trailer: "https://www.youtube.com/watch?v=JfVOs4VSpmA"
            },
            {
                title: "The Batman",
                description: "When a sadistic serial killer begins murdering key political figures in Gotham, Batman is forced to investigate the city's hidden corruption and question his family's involvement.",
                genre: ["Action", "Crime", "Drama"],
                duration: 176,
                releaseDate: new Date("2022-03-04"),
                poster: "https://image.tmdb.org/t/p/w500/b0PlSFdDwbyK0cf5RxwDpaOJQvQ.jpg",
                language: ["English"],
                rating: "PG-13",
                director: "Matt Reeves",
                cast: ["Robert Pattinson", "Zoë Kravitz", "Paul Dano", "Jeffrey Wright"],
                year: 2022,
                trailer: "https://www.youtube.com/watch?v=mqqft2x_Aa4"
            },
            {
                title: "Top Gun: Maverick",
                description: "After thirty years, Maverick is still pushing the envelope as a top naval aviator, but must confront ghosts of his past when he leads TOP GUN's elite graduates on a mission that demands the ultimate sacrifice from those chosen to fly it.",
                genre: ["Action", "Drama"],
                duration: 131,
                releaseDate: new Date("2022-05-27"),
                poster: "https://image.tmdb.org/t/p/w500/62HCnUTziuWtnh6oqUqjI2LTcv6.jpg",
                language: ["English"],
                rating: "PG-13",
                director: "Joseph Kosinski",
                cast: ["Tom Cruise", "Miles Teller", "Jennifer Connelly", "Jon Hamm"],
                year: 2022,
                trailer: "https://www.youtube.com/watch?v=qSqVVswa420"
            },
            {
                title: "Dune",
                description: "Paul Atreides, a brilliant and gifted young man born into a great destiny beyond his understanding, must travel to the most dangerous planet in the universe to ensure the future of his family and his people.",
                genre: ["Sci-Fi", "Adventure", "Drama"],
                duration: 155,
                releaseDate: new Date("2021-10-22"),
                poster: "https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg",
                language: ["English"],
                rating: "PG-13",
                director: "Denis Villeneuve",
                cast: ["Timothée Chalamet", "Rebecca Ferguson", "Oscar Isaac", "Josh Brolin"],
                year: 2021,
                trailer: "https://www.youtube.com/watch?v=n9xhJrPXop4"
            }
        ];

        // 2. Create sample theatres
        const sampleTheatres = [
            {
                name: "PVR Cinemas",
                address: "123 MG Road, Koramangala",
                city: "Bangalore",
                state: "Karnataka",
                zip: "560034",
                phone: "+91-80-12345678",
                email: "bangalore@pvr.com",
                status: "Active"
            },
            {
                name: "INOX Leisure",
                address: "456 Brigade Road, MG Road",
                city: "Bangalore",
                state: "Karnataka",
                zip: "560001",
                phone: "+91-80-87654321",
                email: "brigade@inox.com",
                status: "Active"
            },
            {
                name: "Cinepolis",
                address: "789 Whitefield Main Road",
                city: "Bangalore",
                state: "Karnataka",
                zip: "560066",
                phone: "+91-80-11223344",
                email: "whitefield@cinepolis.com",
                status: "Active"
            },
            {
                name: "PVR Cinemas",
                address: "321 Linking Road, Bandra",
                city: "Mumbai",
                state: "Maharashtra",
                zip: "400050",
                phone: "+91-22-99887766",
                email: "mumbai@pvr.com",
                status: "Active"
            },
            {
                name: "INOX Megaplex",
                address: "654 Connaught Place",
                city: "Delhi",
                state: "Delhi",
                zip: "110001",
                phone: "+91-11-55443322",
                email: "delhi@inox.com",
                status: "Active"
            }
        ];

        // 3. Create movies and theatres
        const createdMovies = [];
        const createdTheatres = [];

        for (const movieData of sampleMovies) {
            const existingMovie = await Movie.findOne({ title: movieData.title });
            if (!existingMovie) {
                const movie = new Movie(movieData);
                await movie.save();
                createdMovies.push(movie);
                console.log(`Created movie: ${movie.title}`);
            } else {
                createdMovies.push(existingMovie);
                console.log(`Movie already exists: ${existingMovie.title}`);
            }
        }

        // Get first admin user or create one for sample data
        let adminUser = await User.findOne({ isAdmin: true });
        if (!adminUser) {
            adminUser = new User({
                name: "Admin User",
                email: "admin@moviehub.com",
                password: "$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password
                isAdmin: true
            });
            await adminUser.save();
            console.log("Created admin user for sample data");
        }

        for (const theatreData of sampleTheatres) {
            const existingTheatre = await Theatre.findOne({ 
                name: theatreData.name, 
                city: theatreData.city 
            });
            if (!existingTheatre) {
                const theatre = new Theatre({
                    ...theatreData,
                    owner: adminUser._id,
                    totalScreens: 5,
                    amenities: ['Parking', 'Food Court', 'Wheelchair Access', 'Online Booking']
                });
                await theatre.save();
                createdTheatres.push(theatre);
                console.log(`Created theatre: ${theatre.name} - ${theatre.city}`);
            } else {
                createdTheatres.push(existingTheatre);
                console.log(`Theatre already exists: ${existingTheatre.name} - ${existingTheatre.city}`);
            }
        }

        // 4. Create sample showtimes
        const showTimes = ["10:00", "14:30", "18:00", "21:30"];
        const screenTypes = ["2D", "3D", "IMAX", "4DX"];
        const prices = [250, 300, 350, 400];
        let createdShowtimes = 0;

        // Clear existing showtimes first
        await Showtime.deleteMany({});
        console.log("Cleared existing showtimes");

        for (let i = 0; i < createdMovies.length; i++) {
            for (let j = 0; j < createdTheatres.length; j++) {
                // Create 3-4 showtimes per movie-theatre combination
                const numShowtimes = 4;
                
                for (let k = 0; k < numShowtimes; k++) {
                    // Create showtimes for today and next 6 days
                    const showDate = new Date();
                    showDate.setDate(showDate.getDate() + k);
                    showDate.setHours(0, 0, 0, 0); // Reset time to start of day
                    
                    const showtimeData = {
                        movie: createdMovies[i]._id,
                        theatre: createdTheatres[j]._id,
                        screen: {
                            screenNumber: (k % 3) + 1,
                            screenType: screenTypes[k % screenTypes.length]
                        },
                        showDate: showDate,
                        showTime: showTimes[k % showTimes.length],
                        price: prices[k % prices.length],
                        totalSeats: 120,
                        availableSeats: 120, // All seats start as vacant
                        status: "Active"
                    };

                    try {
                        const showtime = new Showtime(showtimeData);
                        await showtime.save();
                        createdShowtimes++;
                        console.log(`Created showtime: ${createdMovies[i].title} at ${createdTheatres[j].name} - ${showtimeData.showDate.toDateString()} ${showtimeData.showTime}`);
                    } catch (error) {
                        console.error(`Error creating showtime for ${createdMovies[i].title}:`, error);
                    }
                }
            }
        }

        res.status(200).json({
            success: true,
            message: "Sample data created successfully",
            data: {
                movies: createdMovies.length,
                theatres: createdTheatres.length,
                showtimes: createdShowtimes,
                details: {
                    movies: createdMovies.map(m => m.title),
                    theatres: createdTheatres.map(t => `${t.name} - ${t.city}`),
                    totalShowtimes: createdShowtimes
                }
            }
        });

    } catch (error) {
        console.error("Error creating sample data:", error);
        res.status(500).json({
            success: false,
            message: "Failed to create sample data",
            error: error.message
        });
    }
};

// Create showtimes for a specific movie
export const createShowtimesForMovie = async (req, res) => {
    try {
        const { movieId } = req.params;
        
        // Find the movie
        const movie = await Movie.findById(movieId);
        if (!movie) {
            return res.status(404).json({
                success: false,
                message: "Movie not found"
            });
        }

        // Get all theatres
        const theatres = await Theatre.find({ status: "Active" });
        if (theatres.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No active theatres found"
            });
        }

        const showTimes = ["10:00", "14:30", "18:00", "21:30"];
        const screenTypes = ["2D", "3D", "IMAX", "4DX"];
        const prices = [250, 300, 350, 400];
        let createdShowtimes = 0;

        for (let i = 0; i < theatres.length; i++) {
            for (let j = 0; j < 4; j++) {
                const showDate = new Date();
                showDate.setDate(showDate.getDate() + j);
                showDate.setHours(0, 0, 0, 0);
                
                const showtimeData = {
                    movie: movieId,
                    theatre: theatres[i]._id,
                    screen: {
                        screenNumber: (j % 3) + 1,
                        screenType: screenTypes[j % screenTypes.length]
                    },
                    showDate: showDate,
                    showTime: showTimes[j % showTimes.length],
                    price: prices[j % prices.length],
                    totalSeats: 120,
                    availableSeats: 120, // All seats start as vacant
                    status: "Active"
                };

                try {
                    const showtime = new Showtime(showtimeData);
                    await showtime.save();
                    createdShowtimes++;
                    console.log(`Created showtime for ${movie.title} at ${theatres[i].name} - ${showtimeData.showDate.toDateString()} ${showtimeData.showTime}`);
                } catch (error) {
                    console.error(`Error creating showtime:`, error);
                }
            }
        }

        res.status(200).json({
            success: true,
            message: `Created ${createdShowtimes} showtimes for ${movie.title}`,
            data: { createdShowtimes }
        });

    } catch (error) {
        console.error("Error creating showtimes for movie:", error);
        res.status(500).json({
            success: false,
            message: "Failed to create showtimes for movie",
            error: error.message
        });
    }
};

// Clear all sample data
export const clearSampleData = async (req, res) => {
    try {
        await Showtime.deleteMany({});
        await Movie.deleteMany({});
        await Theatre.deleteMany({});
        
        res.status(200).json({
            success: true,
            message: "All sample data cleared successfully"
        });
    } catch (error) {
        console.error("Error clearing sample data:", error);
        res.status(500).json({
            success: false,
            message: "Failed to clear sample data",
            error: error.message
        });
    }
};
