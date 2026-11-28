import mongoose from "mongoose";
import Interview from "../models/Interview.js";
import Application from "../models/Application.js";

// Create a new interview
export const createInterview = async (req, res) => {
  try {
    const {
      application,
      date,
      time,
      interviewType,
      location,
      meetingLink,
      status,
      notes,
    } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(application) ||
      !date ||
      typeof time !== "string" ||
      !time.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid application, interview date, and time are required.",
      });
    }

    // Confirm that the application belongs to the logged-in user
    const existingApplication = await Application.findOne({
      _id: application,
      user: req.user._id,
    });

    if (!existingApplication) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const interview = await Interview.create({
      user: req.user._id,
      application,
      date,
      time: time.trim(),
      interviewType,
      location,
      meetingLink,
      status,
      notes,
    });

    return res.status(201).json({
      success: true,
      message: "Interview created successfully.",
      interview,
    });
  } catch (error) {
    console.error("Create interview error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while creating interview.",
    });
  }
};

// Get all interviews belonging to the logged-in user
export const getInterviews = async (req, res) => {
  try {
    const { status, search, sort } = req.query;

    const filter = {
      user: req.user._id,
    };

    if (status) {
      filter.status = status;
    }

    let query = Interview.find(filter).populate(
      "application",
      "company position",
    );

    if (search) {
      const matchingApplications = await Application.find({
        user: req.user._id,
        $or: [
          { company: { $regex: search, $options: "i" } },
          { position: { $regex: search, $options: "i" } },
        ],
      }).select("_id");

      filter.$or = [
        { location: { $regex: search, $options: "i" } },
        { application: { $in: matchingApplications.map((app) => app._id) } },
      ];

      query = Interview.find(filter).populate(
        "application",
        "company position",
      );
    }

    if (sort === "oldest") {
      query = query.sort({ date: 1 });
    } else {
      query = query.sort({ date: -1 });
    }

    const interviews = await query;

    return res.status(200).json({
      success: true,
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    console.error("Get interviews error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while retrieving interviews.",
    });
  }
};

// Update an existing interview
export const updateInterview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID.",
      });
    }

    const allowedFields = [
      "application",
      "date",
      "time",
      "interviewType",
      "location",
      "meetingLink",
      "status",
      "notes",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (
      "application" in updates &&
      !mongoose.Types.ObjectId.isValid(updates.application)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    if (
      "time" in updates &&
      (typeof updates.time !== "string" || !updates.time.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Interview time cannot be empty.",
      });
    }

    // If the application is changed, verify its ownership
    if ("application" in updates) {
      const existingApplication = await Application.findOne({
        _id: updates.application,
        user: req.user._id,
      });

      if (!existingApplication) {
        return res.status(404).json({
          success: false,
          message: "Application not found.",
        });
      }
    }

    if (typeof updates.time === "string") {
      updates.time = updates.time.trim();
    }

    const interview = await Interview.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
      },
      updates,
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).populate("application", "company position");

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Interview updated successfully.",
      interview,
    });
  } catch (error) {
    console.error("Update interview error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while updating interview.",
    });
  }
};

// Delete an interview
export const deleteInterview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID.",
      });
    }

    const interview = await Interview.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Interview deleted successfully.",
    });
  } catch (error) {
    console.error("Delete interview error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while deleting interview.",
    });
  }
};
