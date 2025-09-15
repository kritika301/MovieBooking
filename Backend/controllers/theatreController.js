import Theatre from "../models/theatre.js";

// Add a new theatre
export const addTheatre = async(req, res)=>{
   try{
    // Add owner from authenticated user
    const theatreData = {
        ...req.body,
        owner: req.user.id
    };
    
    const theatre = new Theatre(theatreData);
    await theatre.save();
    res.status(201).json({
        success: true,
        message: "Theatre added successfully",
        data: theatre
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Get all theatres
export const getAllTheatres = async(req, res)=>{
   try{
    const theatres = await Theatre.find().sort({ createdAt: -1 });
    res.status(200).json({
        success: true,
        message: "Theatres fetched successfully",
        data: theatres
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Get theatre by ID
export const getTheatreById = async(req, res)=>{
   try{
    const theatre = await Theatre.findById(req.params.id);
    if(!theatre){
        return res.status(404).json({
            success: false,
            message: "Theatre not found"
        });
    }
    res.status(200).json({
        success: true,
        message: "Theatre fetched successfully",
        data: theatre
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Update theatre
export const updateTheatre = async(req, res)=>{
   try{
    const theatre = await Theatre.findByIdAndUpdate(
        req.params.id, 
        req.body, 
        { new: true, runValidators: true }
    );
    if(!theatre){
        return res.status(404).json({
            success: false,
            message: "Theatre not found"
        });
    }
    res.status(200).json({
        success: true,
        message: "Theatre updated successfully",
        data: theatre
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Delete theatre
export const deleteTheatre = async(req, res)=>{
   try{
    const theatre = await Theatre.findByIdAndDelete(req.params.id);
    if(!theatre){
        return res.status(404).json({
            success: false,
            message: "Theatre not found"
        });
    }
    res.status(200).json({
        success: true,
        message: "Theatre deleted successfully"
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};

// Search theatres by city
export const searchTheatresByCity = async(req, res)=>{
   try{
    const { city } = req.query;
    const theatres = await Theatre.find({ 
        city: { $regex: city, $options: 'i' },
        status: 'Active'
    }).sort({ name: 1 });
    
    res.status(200).json({
        success: true,
        message: "Theatres fetched successfully",
        data: theatres
    });
   }
   catch(err){
    res.status(500).json({
        success: false,
        message: err.message,
    });
   }
};
