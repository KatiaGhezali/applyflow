import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Generate JWT
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// Register a new user
export const register = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide your name, email, and password.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = generateToken(user._id.toString());

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        preferences: user.preferences,
      },
    });
  } catch (error) {
    console.error("Registration error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error during registration.",
    });
  }
};

// Log in an user (Alreadyt registered)
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide your email and password.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(user._id.toString());

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        preferences: user.preferences,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error during login.",
    });
  }
};

// Get the currently authenticated user
export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      preferences: req.user.preferences,
    },
  });
};

// Update the currently authenticated user's profile.
export const updateMe = async (req, res) => {
  try {
    const { fullName } = req.body;

    if (typeof fullName !== "string" || !fullName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid full name.",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { fullName: fullName.trim() },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        id: updatedUser._id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        preferences: updatedUser.preferences,
      },
    });
  } catch (error) {
    console.error("Profile update error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while updating your profile.",
    });
  }
};

const allowedJobTypes = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
  "Freelance",
];

// Update the authenticated user's job and notification preferences.
export const updatePreferences = async (req, res) => {
  try {
    const {
      jobTitle,
      location,
      jobType,
      theme,
      emailNotifications,
      interviewReminders,
      applicationUpdates,
    } = req.body;

    const preferences = {};

    if (jobTitle !== undefined) {
      if (typeof jobTitle !== "string") {
        return res.status(400).json({
          success: false,
          message: "Professional title must be text.",
        });
      }

      preferences["preferences.jobTitle"] = jobTitle.trim();
    }

    if (location !== undefined) {
      if (typeof location !== "string") {
        return res.status(400).json({
          success: false,
          message: "Preferred location must be text.",
        });
      }

      preferences["preferences.location"] = location.trim();
    }

    if (jobType !== undefined) {
      if (!allowedJobTypes.includes(jobType)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid employment type.",
        });
      }

      preferences["preferences.jobType"] = jobType;
    }

    if (theme !== undefined) {
      if (!["light", "dark", "system"].includes(theme)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid appearance theme.",
        });
      }

      preferences["preferences.theme"] = theme;
    }

    const notificationFields = [
      "emailNotifications",
      "interviewReminders",
      "applicationUpdates",
    ];

    for (const field of notificationFields) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== "boolean") {
          return res.status(400).json({
            success: false,
            message: `${field} must be true or false.`,
          });
        }

        preferences[`preferences.${field}`] = req.body[field];
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: preferences },
      {
        returnDocument: "after",
        runValidators: true,
        upsert: false,
        setDefaultsOnInsert: false,
      },
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Preferences saved successfully.",
      preferences: updatedUser.preferences,
    });
  } catch (error) {
    console.error("Preferences update error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while updating preferences.",
    });
  }
};
