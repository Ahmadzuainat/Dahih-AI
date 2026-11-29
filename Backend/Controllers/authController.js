import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

// Generate JWT token
// id = user._id the longin or register 
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });
};


export const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        success: false,
        error: "Email already exists",
        statusCode: 400
      });
    }

    // Create new user
    const user = await User.create({
      username,
      email,
      // he will make hashing for the password before saving to the database on the userModel.js file using the pre save 
      password
    });

    // Create token
    const token = generateToken(user._id);

    // Send response
    res.status(201).json({
      success: true,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        createdAt: user.createdAt
      },
      token,
      message: "User registered successfully"
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
 try {
    const { email, password } = req.body;
 
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Please provide email and password",
        statusCode: 400
      });
    }
    // Check for user
    // we need to select the password field because in the userModel.js file we set select: false for the password field,
const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Invalid  no user with this email",
        statusCode: 401
      });
    }

    // Check password
    // that function matchPassword is defined in the userModel.js file as a method of the user schema
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: "email or password is incorrect",
        statusCode: 401
      });
    }

    // Generate token
    const token = generateToken(user._id);

    // Send response
    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        createdAt: user.createdAt
      },
      token,
      message: "User logged in successfully"
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private you need to send the token in the header as Bearer token
export const getProfile = async (req, res, next) => {
 try {
  // we get req.user._id from the protect middleware which is called before this controller function, and it decodes the token and gets the user id from it
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
        statusCode: 404
      });
    }
    res.status(200).json({
      success: true,
      data:
        {
          _id: user._id,
          username: user.username,
          email: user.email,
          profileImage: user.profileImage,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        },
      message: "User profile fetched successfully"
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req, res, next) => {
 try{
   const { username, email , profileImage } = req.body;
      // we get req.user._id from the protect middleware which is called before this controller function, and it decodes the token and gets the user id from it
   const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
        statusCode: 404
      });
    }
    // if user send new data for username, email or profileImage we update it, if not we keep the old data
   if (username) user.username = username;
   if (email) user.email = email;
   if (profileImage) user.profileImage = profileImage;

   await user.save();

   res.status(200).json({
     success: true,
     data: {
       _id: user._id,
       username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
     },
     message: "User profile updated successfully"
   });

 }catch (error) {
    next(error);
 };
}
// @desc    Change password
// @route   POST /api/auth/change-password
// @access  Private
export const changePassword = async (req, res, next) => {
 try {
  const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: "Please provide current and new password",
        statusCode: 400
      });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
        statusCode: 404
      });
    }

    // Check if current password matches
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: "Current password is incorrect",
        statusCode: 401
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();   

    res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });
  } catch (error) {
    next(error);
  }
};