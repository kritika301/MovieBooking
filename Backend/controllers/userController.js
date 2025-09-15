import User from "../models/user.js";
import bcrypt from "bcrypt";
import { generateToken } from "../config/token.js";
import { OAuth2Client } from "google-auth-library";


//------------------- SIGNUP / REGISTER ------------------
export const register = async(req, res)=>{
   try{
    const {name, email, password} = req.body;
    if(!name || !email || !password){
        return res.status(400).json({ 
          success: false,
          message: "All fields are required" });
    }

    //check if user already exists
    const user = await User.findOne({email});
    if(user){
        return res.status(409).json({ 
          success: false,
          // Duplicate email error (shown to user in a popup on the client)
          message: "User already exists, please use another email." 
        });
    }

    // hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);  //incrypt kr rhe h
    req.body.password = hashedPassword;

     //create the user
     const newUser = new User(req.body);
     await newUser.save();

      //token genreate kr rha h  authtication ka kaam kregi
    const token =  generateToken({id: newUser._id})
  
     res.status(201).json({
        success: true,
        message: "User registered successfully!",
        token
     });
   }
   catch(err){
      
        console.error("Error in Register:", err.message);
        res.status(500).send({
        success: false,
        message: "Internal Server Error" 
      });
   }
};


//------------------- SIGN-IN  / LOGIN -------------------
export const login = async(req, res)=>{
    try{
          const{email, password} = req.body;
          if(!email || !password){
          return res.status(400).json({
          success: false,  
          message: "All fields are required"
        });
      };

      //check if user exists
      const user = await User.findOne({ email });
      if(!user){
      // Use a generic message for security and to match UI requirement
      return res.status(401).json({
        success: false, 
        message: "Invalid Email , please try again."
      });
     };

     //check if password is correct
     const isMatch = await bcrypt.compare(password, user.password);
     if(!isMatch) {
      return res.status(401).json({
        success: false, 
        message: "Invalid  Password, please try again."
      });
     } 

     //create and assign a token
     const token = generateToken({id: user._id});

      return res.status(200).json({
      success: true,
      message: "Login successful", 
      user,
      data: token
  });

  }
    catch(err){
         console.error("Error in Login:", err.message);
         res.status(500).json({
          success: false, 
          message: "Internal Server Error" 
        });
    }
};

//get user details by id 
export const getCurrentUser = async(req, res)=>{
  try{
  // The auth middleware attaches the decoded user id to req.user
  const user = await User.findById(req.user.id).select('-password');
  if(!user){
     return res.status(404).json({ 
      success: false,
      message: "User not found" });
  }
 
  res.status(200).send({
    success: true,
    message: "User details fetched successfully!",
    data: user,
  });

  }
  catch(err){
        
        console.error("Error in Login:", err.message);
        res.status(500).send({
        success: false,  
        message: "Internal Server Error" });
  }
};


// ------------------- UPDATE USER PROFILE -------------------
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const updateData = req.body;

    console.log("🔍 Received update data:", JSON.stringify(updateData, null, 2));

    // Remove sensitive fields that shouldn't be updated via this endpoint
    delete updateData.password;
    delete updateData.isAdmin;
    delete updateData.isEmailVerified;
    delete updateData.createdAt;
    delete updateData.updatedAt;

    // Clean up empty strings and convert to null for optional fields
    if (updateData.phone === '') updateData.phone = null;
    if (updateData.profilePicture === '') updateData.profilePicture = null;
    if (updateData.bio === '') updateData.bio = null;
    if (updateData.dateOfBirth === '') updateData.dateOfBirth = null;

    // Clean up address object
    if (updateData.address) {
      Object.keys(updateData.address).forEach(key => {
        if (updateData.address[key] === '') {
          updateData.address[key] = null;
        }
      });
    }

    // If email is being updated, check if it's already taken by another user
    if (updateData.email) {
      const existingUser = await User.findOne({ 
        email: updateData.email, 
        _id: { $ne: userId } 
      });
      if (existingUser) {
        console.log("❌ Email already exists:", updateData.email);
        return res.status(409).json({
          success: false,
          message: "Email already exists. Please use a different email."
        });
      }
    }

    console.log("✅ Cleaned update data:", JSON.stringify(updateData, null, 2));

    // Update the user profile with minimal validation
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: false } // Disable validators for now
    ).select('-password');

    if (!updatedUser) {
      console.log("❌ User not found:", userId);
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    console.log("✅ Profile updated successfully:", updatedUser._id);
    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser
    });

  } catch (err) {
    console.error("💥 Error in Update Profile:", err);
    console.error("Error details:", {
      name: err.name,
      message: err.message,
      stack: err.stack
    });
    
    // Handle validation errors with detailed info
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(error => ({
        field: error.path,
        message: error.message,
        value: error.value
      }));
      console.log("📋 Validation errors:", errors);
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.map(e => `${e.field}: ${e.message}`)
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal Server Error"
    });
  }
};

// ------------------- CHANGE PASSWORD -------------------
export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required"
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters long"
      });
    }

    // Get user with password
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect"
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedNewPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    await User.findByIdAndUpdate(userId, { password: hashedNewPassword });

    res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });

  } catch (err) {
    console.error("Error in Change Password:", err.message);
    res.status(500).json({
      success: false,
      message: "Internal Server Error"
    });
  }
};

// ------------------- GOOGLE LOGIN -------------------
// Verifies Google ID token from client, finds/creates a user, and returns our JWT
export const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body; // Google ID token (JWT) from client
    if (!credential) {
      return res.status(400).json({ success: false, message: "Missing Google credential" });
    }

    // Verify ID token using Google Auth Library
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();

    const email = payload?.email;
    const name = payload?.name || email?.split("@")[0] || "User";
    if (!email) {
      return res.status(400).json({ success: false, message: "Google account email not found" });
    }

    // Find existing user by email
    let user = await User.findOne({ email });
    if (!user) {
      // Create a random password to satisfy schema requirements
      const randomPassword = Math.random().toString(36).slice(-12);
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(randomPassword, salt);

      user = new User({ name, email, password: hashedPassword });
      await user.save();
    }

    // Issue our JWT
    const token = generateToken({ id: user._id });
    return res.status(200).json({ success: true, message: "Login successful", data: token, user: { name: user.name, email: user.email } });
  } catch (err) {
    console.error("Error in Google Login:", err?.message);
    return res.status(500).json({ success: false, message: "Failed to login with Google" });
  }
};

 