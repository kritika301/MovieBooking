import Booking from "../models/booking.js";
import Showtime from "../models/showtime.js";
import Movie from "../models/movie.js";
import Theatre from "../models/theatre.js";

// Create a new booking
export const createBooking = async(req, res)=>{
   try{
    const { showtimeId, seats, totalAmount } = req.body;
    const userId = req.user.id;
    
    console.log("Creating booking with data:", { showtimeId, seats, totalAmount, userId });

    // Validate required fields
    if (!showtimeId || !seats || !Array.isArray(seats) || seats.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Showtime ID and seats are required"
        });
    }

    // Check if showtime exists and has available seats
    const showtime = await Showtime.findById(showtimeId);
    if(!showtime){
        return res.status(404).json({
            success: false,
            message: "Showtime not found"
        });
    }

    // Validate seat data structure
    for (let i = 0; i < seats.length; i++) {
        const seat = seats[i];
        if (!seat.seatNumber || !seat.seatType) {
            return res.status(400).json({
                success: false,
                message: `Seat ${i + 1} is missing required fields (seatNumber, seatType)`
            });
        }
    }

    // Check if requested seats are available
    const requestedSeatNumbers = seats.map(seat => seat.seatNumber);
    const alreadyBookedSeats = requestedSeatNumbers.filter(seatNumber => 
        showtime.bookedSeats.includes(seatNumber)
    );

    if(alreadyBookedSeats.length > 0){
        return res.status(400).json({
            success: false,
            message: `Seats ${alreadyBookedSeats.join(', ')} are already booked`
        });
    }

    if(showtime.availableSeats < seats.length){
        return res.status(400).json({
            success: false,
            message: "Not enough seats available"
        });
    }

    // Calculate seat prices and total
    const seatsWithPrices = seats.map(seat => {
        const basePrice = showtime.price;
        const multiplier = seat.seatType === 'Premium' ? 1.5 : seat.seatType === 'VIP' ? 2.0 : 1.0;
        const seatPrice = Math.round(basePrice * multiplier);
        return {
            ...seat,
            price: seatPrice
        };
    });

    const calculatedTotal = seatsWithPrices.reduce((total, seat) => total + seat.price, 0);

    // Generate booking reference
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    const bookingReference = `BK${timestamp}${random}`.toUpperCase();

    // Create booking
    const booking = new Booking({
        user: userId,
        showtime: showtimeId,
        movie: showtime.movie,
        theatre: showtime.theatre,
        seats: seatsWithPrices,
        totalAmount: calculatedTotal,
        showDate: showtime.showDate,
        showTime: showtime.showTime,
        paymentStatus: 'Completed',
        bookingReference: bookingReference
    });

    console.log("Saving booking to database:", booking);
    console.log("Booking reference before save:", booking.bookingReference);
    
    try {
        await booking.save();
        console.log("Booking saved successfully with ID:", booking._id);
        console.log("Booking reference after save:", booking.bookingReference);
    } catch (saveError) {
        console.error("Error saving booking:", saveError);
        console.error("Validation errors:", saveError.errors);
        throw saveError;
    }

    // Update showtime with booked seats
    showtime.bookedSeats.push(...requestedSeatNumbers);
    showtime.availableSeats -= seats.length;
    if(showtime.availableSeats === 0){
        showtime.status = 'Full';
    }
    await showtime.save();

    console.log("Booking created successfully, sending response");
    res.status(201).json({
        success: true,
        message: "Booking created successfully",
        data: booking
    });
   }
   catch(err){
    console.error("Error creating booking:", err);
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Get user's bookings
export const getUserBookings = async(req, res)=>{
   try{
    const userId = req.user.id;
    const bookings = await Booking.find({ user: userId })
        .populate('movie', 'title poster')
        .populate('theatre', 'name location')
        .populate('showtime', 'showDate showTime price')
        .sort({ bookingDate: -1 });

    res.status(200).json({
        success: true,
        message: "Bookings fetched successfully",
        data: bookings
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Get booking by ID
export const getBookingById = async(req, res)=>{
   try{
    const booking = await Booking.findById(req.params.id)
        .populate('movie', 'title poster description')
        .populate('theatre', 'name location address')
        .populate('showtime', 'showDate showTime price screen');

    if(!booking){
        return res.status(404).json({
            success: false,
            message: "Booking not found"
        });
    }

    res.status(200).json({
        success: true,
        message: "Booking fetched successfully",
        data: booking
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Cancel booking
export const cancelBooking = async(req, res)=>{
   try{
    const booking = await Booking.findById(req.params.id);
    if(!booking){
        return res.status(404).json({
            success: false,
            message: "Booking not found"
        });
    }

    if(booking.status === 'Cancelled'){
        return res.status(400).json({
            success: false,
            message: "Booking is already cancelled"
        });
    }

    // Update booking status
    booking.status = 'Cancelled';
    booking.paymentStatus = 'Refunded';
    await booking.save();

    // Update showtime available seats
    const showtime = await Showtime.findById(booking.showtime);
    const cancelledSeatNumbers = booking.seats.map(seat => seat.seatNumber);
    
    // Remove cancelled seats from bookedSeats array
    showtime.bookedSeats = showtime.bookedSeats.filter(seatNumber => 
        !cancelledSeatNumbers.includes(seatNumber)
    );
    
    showtime.availableSeats += booking.seats.length;
    showtime.status = 'Active';
    await showtime.save();

    res.status(200).json({
        success: true,
        message: "Booking cancelled successfully"
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Get all bookings (Admin)
export const getAllBookings = async(req, res)=>{
   try{
    const bookings = await Booking.find()
        .populate('user', 'name email')
        .populate('movie', 'title poster')
        .populate('theatre', 'name location')
        .populate('showtime', 'showDate showTime price')
        .sort({ bookingDate: -1 });

    res.status(200).json({
        success: true,
        message: "All bookings fetched successfully",
        data: bookings
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};
