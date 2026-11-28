import mongoose from "mongoose";
import Application from "../models/Application.js";
import Interview from "../models/Interview.js";

// Create a new application
export const createApplication = async (req, res) => {
  try {
    const {
      company,
      position,
      location,
      type,
      dateApplied,
      status,
      website,
      notes,
    } = req.body;

    if (
      typeof company !== "string" ||
      !company.trim() ||
      typeof position !== "string" ||
      !position.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Company and position are required.",
      });
    }

    const application = await Application.create({
      user: req.user._id,
      company: company.trim(),
      position: position.trim(),
      location,
      type,
      dateApplied,
      status,
      website,
      notes,
    });

    return res.status(201).json({
      success: true,
      message: "Application created successfully.",
      application,
    });
  } catch (error) {
    console.error("Create application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while creating application.",
    });
  }
};

// Get all applications belonging to the logged-in user
export const getApplications = async (req, res) => {
  try {
    const { status, search, sort } = req.query;

    const filter = {
      user: req.user._id,
    };

    if (status) {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { company: { $regex: search, $options: "i" } },
        { position: { $regex: search, $options: "i" } },
      ];
    }

    let query = Application.find(filter);

    if (sort === "oldest") {
      query = query.sort({ dateApplied: 1 });
    } else {
      query = query.sort({ dateApplied: -1 });
    }

    const applications = await query;

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get applications error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while retrieving applications.",
    });
  }
};

// UPdate an existing application
export const updateApplication = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const allowedFields = [
      "company",
      "position",
      "location",
      "type",
      "dateApplied",
      "status",
      "website",
      "notes",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (
      ("company" in updates &&
        (typeof updates.company !== "string" || !updates.company.trim())) ||
      ("position" in updates &&
        (typeof updates.position !== "string" || !updates.position.trim()))
    ) {
      return res.status(400).json({
        success: false,
        message: "Company and position cannot be empty.",
      });
    }

    if (typeof updates.company === "string") {
      updates.company = updates.company.trim();
    }

    if (typeof updates.position === "string") {
      updates.position = updates.position.trim();
    }

    const application = await Application.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
      },
      updates,
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application updated successfully.",
      application,
    });
  } catch (error) {
    console.error("Update application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while updating application.",
    });
  }
};

// Delete an application and its interviews
export const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const application = await Application.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    await Interview.deleteMany({
      application: application._id,
      user: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Application and associated interviews deleted successfully.",
    });
  } catch (error) {
    console.error("Delete application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while deleting application.",
    });
  }
};
